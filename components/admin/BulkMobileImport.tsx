'use client';

import { useState } from 'react';
import Link from 'next/link';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import {
  MAX_MOBILE_IMPORT_ROWS,
  MOBILE_IMPORT_COLUMNS,
  type MobileImportIssue,
  type MobileImportRow,
} from '@/lib/mobile-import';

type BrandOption = { id: string; name: string };

type BulkMobileImportProps = {
  brands: BrandOption[];
};

const SPEC_HEADERS = ['Phone Name (exact match)', 'Section', 'Specification', 'Value'];
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_REQUEST_SIZE = 3 * 1024 * 1024;
const SPREADSHEET_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const RELATIONSHIPS_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE_RELATIONSHIPS_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const XLSX_MIME_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const fieldGuidance = [
  ['Phone Name (required)', 'Required. Keep names unique within this workbook and selected brand.', 'iPhone XS Max'],
  ['URL Slug (optional)', 'Optional URL-safe identifier. Leave blank to generate it from Phone Name. It must not belong to another mobile.', 'iphone-xs-max'],
  ['Price in PKR (required)', 'Required whole number, digits only. Do not include commas, Rs, or PKR.', '42000'],
  ['Old Price in PKR', 'Optional whole number in PKR, used as the previous/list price.', '55000'],
  ['Description', 'Optional detailed overview of the mobile. Plain text is supported.', 'Large OLED display with dual-camera system.'],
  ['In Stock (true/false)', 'Optional. Accepts true/false, yes/no, or 1/0. Blank defaults to true.', 'true'],
  ['Featured (true/false)', 'Optional. Accepts true/false, yes/no, or 1/0. Blank defaults to false.', 'false'],
  ['Mark as New (true/false)', 'Optional. Accepts true/false, yes/no, or 1/0. Blank defaults to true.', 'true'],
  ['Image URLs (separate with |)', 'Optional direct public HTTP(S) image URLs. First URL becomes the primary image. Up to 10.', 'https://example.com/front.jpg | https://example.com/back.jpg'],
  ['Category Slugs (separate with ;)', 'Optional slugs of categories that already exist in the admin. Do not enter category names.', 'under-50000; 5g-phones'],
  ['Main Camera', 'Quick specification shown in mobile highlights.', 'Dual 12MP OIS'],
  ['Selfie Camera', 'Quick front-camera specification.', '7MP TrueDepth f/2.2'],
  ['RAM', 'Quick memory specification.', '4GB'],
  ['Storage', 'Quick internal-storage specification.', '256GB (64GB / 512GB variants)'],
  ['Display', 'Quick screen specification.', '6.5-inch Super Retina OLED'],
  ['Refresh Rate', 'Display refresh rate.', '60Hz'],
  ['Battery', 'Battery capacity or type.', '3174mAh'],
  ['Charging', 'Charging speed and wireless charging support.', '15W fast charge / Qi wireless'],
  ['Chipset', 'Processor/chipset model.', 'Apple A12 Bionic'],
  ['Operating System', 'Operating system and version/support details.', 'iOS 12, upgradeable to iOS 18'],
  ['Gaming / GPU', 'Optional gaming performance or GPU details.', 'Apple 4-core GPU'],
  ['SEO Meta Title', 'Optional search title, maximum 200 characters.', 'iPhone XS Max Price in Pakistan'],
  ['SEO Meta Description', 'Optional search description, maximum 160 characters.', 'Check iPhone XS Max price, specifications and availability in Pakistan.'],
  ['SEO Social Image URL', 'Optional direct public HTTP(S) image URL for social sharing.', 'https://example.com/iphone-xs-max.jpg'],
  ['Specifications sheet', 'Add as many detailed specs as needed on the Specifications sheet. Each spec needs a matching phone name, section, label, and value.', 'See the Specifications sheet'],
];

const suggestedSpecifications = [
  ['Overview & Status', 'Model', 'iPhone XS Max'],
  ['Overview & Status', 'Launch Year', '2018'],
  ['Overview & Status', 'Release Date', 'September 2018'],
  ['Overview & Status', 'Network', '2G, 3G, 4G LTE'],
  ['Overview & Status', 'SIM Type', 'Nano-SIM + eSIM'],
  ['Overview & Status', 'Model Number', 'A1921, A2101'],
  ['Overview & Status', 'Condition', '10/10'],
  ['Overview & Status', 'PTA Status', 'Non-PTA'],
  ['Overview & Status', 'Operating System at Launch', 'iOS 12'],
  ['Overview & Status', 'Current Major OS Support', 'iOS 18'],
  ['Overview & Status', 'Water Resistance', 'IP68'],
  ['Overview & Status', 'Face Unlock', 'Face ID'],
  ['Overview & Status', 'Fingerprint Sensor', 'No'],
  ['Memory & Storage', 'RAM', '4GB'],
  ['Memory & Storage', 'Internal Storage', '64GB / 256GB / 512GB'],
  ['Memory & Storage', 'Memory Card Slot', 'No'],
  ['Memory & Storage', 'Expandable Storage', 'No'],
  ['Processor & Performance', 'Chipset', 'Apple A12 Bionic'],
  ['Processor & Performance', 'CPU', 'Hexa-core'],
  ['Processor & Performance', 'GPU', 'Apple 4-core GPU'],
  ['Display Specifications', 'Display Size', '6.5 inches'],
  ['Display Specifications', 'Display Type', 'OLED'],
  ['Display Specifications', 'Resolution', '2688 × 1242 pixels'],
  ['Display Specifications', 'Refresh Rate', '60Hz'],
  ['Display Specifications', 'Pixel Density', '458 PPI'],
  ['Display Specifications', 'HDR Support', 'Yes'],
  ['Display Specifications', 'Maximum Brightness', '625 nits'],
  ['Display Specifications', 'Screen Protection', 'Scratch-resistant glass'],
  ['Display Specifications', 'Wide Color', 'P3'],
  ['Camera Details', 'Rear Camera Setup', 'Dual camera'],
  ['Camera Details', 'Main Camera', '12MP wide, f/1.8'],
  ['Camera Details', 'Secondary Camera', '12MP telephoto, f/2.4'],
  ['Camera Details', 'Front Camera', '7MP TrueDepth, f/2.2'],
  ['Camera Details', 'Optical Image Stabilization', 'Dual OIS'],
  ['Camera Details', 'Optical Zoom', '2x'],
  ['Camera Details', 'Digital Zoom', 'Up to 10x'],
  ['Camera Details', 'Flash', 'Quad-LED'],
  ['Camera Details', 'Portrait Mode', 'Yes'],
  ['Camera Details', 'Video Recording', '4K at 24/30/60fps'],
  ['Camera Details', 'Slow Motion', '1080p at 120/240fps'],
  ['Battery & Power', 'Battery Capacity', '3174mAh'],
  ['Battery & Power', 'Battery Type', 'Non-removable Li-Ion'],
  ['Battery & Power', 'Wired Charging', '15W fast charge'],
  ['Battery & Power', 'Wireless Charging', 'Qi-compatible'],
  ['Battery & Power', 'Fast Charging', 'Up to 50% in 30 minutes'],
  ['Battery & Power', 'Video Playback', 'Up to 15 hours'],
  ['Build & Connectivity', 'Dimensions', '157.5 × 77.4 × 7.7 mm'],
  ['Build & Connectivity', 'Weight', '208g'],
  ['Build & Connectivity', 'Frame Material', 'Stainless steel'],
  ['Build & Connectivity', 'Back Material', 'Glass'],
  ['Build & Connectivity', 'Wi-Fi', '802.11ac'],
  ['Build & Connectivity', 'Bluetooth', '5.0'],
  ['Build & Connectivity', 'GPS', 'GPS, GLONASS, Galileo'],
  ['Build & Connectivity', 'NFC', 'Yes'],
  ['Build & Connectivity', 'Charging Connector', 'Lightning'],
  ['Build & Connectivity', '3.5mm Headphone Jack', 'No'],
  ['Other', 'Audio', 'Stereo speakers'],
  ['Other', 'Sensors', 'Accelerometer, gyroscope, proximity'],
  ['Other', 'Available Colors', 'Gold, Space Gray, Silver'],
  ['Other', 'Video Formats', 'HEVC, H.264'],
];

const instructions = [
  ['THE MOBILE | BULK MOBILE IMPORT', 'Instructions'],
  ['1. Download', 'The workbook opens on the Mobiles data-entry sheet. Keep all five sheets and their header rows.'],
  ['2. Select a brand', 'In Admin > Mobiles > Bulk Import, choose the brand before uploading. Every imported row is assigned to that selected brand. The workbook intentionally has no Brand column, so a row cannot accidentally create or select a different brand.'],
  ['3. Fill in Mobiles', 'Add one mobile per row on the Mobiles sheet. Phone Name and Price in PKR are required. Do not rename or delete the column headers.'],
  ['4. Add detailed specs', 'On Specifications, add one specification per row. Phone Name must match a name on Mobiles; Section groups the rows (for example “Camera Details”), Specification is the label (for example “Optical Zoom”), and Value is its value (for example “2x”).'],
  ['5. Optional fields', 'Leave fields blank when unknown. Blank In Stock and Mark as New default to true; Featured defaults to false. Blank URL Slug is generated from the phone name.'],
  ['6. Images and categories', 'Images must be direct public HTTP(S) URLs, separated by |. The first is primary. Categories must be existing category slugs separated by semicolons; category names are not accepted.'],
  ['7. Validate first', `Upload an .xlsx workbook (maximum 10 MB and ${MAX_MOBILE_IMPORT_ROWS} mobiles). Use Validate & Preview to check required values, category slugs, existing mobiles, and duplicate rows before saving.`],
  ['8. Import safely', 'Import is all-or-nothing. If any row has an error, nothing is saved. Existing mobiles are never overwritten: duplicate names or slugs must be corrected before import.'],
  ['9. Fix errors', 'The validation report gives the Excel row number and what to fix. Correct the workbook, upload it again, and validate again.'],
  ['10. Confirm', 'After a successful import, review the mobiles list and open a few records to confirm their brand, images, categories, price, and specifications.'],
  ['Important', 'Use whole-number PKR prices without currency symbols or separators. Do not put formulas in cells. Keep phone names unique within the selected brand and workbook. The template does not upload image files; it stores public image links.'],
];

function toCellText(value: unknown): string {
  if (value === undefined || value === null) return '';
  return String(value).trim();
}

function splitList(value: unknown, separator: string): string[] {
  return toCellText(value)
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBooleanCell(value: unknown): boolean | undefined {
  const text = toCellText(value).toLowerCase();
  if (!text) return undefined;
  if (['true', 'yes', '1'].includes(text)) return true;
  if (['false', 'no', '0'].includes(text)) return false;
  return undefined;
}

type ParsedSheet = {
  rows: unknown[][];
  formulaRows: Set<number>;
};

function parseXml(files: Record<string, Uint8Array>, path: string): Document {
  const contents = files[path];
  if (!contents) throw new Error('This is not a valid .xlsx workbook. Download the template and try again.');
  const document = new DOMParser().parseFromString(strFromU8(contents), 'application/xml');
  if (document.getElementsByTagName('parsererror').length) {
    throw new Error('The workbook contains invalid XML. Download a fresh template and try again.');
  }
  return document;
}

function columnIndexFromReference(reference: string): number {
  const letters = reference.match(/^[A-Z]+/i)?.[0];
  if (!letters) return -1;
  return letters.toUpperCase().split('').reduce((value, letter) => value * 26 + letter.charCodeAt(0) - 64, 0) - 1;
}

function readSharedStrings(files: Record<string, Uint8Array>): string[] {
  if (!files['xl/sharedStrings.xml']) return [];
  const document = parseXml(files, 'xl/sharedStrings.xml');
  return Array.from(document.getElementsByTagNameNS(SPREADSHEET_NS, 'si')).map((item) =>
    Array.from(item.getElementsByTagNameNS(SPREADSHEET_NS, 't'))
      .map((text) => text.textContent || '')
      .join(''),
  );
}

function parseSheet(files: Record<string, Uint8Array>, path: string, sharedStrings: string[]): ParsedSheet {
  const document = parseXml(files, path);
  const rows: unknown[][] = [];
  const formulaRows = new Set<number>();
  const sheetRows = Array.from(document.getElementsByTagNameNS(SPREADSHEET_NS, 'row'));

  sheetRows.forEach((rowElement, rowIndex) => {
    const rowNumber = Number(rowElement.getAttribute('r')) || rowIndex + 1;
    const values: unknown[] = [];
    Array.from(rowElement.getElementsByTagNameNS(SPREADSHEET_NS, 'c')).forEach((cell) => {
      const columnIndex = columnIndexFromReference(cell.getAttribute('r') || '');
      if (columnIndex < 0) return;
      const formula = cell.getElementsByTagNameNS(SPREADSHEET_NS, 'f').length > 0;
      if (formula) formulaRows.add(rowNumber);
      const cellType = cell.getAttribute('t');
      const valueElement = cell.getElementsByTagNameNS(SPREADSHEET_NS, 'v')[0];
      let value: unknown = valueElement?.textContent || '';
      if (cellType === 'inlineStr') {
        value = Array.from(cell.getElementsByTagNameNS(SPREADSHEET_NS, 't'))
          .map((text) => text.textContent || '')
          .join('');
      } else if (cellType === 's') {
        value = sharedStrings[Number(value)] ?? '';
      } else if (cellType === 'b') {
        value = value === '1';
      } else if (!cellType || cellType === 'n') {
        const numericValue = Number(value);
        value = value !== '' && Number.isFinite(numericValue) ? numericValue : '';
      }
      values[columnIndex] = value;
    });
    rows[rowNumber - 1] = values;
  });

  return { rows, formulaRows };
}

async function readXlsx(file: File): Promise<Map<string, ParsedSheet>> {
  const files = unzipSync(new Uint8Array(await file.arrayBuffer()));
  const workbookDocument = parseXml(files, 'xl/workbook.xml');
  const relationshipsDocument = parseXml(files, 'xl/_rels/workbook.xml.rels');
  const sharedStrings = readSharedStrings(files);
  const relationshipTargets = new Map(
    Array.from(relationshipsDocument.getElementsByTagNameNS(PACKAGE_RELATIONSHIPS_NS, 'Relationship'))
      .map((relationship) => [relationship.getAttribute('Id') || '', relationship.getAttribute('Target') || '']),
  );
  const sheets = new Map<string, ParsedSheet>();

  Array.from(workbookDocument.getElementsByTagNameNS(SPREADSHEET_NS, 'sheet')).forEach((sheet) => {
    const name = sheet.getAttribute('name') || '';
    const relationshipId = sheet.getAttributeNS(RELATIONSHIPS_NS, 'id') || '';
    const target = relationshipTargets.get(relationshipId);
    if (!name || !target) return;
    const path = target.startsWith('/') ? target.slice(1) : target.startsWith('xl/') ? target : `xl/${target}`;
    sheets.set(name, parseSheet(files, path, sharedStrings));
  });

  return sheets;
}

async function readWorkbook(file: File): Promise<{ rows: MobileImportRow[]; issues: MobileImportIssue[] }> {
  const workbook = await readXlsx(file);
  const mobileSheet = workbook.get('Mobiles');
  if (!mobileSheet) throw new Error('The workbook must contain a sheet named “Mobiles”. Download the template if needed.');

  const mobileTable = mobileSheet.rows;
  if (mobileTable.length < 2) throw new Error('Add at least one mobile row below the headers on the Mobiles sheet.');

  const headers = (mobileTable[0] || []).map((header) => toCellText(header).toLowerCase());
  const columnIndex = new Map(headers.map((header, index) => [header, index]));
  const nameIndex = columnIndex.get('phone name (required)');
  const priceIndex = columnIndex.get('price in pkr (required)');
  if (nameIndex === undefined || priceIndex === undefined) {
    throw new Error('The Mobiles sheet must include the “Phone Name (required)” and “Price in PKR (required)” columns.');
  }

  const issues: MobileImportIssue[] = [];
  const getCell = (cells: unknown[], key: string) => {
    const header = MOBILE_IMPORT_COLUMNS.find((column) => column.key === key)?.header.toLowerCase();
    const index = header ? columnIndex.get(header) : undefined;
    return index === undefined ? '' : cells[index];
  };
  const dataRows = mobileTable.slice(1);
  const rows: MobileImportRow[] = [];

  dataRows.forEach((cells, index) => {
    const rowNumber = index + 2;
    if (!cells.some((cell) => toCellText(cell))) return;
    if (mobileSheet.formulaRows.has(rowNumber)) {
      issues.push({ row: rowNumber, message: 'Formulas are not supported. Paste the final value into each cell instead.' });
    }
    const name = toCellText(getCell(cells, 'name'));
    const inStockCell = getCell(cells, 'inStock');
    const featuredCell = getCell(cells, 'featured');
    const isNewCell = getCell(cells, 'isNew');
    const inStock = parseBooleanCell(inStockCell);
    const featured = parseBooleanCell(featuredCell);
    const isNew = parseBooleanCell(isNewCell);
    if (toCellText(inStockCell) && inStock === undefined) issues.push({ row: rowNumber, message: 'In Stock must be true or false, yes or no, or 1 or 0.' });
    if (toCellText(featuredCell) && featured === undefined) issues.push({ row: rowNumber, message: 'Featured must be true or false, yes or no, or 1 or 0.' });
    if (toCellText(isNewCell) && isNew === undefined) issues.push({ row: rowNumber, message: 'Mark as New must be true or false, yes or no, or 1 or 0.' });

    const fullSpecs: Record<string, Record<string, string>> = {};
    rows.push({
      rowNumber,
      name,
      slug: toCellText(getCell(cells, 'slug')),
      price: typeof getCell(cells, 'price') === 'number' ? getCell(cells, 'price') as number : toCellText(getCell(cells, 'price')),
      oldPrice: typeof getCell(cells, 'oldPrice') === 'number' ? getCell(cells, 'oldPrice') as number : toCellText(getCell(cells, 'oldPrice')),
      description: toCellText(getCell(cells, 'description')),
      inStock,
      featured,
      isNew,
      imageUrls: splitList(getCell(cells, 'imageUrls'), '|'),
      categorySlugs: splitList(getCell(cells, 'categorySlugs'), ';').map((slug) => slug.toLowerCase()),
      mainCamera: toCellText(getCell(cells, 'mainCamera')),
      selfieCamera: toCellText(getCell(cells, 'selfieCamera')),
      ram: toCellText(getCell(cells, 'ram')),
      storage: toCellText(getCell(cells, 'storage')),
      display: toCellText(getCell(cells, 'display')),
      refreshRate: toCellText(getCell(cells, 'refreshRate')),
      battery: toCellText(getCell(cells, 'battery')),
      charging: toCellText(getCell(cells, 'charging')),
      chipset: toCellText(getCell(cells, 'chipset')),
      os: toCellText(getCell(cells, 'os')),
      gaming: toCellText(getCell(cells, 'gaming')),
      metaTitle: toCellText(getCell(cells, 'metaTitle')),
      metaDesc: toCellText(getCell(cells, 'metaDesc')),
      ogImage: toCellText(getCell(cells, 'ogImage')),
      fullSpecs,
    });
  });

  if (!rows.length) throw new Error('No mobile data rows were found below the headers.');
  if (rows.length > MAX_MOBILE_IMPORT_ROWS) {
    throw new Error(`This workbook has ${rows.length} mobile rows. Import up to ${MAX_MOBILE_IMPORT_ROWS} at a time.`);
  }

  const specSheet = workbook.get('Specifications');
  if (specSheet) {
    const specTable = specSheet.rows;
    const specHeaders = (specTable[0] || []).map((header) => toCellText(header).toLowerCase());
    const specIndex = new Map(specHeaders.map((header, index) => [header, index]));
    const expectedHeaders = SPEC_HEADERS.map((header) => header.toLowerCase());
    if (specTable.length > 1 && expectedHeaders.some((header) => !specIndex.has(header))) {
      issues.push({ row: 1, message: 'Specifications sheet headers must be Phone Name (exact match), Section, Specification, and Value.' });
    } else {
      const rowByName = new Map<string, MobileImportRow[]>();
      rows.forEach((row) => {
        const key = row.name.trim().toLowerCase();
        rowByName.set(key, [...(rowByName.get(key) || []), row]);
      });
      const seenSpecs = new Set<string>();
      specTable.slice(1).forEach((cells, index) => {
        if (!cells.some((cell) => toCellText(cell))) return;
        const excelRow = index + 2;
        if (specSheet.formulaRows.has(excelRow)) {
          issues.push({ row: excelRow, message: 'Formulas are not supported. Paste the final value into each cell instead.' });
          return;
        }
        const cell = (header: string) => cells[specIndex.get(header.toLowerCase()) ?? -1];
        const phoneName = toCellText(cell(SPEC_HEADERS[0]));
        const section = toCellText(cell('Section'));
        const specification = toCellText(cell('Specification'));
        const value = toCellText(cell('Value'));
        if (!phoneName || !section || !specification || !value) {
          issues.push({ row: excelRow, message: 'Each specification row needs a phone name, section, specification, and value.' });
          return;
        }
        const matchingRows = rowByName.get(phoneName.toLowerCase());
        if (!matchingRows?.length) {
          issues.push({ row: excelRow, message: `“${phoneName}” does not match a Phone Name on the Mobiles sheet.` });
          return;
        }
        if (matchingRows.length > 1) {
          issues.push({ row: excelRow, message: `“${phoneName}” appears more than once on the Mobiles sheet; specification rows would be ambiguous.` });
          return;
        }
        const target = matchingRows[0];
        const uniqueKey = `${target.rowNumber}:${section.toLowerCase()}:${specification.toLowerCase()}`;
        if (seenSpecs.has(uniqueKey)) {
          issues.push({ row: excelRow, message: `Duplicate specification “${specification}” in section “${section}” for ${phoneName}.` });
          return;
        }
        seenSpecs.add(uniqueKey);
        target.fullSpecs[section] ||= {};
        target.fullSpecs[section][specification] = value;
      });
    }
  }

  return { rows, issues };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function columnName(index: number): string {
  let name = '';
  for (let value = index + 1; value > 0; value = Math.floor((value - 1) / 26)) {
    name = String.fromCharCode(((value - 1) % 26) + 65) + name;
  }
  return name;
}

function worksheetXml(rows: string[][], widths: number[]): string {
  const columns = widths.length
    ? `<cols>${widths.map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`).join('')}</cols>`
    : '';
  const sheetRows = rows.map((row, rowIndex) => {
    const cells = row.map((value, columnIndex) => {
      const reference = `${columnName(columnIndex)}${rowIndex + 1}`;
      return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
    }).join('');
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  ${columns}<sheetData>${sheetRows}</sheetData>
</worksheet>`;
}

export function createTemplateWorkbookBytes(): Uint8Array {
  const sheets = [
    {
      name: 'Mobiles',
      rows: [MOBILE_IMPORT_COLUMNS.map((column) => column.header)],
      widths: MOBILE_IMPORT_COLUMNS.map(({ key }) => ['description', 'imageUrls', 'categorySlugs', 'metaDesc'].includes(key) ? 42 : 24),
    },
    { name: 'Instructions', rows: instructions, widths: [30, 110] },
    { name: 'Specifications', rows: [SPEC_HEADERS], widths: [36, 30, 34, 60] },
    { name: 'Field Guide', rows: [['Field', 'What to enter', 'Example'], ...fieldGuidance], widths: [38, 100, 60] },
    { name: 'Suggested Specs', rows: [['Section', 'Suggested specification', 'Example value'], ...suggestedSpecifications], widths: [32, 38, 60] },
  ];
  const sheetFiles: Record<string, Uint8Array> = {};
  const contentOverrides = sheets.map((_, index) =>
    `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`,
  ).join('');
  const workbookSheets = sheets.map((sheet, index) =>
    `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`,
  ).join('');
  const workbookRelationships = sheets.map((_, index) =>
    `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`,
  ).join('');

  sheets.forEach((sheet, index) => {
    sheetFiles[`xl/worksheets/sheet${index + 1}.xml`] = strToU8(worksheetXml(sheet.rows, sheet.widths));
  });

  const files = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${contentOverrides}
</Types>`),
    '_rels/.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${RELATIONSHIPS_NS}">
  <bookViews><workbookView activeTab="0" firstSheet="0"/></bookViews><sheets>${workbookSheets}</sheets>
</workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${workbookRelationships}
</Relationships>`),
    ...sheetFiles,
  };
  return zipSync(files, { level: 6 });
}

function downloadTemplate(): void {
  const bytes = createTemplateWorkbookBytes();
  const blobBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(blobBuffer).set(bytes);
  const url = URL.createObjectURL(new Blob([blobBuffer], { type: XLSX_MIME_TYPE }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'the-mobile-bulk-mobile-template.xlsx';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function BulkMobileImport({ brands }: BulkMobileImportProps) {
  const [brandId, setBrandId] = useState('');
  const [fileName, setFileName] = useState('');
  const [rows, setRows] = useState<MobileImportRow[]>([]);
  const [issues, setIssues] = useState<MobileImportIssue[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [validated, setValidated] = useState(false);
  const [busy, setBusy] = useState<'validating' | 'importing' | ''>('');

  const selectedBrand = brands.find((brand) => brand.id === brandId);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setError('');
    setSuccess('');
    setIssues([]);
    setRows([]);
    setValidated(false);
    setFileName('');
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setError('The workbook must be 10 MB or smaller.');
      return;
    }
    if (!/\.xlsx$/i.test(file.name)) {
      setError('Choose an Excel workbook in .xlsx format. Save older .xls files as .xlsx first.');
      return;
    }

    try {
      const result = await readWorkbook(file);
      setFileName(file.name);
      setRows(result.rows);
      setIssues(result.issues);
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : 'Unable to read this workbook.');
    }
  };

  const sendImportRequest = async (dryRun: boolean) => {
    if (!brandId) {
      setError('Select the brand that all mobiles in this workbook should belong to.');
      return;
    }
    if (!rows.length) {
      setError('Choose a valid workbook before continuing.');
      return;
    }
    setBusy(dryRun ? 'validating' : 'importing');
    setError('');
    setSuccess('');
    setIssues([]);
    const requestBody = JSON.stringify({ brandId, rows, dryRun });
    if (new TextEncoder().encode(requestBody).byteLength > MAX_REQUEST_SIZE) {
      setBusy('');
      setError('This workbook expands to more than 3 MB of import data. Split it into smaller workbooks and try again.');
      return;
    }
    try {
      const response = await fetch('/api/mobiles/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      });
      const result = await response.json();
      if (Array.isArray(result.issues) && result.issues.length) {
        setIssues(result.issues);
        setValidated(false);
      } else if (!response.ok) {
        setError(result.error || `Request failed (${response.status}).`);
      } else if (dryRun && result.valid) {
        setValidated(true);
        setSuccess(`${result.count} row${result.count === 1 ? '' : 's'} passed validation for ${result.brand}. Nothing has been saved yet.`);
      } else if (!dryRun) {
        setValidated(false);
        setSuccess(`${result.imported} mobile${result.imported === 1 ? '' : 's'} imported successfully under ${result.brand}.`);
        setRows([]);
        setFileName('');
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The import request failed. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const panelStyle = {
    background: 'white',
    border: '1px solid var(--border)',
    borderRadius: 'var(--r-lg)',
    padding: 22,
    marginBottom: 18,
  };
  const labelStyle = {
    display: 'block',
    fontSize: '0.82rem',
    fontWeight: 700,
    marginBottom: 8,
    color: 'var(--text-2)',
  };

  return (
    <div>
      <section style={panelStyle}>
        <h2 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 8 }}>1. Choose the brand</h2>
        <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginBottom: 14 }}>
          Every row in this workbook will be saved under this brand. The workbook has no Brand column, so brand assignment cannot vary by row.
        </p>
        <label htmlFor="bulk-import-brand" style={labelStyle}>Brand for all imported mobiles *</label>
        <select
          id="bulk-import-brand"
          value={brandId}
          onChange={(event) => {
            setBrandId(event.target.value);
            setValidated(false);
            setIssues([]);
            setError('');
            setSuccess('');
          }}
          className="form-input"
          style={{ maxWidth: 480 }}
          required
        >
          <option value="">Select a brand...</option>
          {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
        </select>
        {!brands.length && <p style={{ color: '#b45309', marginTop: 10 }}>Create a brand before importing mobiles.</p>}
      </section>

      <section style={panelStyle}>
        <h2 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 8 }}>2. Download the template or select your workbook</h2>
        <p style={{ color: 'var(--text-2)', fontSize: '0.85rem', marginBottom: 14 }}>
          The Excel template includes instructions, a field guide, a detailed suggested-specifications reference, mobile data columns, and a sheet for adding your own full specs.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              try {
                downloadTemplate();
              } catch (downloadError) {
                setError(downloadError instanceof Error ? downloadError.message : 'Unable to create the Excel template.');
              }
            }}
          >
            Download Excel Template
          </button>
          <label htmlFor="bulk-import-file" className="btn btn-primary" style={{ cursor: 'pointer' }}>
            Choose Excel Workbook
          </label>
          <input
            id="bulk-import-file"
            type="file"
            accept=".xlsx"
            onChange={handleFile}
            style={{ display: 'none' }}
          />
          {fileName && <span style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>{fileName}</span>}
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 12 }}>
          Excel .xlsx · Maximum 10 MB and {MAX_MOBILE_IMPORT_ROWS} mobiles per import.
        </p>
      </section>

      {error && (
        <div role="alert" style={{ ...panelStyle, color: '#b91c1c', background: '#fef2f2', borderColor: '#fecaca' }}>
          {error}
        </div>
      )}
      {success && (
        <div role="status" style={{ ...panelStyle, color: '#166534', background: '#f0fdf4', borderColor: '#bbf7d0' }}>
          {success}
          {!rows.length && <div style={{ marginTop: 10 }}><Link href="/admin/mobiles" style={{ fontWeight: 700 }}>View mobiles →</Link></div>}
        </div>
      )}
      {issues.length > 0 && (
        <section role="alert" style={{ ...panelStyle, borderColor: '#fecaca', background: '#fffafa' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#b91c1c', marginBottom: 10 }}>
            Fix these issues before importing ({issues.length})
          </h2>
          <ul style={{ paddingLeft: 22, margin: 0, display: 'grid', gap: 7 }}>
            {issues.map((issue, index) => (
              <li key={`${issue.row}-${index}`} style={{ fontSize: '0.86rem', color: '#7f1d1d' }}>
                {issue.row === 1 ? 'Workbook' : `Excel row ${issue.row}`}: {issue.message}
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 14, fontSize: '0.82rem', color: '#7f1d1d' }}>
            No mobiles were saved. Correct the workbook and upload it again.
          </p>
        </section>
      )}

      {rows.length > 0 && (
        <section style={panelStyle}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>3. Review and validate</h2>
              <p style={{ color: 'var(--text-2)', fontSize: '0.83rem', marginTop: 4 }}>
                {rows.length} mobile{rows.length === 1 ? '' : 's'}{selectedBrand ? ` will be assigned to ${selectedBrand.name}` : ''}. Validation checks existing records and categories; it does not save anything.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => sendImportRequest(true)}
              disabled={busy !== '' || !brandId || issues.length > 0}
            >
              {busy === 'validating' ? 'Validating...' : 'Validate & Preview'}
            </button>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--r)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 620 }}>
              <thead>
                <tr style={{ textAlign: 'left', background: 'var(--surface-2)' }}>
                  {['Excel row', 'Phone', 'Price (PKR)', 'Images', 'Detailed specs'].map((heading) => (
                    <th key={heading} style={{ padding: '10px 12px', fontSize: '0.76rem' }}>{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 10).map((row) => (
                  <tr key={row.rowNumber} style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 12px', fontSize: '0.82rem' }}>{row.rowNumber}</td>
                    <td style={{ padding: '10px 12px', fontSize: '0.82rem' }}>{row.name || <span style={{ color: '#b91c1c' }}>Name required</span>}</td>
                    <td style={{ padding: '10px 12px', fontSize: '0.82rem' }}>{row.price || <span style={{ color: '#b91c1c' }}>Price required</span>}</td>
                    <td style={{ padding: '10px 12px', fontSize: '0.82rem' }}>{row.imageUrls.length}</td>
                    <td style={{ padding: '10px 12px', fontSize: '0.82rem' }}>
                      {Object.values(row.fullSpecs).reduce((total, section) => total + Object.keys(section).length, 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > 10 && <p style={{ color: 'var(--text-2)', fontSize: '0.8rem', marginTop: 8 }}>Showing the first 10 rows; the full workbook will be validated.</p>}

          {validated && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => sendImportRequest(false)}
                disabled={busy !== ''}
              >
                {busy === 'importing' ? 'Importing...' : `Import ${rows.length} mobile${rows.length === 1 ? '' : 's'}`}
              </button>
            </div>
          )}
        </section>
      )}

      <section style={{ ...panelStyle, background: 'var(--surface-2)' }}>
        <h2 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 8 }}>How conflicts are handled</h2>
        <p style={{ color: 'var(--text-2)', fontSize: '0.83rem', lineHeight: 1.6 }}>
          Brands are never created from spreadsheet text. The selected brand is applied to every mobile. If a phone name or URL slug already exists, or any row is invalid, the whole import is stopped and the report points to the row to fix. Existing mobiles are never silently replaced.
        </p>
      </section>
    </div>
  );
}
