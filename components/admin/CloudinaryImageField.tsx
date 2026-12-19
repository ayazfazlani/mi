'use client';

import { useRef, useState } from 'react';
import { uploadImageFile } from '@/lib/cloudinary-client';

interface CloudinaryImageFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  folder: 'brands' | 'blog';
  inputStyle: React.CSSProperties;
}

export default function CloudinaryImageField({
  id,
  label,
  value,
  onChange,
  folder,
  inputStyle,
}: CloudinaryImageFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const uploaded = await uploadImageFile(file, folder);
      onChange(uploaded.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div>
      <label htmlFor={id} style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 6 }}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        style={inputStyle}
        placeholder="Image URL or upload an image"
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleUpload}
          disabled={uploading}
          aria-label={`Choose ${label.toLowerCase()} to upload to Cloudinary`}
          style={{ display: 'none' }}
        />
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? 'Uploading to Cloudinary...' : 'Choose image for Cloudinary upload'}
        </button>
        {uploading && <span role="status" style={{ fontSize: '0.8rem', color: 'var(--text-2)' }}>Uploading...</span>}
      </div>
      {error && <p role="alert" style={{ color: '#B91C1C', fontSize: '0.8rem', marginTop: 6 }}>{error}</p>}
    </div>
  );
}
