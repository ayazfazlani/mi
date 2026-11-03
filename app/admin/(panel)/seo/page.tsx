'use client';
import { useState, useEffect } from 'react';

const SEO_FIELDS = [
  { key: 'site_name', label: 'Site Name', placeholder: 'MobiStore Pakistan', desc: 'Shown in browser tab, OG tags, and schema' },
  { key: 'home_description', label: 'Homepage Meta Description', placeholder: 'Find the latest mobile phones...', desc: 'Shown on Google search results', textarea: true },
  { key: 'whatsapp_number', label: 'WhatsApp Number', placeholder: '+923001234567', desc: 'Used for WhatsApp chat button (include +92 country code)' },
  { key: 'ga_id', label: 'Google Analytics ID', placeholder: 'G-XXXXXXXXXX', desc: 'Add your GA4 Measurement ID' },
  { key: 'gsc_verification', label: 'Google Search Console Verification', placeholder: 'XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', desc: 'Meta tag content value for GSC verification' },
  { key: 'organization_email', label: 'Organization Email', placeholder: 'info@mobistore.pk', desc: 'Used in schema.org Organization markup' },
  { key: 'organization_phone', label: 'Organization Phone', placeholder: '+923001234567', desc: 'Used in schema.org ContactPoint' },
  { key: 'organization_city', label: 'City', placeholder: 'Lahore', desc: 'Used in local schema markup' },
  { key: 'fb_url', label: 'Facebook Page URL', placeholder: 'https://facebook.com/mobistore' },
  { key: 'instagram_url', label: 'Instagram URL', placeholder: 'https://instagram.com/mobistore' },
  { key: 'twitter_url', label: 'Twitter/X URL', placeholder: 'https://twitter.com/mobistore' },
  { key: 'robots_txt', label: 'Robots.txt Content', placeholder: 'User-agent: *\nAllow: /', textarea: true, desc: 'Controls search engine crawling' },
];

export default function AdminSeoPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/seo')
      .then((r) => r.json())
      .then((data) => { setSettings(data); setLoading(false); });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/seo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const inputStyle = { background: 'var(--surface-2)', border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '10px 14px', fontSize: '0.9rem', width: '100%', color: 'inherit' };

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>SEO Settings</h1>
        <p style={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>Global site meta, schema.org data, and social links</p>
      </div>

      {saved && (
        <div style={{ background: 'rgba(34,197,94,0.12)', color: '#22C55E', borderRadius: 'var(--r)', padding: '12px 16px', marginBottom: 20, border: '1px solid rgba(34,197,94,0.2)', fontWeight: 600 }}>
          ✅ Settings saved successfully!
        </div>
      )}

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ height: 60, background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      ) : (
        <form onSubmit={handleSave}>
          {/* Main SEO */}
          <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>🌐 Site Identity</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {SEO_FIELDS.slice(0, 2).map(({ key, label, placeholder, desc, textarea }) => (
                <div key={key}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 4 }} htmlFor={`seo-${key}`}>{label}</label>
                  {desc && <p style={{ fontSize: '0.75rem', color: 'var(--text-3, #9CA3AF)', marginBottom: 6 }}>{desc}</p>}
                  {textarea ? (
                    <textarea
                      id={`seo-${key}`}
                      value={settings[key] || ''}
                      onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.value }))}
                      style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
                      placeholder={placeholder}
                    />
                  ) : (
                    <input
                      id={`seo-${key}`}
                      value={settings[key] || ''}
                      onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.value }))}
                      style={inputStyle}
                      placeholder={placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Contact & WhatsApp */}
          <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>📞 Contact & Location</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              {SEO_FIELDS.slice(2, 5).map(({ key, label, placeholder, desc }) => (
                <div key={key}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 4 }} htmlFor={`seo-${key}`}>{label}</label>
                  {desc && <p style={{ fontSize: '0.75rem', color: '#9CA3AF', marginBottom: 6 }}>{desc}</p>}
                  <input id={`seo-${key}`} value={settings[key] || ''} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.value }))} style={inputStyle} placeholder={placeholder} />
                </div>
              ))}
            </div>
          </div>

          {/* Organization */}
          <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>🏢 Organization (Schema.org)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
              {SEO_FIELDS.slice(5, 8).map(({ key, label, placeholder, desc }) => (
                <div key={key}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 4 }} htmlFor={`seo-${key}`}>{label}</label>
                  {desc && <p style={{ fontSize: '0.75rem', color: '#9CA3AF', marginBottom: 6 }}>{desc}</p>}
                  <input id={`seo-${key}`} value={settings[key] || ''} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.value }))} style={inputStyle} placeholder={placeholder} />
                </div>
              ))}
            </div>
          </div>

          {/* Social */}
          <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 20 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>📣 Social Media</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              {SEO_FIELDS.slice(8, 11).map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-2)', marginBottom: 4 }} htmlFor={`seo-${key}`}>{label}</label>
                  <input id={`seo-${key}`} value={settings[key] || ''} onChange={(e) => setSettings((p) => ({ ...p, [key]: e.target.value }))} style={inputStyle} placeholder={placeholder} />
                </div>
              ))}
            </div>
          </div>

          {/* Robots.txt */}
          <div style={{ background: 'white', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)', padding: 24, marginBottom: 24 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 20 }}>🤖 Robots.txt</h2>
            {(() => {
              const f = SEO_FIELDS[11];
              return (
                <div>
                  {f.desc && <p style={{ fontSize: '0.82rem', color: '#9CA3AF', marginBottom: 8 }}>{f.desc}</p>}
                  <textarea
                    id={`seo-${f.key}`}
                    value={settings[f.key] || ''}
                    onChange={(e) => setSettings((p) => ({ ...p, [f.key]: e.target.value }))}
                    style={{ ...inputStyle, minHeight: 120, resize: 'vertical', fontFamily: 'monospace', fontSize: '0.85rem' }}
                    placeholder={f.placeholder}
                  />
                </div>
              );
            })()}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={saving} style={{ minWidth: 160 }} id="seo-save-btn">
              {saving ? 'Saving Settings...' : saved ? '✅ Saved!' : 'Save All Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
