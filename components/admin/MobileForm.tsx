'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { generateSlug } from '@/lib/utils';
import { Prisma } from '@prisma/client';

interface MobileImage {
  url: string;
  publicId?: string | null;
  alt?: string | null;
}

interface MobileFormProps {
  brands: { id: string; name: string }[];
  initialData?: Prisma.MobileGetPayload<{ include: { images: true } }>;
  isEdit?: boolean;
}

type MobileFormState = {
  name: string;
  slug: string;
  brandId: string;
  price: string | number;
  oldPrice: string | number;
  description: string;
  inStock: boolean;
  featured: boolean;
  isNew: boolean;
  mainCamera: string;
  selfieCamera: string;
  ram: string;
  storage: string;
  display: string;
  refreshRate: string;
  battery: string;
  charging: string;
  chipset: string;
  os: string;
  gaming: string;
  metaTitle: string;
  metaDesc: string;
};

const booleanFields = [
  { field: 'inStock', label: 'In Stock' },
  { field: 'featured', label: 'Featured' },
  { field: 'isNew', label: 'Mark as New' },
] as const;

const quickSpecFields = [
  { field: 'mainCamera', label: 'Main Camera', placeholder: '50MP OIS f/1.8' },
  { field: 'selfieCamera', label: 'Selfie Camera', placeholder: '12MP' },
  { field: 'ram', label: 'RAM', placeholder: '8GB' },
  { field: 'storage', label: 'Storage', placeholder: '128GB' },
  { field: 'display', label: 'Display', placeholder: '6.7" AMOLED' },
  { field: 'refreshRate', label: 'Refresh Rate', placeholder: '120Hz' },
  { field: 'battery', label: 'Battery', placeholder: '5000mAh' },
  { field: 'charging', label: 'Charging', placeholder: '67W Fast Charge' },
  { field: 'chipset', label: 'Chipset', placeholder: 'Snapdragon 8 Gen 3' },
  { field: 'os', label: 'OS', placeholder: 'Android 14' },
  { field: 'gaming', label: 'Gaming / GPU', placeholder: 'Adreno 750' },
] as const;

export default function MobileForm({ brands, initialData, isEdit }: MobileFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<MobileFormState>({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    brandId: initialData?.brandId || '',
    price: initialData?.price || '',
    oldPrice: initialData?.oldPrice || '',
    description: initialData?.description || '',
    inStock: initialData?.inStock ?? true,
    featured: initialData?.featured ?? false,
    isNew: initialData?.isNew ?? true,
    mainCamera: initialData?.mainCamera || '',
    selfieCamera: initialData?.selfieCamera || '',
    ram: initialData?.ram || '',
    storage: initialData?.storage || '',
    display: initialData?.display || '',
    refreshRate: initialData?.refreshRate || '',
    battery: initialData?.battery || '',
    charging: initialData?.charging || '',
    chipset: initialData?.chipset || '',
    os: initialData?.os || '',
    gaming: initialData?.gaming || '',
    metaTitle: initialData?.metaTitle || '',
    metaDesc: initialData?.metaDesc || '',
  });

  const [images, setImages] = useState<MobileImage[]>(initialData?.images || []);

  // Sectioned full specs: { "Overview & Status": [{key,value}, ...], ... }
  const defaultSections = [
    'Overview & Status',
    'Memory & Storage',
    'Processor & Performance',
    'Display Specifications',
    'Camera Details',
    'Battery & Power',
    'Build & Connectivity',
    'Other',
  ];

  const initSections = (): Record<string, { key: string; value: string }[]> => {
    const raw = initialData?.fullSpecs;
    const out: Record<string, { key: string; value: string }[]> = {};
    defaultSections.forEach((s) => { out[s] = []; });
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;

    const entries = Object.entries(raw);
    const nested = entries.some(([, v]) => v && typeof v === 'object' && !Array.isArray(v));
    if (nested) {
      entries.forEach(([section, value]) => {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
          out[section] = Object.entries(value).map(([k, v]) => ({
            key: k,
            value: String(v ?? ''),
          }));
        } else {
          out.Other = [...(out.Other || []), { key: section, value: String(value ?? '') }];
        }
      });
    } else {
      // Flat key/value → Other
      out.Other = entries.map(([k, v]) => ({ key: k, value: String(v ?? '') }));
    }
    return out;
  };

  const [specSections, setSpecSections] = useState(initSections);
  const [customSection, setCustomSection] = useState('');

  const set = <K extends keyof MobileFormState>(field: K, value: MobileFormState[K]) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleNameChange = (name: string) => {
    set('name', name);
    if (!isEdit) set('slug', generateSlug(name));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploadingImg(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        setImages((prev) => [...prev, { url: data.url, publicId: data.publicId, alt: form.name }]);
      } catch {
        // If Cloudinary not configured, add placeholder
        const reader = new FileReader();
        reader.onload = (ev) => {
          setImages((prev) => [...prev, { url: ev.target?.result as string, alt: form.name }]);
        };
        reader.readAsDataURL(file);
      }
    }
    setUploadingImg(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const removeImage = (index: number) =>
    setImages((prev) => prev.filter((_, i) => i !== index));

  const addSpecRow = (section: string) =>
    setSpecSections((prev) => ({
      ...prev,
      [section]: [...(prev[section] || []), { key: '', value: '' }],
    }));

  const removeSpecRow = (section: string, index: number) =>
    setSpecSections((prev) => ({
      ...prev,
      [section]: (prev[section] || []).filter((_, i) => i !== index),
    }));

  const updateSpecRow = (section: string, index: number, field: 'key' | 'value', val: string) =>
    setSpecSections((prev) => ({
      ...prev,
      [section]: (prev[section] || []).map((row, i) =>
        i === index ? { ...row, [field]: val } : row
      ),
    }));

  const addCustomSection = () => {
    const name = customSection.trim();
    if (!name || specSections[name]) return;
    setSpecSections((prev) => ({ ...prev, [name]: [{ key: '', value: '' }] }));
    setCustomSection('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const specsObj: Record<string, Record<string, string>> = {};
    Object.entries(specSections).forEach(([section, rows]) => {
      const filled = rows.filter((r) => r.key.trim());
      if (!filled.length) return;
      specsObj[section] = {};
      filled.forEach(({ key, value }) => {
        specsObj[section][key.trim()] = value;
      });
    });

    const payload = {
      ...form,
      price: parseInt(String(form.price)),
      oldPrice: form.oldPrice ? parseInt(String(form.oldPrice)) : null,
      images,
      fullSpecs: specsObj,
    };

    let url = '/api/mobiles';
    if (isEdit) {
      if (!initialData) {
        setError('Cannot update a mobile without existing data.');
        setSaving(false);
        return;
      }
      url = `/api/mobiles/${initialData.id}`;
    }
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Something went wrong');
      setSaving(false);
      return;
    }
    router.push('/admin/mobiles');
    router.refresh();
  };

  const inputStyle = {
    background: 'var(--surface-2)',
    border: '1.5px solid var(--border)',
    borderRadius: 'var(--r)',
    padding: '10px 14px',
    fontSize: '0.9rem',
    width: '100%',
    color: 'inherit',
  };

  const labelStyle = {
    fontWeight: 600,
    fontSize: '0.82rem',
    color: 'var(--text-2)',
    marginBottom: 6,
    display: 'block',
  };

  const sectionStyle = {
    background: 'white',
    borderRadius: 'var(--r-lg)',
    border: '1px solid var(--border)',
    padding: '24px',
    marginBottom: 20,
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', borderRadius: 'var(--r)', padding: '12px 16px', marginBottom: 20, border: '1px solid rgba(239,68,68,0.2)' }}>
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div style={sectionStyle}>
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Basic Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div>
            <label style={labelStyle}>Phone Name *</label>
            <input required value={form.name} onChange={(e) => handleNameChange(e.target.value)} style={inputStyle} placeholder="e.g. Samsung Galaxy S24" id="mobile-name" />
          </div>
          <div>
            <label style={labelStyle}>URL Slug *</label>
            <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} style={inputStyle} placeholder="samsung-galaxy-s24" id="mobile-slug" />
          </div>
          <div>
            <label style={labelStyle}>Brand *</label>
            <select required value={form.brandId} onChange={(e) => set('brandId', e.target.value)} style={inputStyle} id="mobile-brand">
              <option value="">Select brand...</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Price (PKR) *</label>
            <input required type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} style={inputStyle} placeholder="89999" id="mobile-price" />
          </div>
          <div>
            <label style={labelStyle}>Old Price (PKR) — optional</label>
            <input type="number" min="0" value={form.oldPrice} onChange={(e) => set('oldPrice', e.target.value)} style={inputStyle} placeholder="99999" id="mobile-oldprice" />
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <label style={labelStyle}>Description</label>
          <textarea value={form.description} onChange={(e) => set('description', e.target.value)} style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} placeholder="Phone overview..." id="mobile-description" />
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 16, flexWrap: 'wrap' }}>
          {booleanFields.map(({ field, label }) => (
            <label key={field} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>
              <input
                type="checkbox"
                checked={form[field]}
                onChange={(e) => set(field, e.target.checked)}
                style={{ width: 16, height: 16 }}
                id={`mobile-${field}`}
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      {/* Images */}
      <div style={sectionStyle}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Images</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
          {images.map((img, i) => (
            <div key={i} style={{ position: 'relative', width: 100, height: 100, borderRadius: 10, overflow: 'hidden', border: '2px solid var(--border)', background: 'var(--surface-2)' }}>
              <Image src={img.url} alt={img.alt || 'Phone'} fill style={{ objectFit: 'contain' }} />
              {i === 0 && (
                <span style={{ position: 'absolute', top: 2, left: 2, background: 'var(--primary)', color: 'white', fontSize: '0.6rem', fontWeight: 700, padding: '1px 5px', borderRadius: 4 }}>
                  Primary
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', fontSize: '0.7rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                ✕
              </button>
            </div>
          ))}
          <label
            htmlFor="image-upload"
            style={{
              width: 100, height: 100, border: '2px dashed var(--border)', borderRadius: 10, cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
              color: 'var(--text-2)', fontSize: '0.75rem', transition: 'var(--transition)',
            }}
          >
            {uploadingImg ? '⏳' : '➕'}
            <span>{uploadingImg ? 'Uploading...' : 'Add Image'}</span>
          </label>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            style={{ display: 'none' }}
            id="image-upload"
            disabled={uploadingImg}
          />
        </div>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-2)' }}>
          First image is primary. Drag to reorder (coming soon). Recommended: WebP, min 400×400px.
        </p>
      </div>

      {/* Quick specs */}
      <div style={sectionStyle}>
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Key Specs (shown on card & detail)</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
          {quickSpecFields.map(({ field, label, placeholder }) => (
            <div key={field}>
              <label style={labelStyle}>{label}</label>
              <input
                value={form[field]}
                onChange={(e) => set(field, e.target.value)}
                style={inputStyle}
                placeholder={placeholder}
                id={`mobile-${field}`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Full specs — sectioned (Overview, Memory, Battery, etc.) */}
      <div style={sectionStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontWeight: 700 }}>Full Specs / Other Details</h3>
            <p style={{ color: 'var(--text-2)', fontSize: '0.8rem', marginTop: 4 }}>
              Add detailed rows under each section. These show on the product Specifications tab.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              value={customSection}
              onChange={(e) => setCustomSection(e.target.value)}
              style={{ ...inputStyle, width: 180 }}
              placeholder="Custom section name"
            />
            <button type="button" onClick={addCustomSection} className="btn btn-outline btn-sm">
              + Section
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
          {Object.entries(specSections).map(([section, rows]) => (
            <div key={section} style={{ border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 14px', background: 'var(--surface-2)' }}>
                <strong style={{ fontSize: '0.85rem' }}>{section}</strong>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => addSpecRow(section)}>
                  + Row
                </button>
              </div>
              <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {rows.length === 0 ? (
                  <p style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>
                    No rows yet.{' '}
                    <button type="button" onClick={() => addSpecRow(section)} style={{ color: 'var(--primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                      Add one
                    </button>
                  </p>
                ) : (
                  rows.map((row, i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 10, alignItems: 'center' }}>
                      <input
                        value={row.key}
                        onChange={(e) => updateSpecRow(section, i, 'key', e.target.value)}
                        style={inputStyle}
                        placeholder="Label (e.g. PTA Approved)"
                      />
                      <input
                        value={row.value}
                        onChange={(e) => updateSpecRow(section, i, 'value', e.target.value)}
                        style={inputStyle}
                        placeholder="Value (e.g. Yes)"
                      />
                      <button
                        type="button"
                        onClick={() => removeSpecRow(section, i)}
                        style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: 'none', borderRadius: 'var(--r)', padding: '8px 12px', cursor: 'pointer', fontWeight: 700 }}
                      >
                        ✕
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SEO */}
      <div style={sectionStyle}>
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>SEO</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={labelStyle}>Meta Title (leave blank to auto-generate)</label>
            <input value={form.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} style={inputStyle} placeholder="Samsung Galaxy S24 Ultra Price in Pakistan..." id="mobile-meta-title" />
          </div>
          <div>
            <label style={labelStyle}>Meta Description (max 160 chars)</label>
            <textarea
              value={form.metaDesc}
              onChange={(e) => set('metaDesc', e.target.value)}
              style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
              maxLength={160}
              placeholder="Samsung Galaxy S24 Ultra price in Pakistan..."
              id="mobile-meta-desc"
            />
            <p style={{ fontSize: '0.75rem', color: form.metaDesc.length > 140 ? '#F59E0B' : 'var(--text-2)', marginTop: 4 }}>
              {form.metaDesc.length}/160
            </p>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button type="button" onClick={() => router.back()} className="btn btn-outline">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="btn btn-primary" id="mobile-save-btn">
          {saving ? 'Saving...' : isEdit ? 'Update Phone' : 'Add Phone'}
        </button>
      </div>
    </form>
  );
}
