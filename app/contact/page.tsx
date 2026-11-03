'use client';
import { useState } from 'react';
import { Metadata } from 'next';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate submission — in production, connect to email service or WhatsApp
    await new Promise((r) => setTimeout(r, 1200));
    setSent(true);
    setLoading(false);
  };

  return (
    <div style={{ padding: '48px 0' }}>
      {/* Hero */}
      <div
        style={{
          background: 'var(--grad-primary)',
          padding: '60px 20px',
          textAlign: 'center',
          color: 'white',
          marginBottom: 56,
        }}
      >
        <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, marginBottom: 12 }}>
          Contact Us
        </h1>
        <p style={{ fontSize: '1.05rem', opacity: 0.85, maxWidth: 500, margin: '0 auto' }}>
          Have a question about a phone or price? We&apos;d love to help!
        </p>
      </div>

      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 40,
            maxWidth: 1000,
            margin: '0 auto',
          }}
        >
          {/* Contact info */}
          <div>
            <h2 style={{ fontWeight: 800, fontSize: '1.4rem', marginBottom: 24 }}>Get in Touch</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {[
                {
                  icon: '📱',
                  title: 'WhatsApp',
                  value: '+92 300 123 4567',
                  link: 'https://wa.me/923001234567',
                  desc: 'Chat with us directly on WhatsApp',
                },
                {
                  icon: '📧',
                  title: 'Email',
                  value: 'info@mobistore.pk',
                  link: 'mailto:info@mobistore.pk',
                  desc: 'We reply within 24 hours',
                },
                {
                  icon: '📍',
                  title: 'Location',
                  value: 'Lahore, Pakistan',
                  link: null,
                  desc: 'Serving all of Pakistan',
                },
              ].map((c) => (
                <div
                  key={c.title}
                  className="card"
                  style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'flex-start' }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      background: 'rgba(0,119,255,0.1)',
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.3rem',
                      flexShrink: 0,
                    }}
                  >
                    {c.icon}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, marginBottom: 2 }}>{c.title}</p>
                    {c.link ? (
                      <a
                        href={c.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}
                      >
                        {c.value}
                      </a>
                    ) : (
                      <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{c.value}</p>
                    )}
                    <p style={{ color: 'var(--text-2)', fontSize: '0.82rem', marginTop: 2 }}>{c.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* WhatsApp CTA */}
            <a
              href="https://wa.me/923001234567?text=Hi!%20I%20have%20a%20question%20about%20a%20mobile%20phone."
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-full"
              style={{
                marginTop: 28,
                background: '#25D366',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                fontSize: '1rem',
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>💬</span>
              Chat on WhatsApp Now
            </a>
          </div>

          {/* Contact form */}
          <div>
            {sent ? (
              <div
                className="card"
                style={{
                  padding: 40,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <div style={{ fontSize: '4rem' }}>✅</div>
                <h3 style={{ fontWeight: 800, fontSize: '1.3rem' }}>Message Sent!</h3>
                <p style={{ color: 'var(--text-2)' }}>
                  Thanks for reaching out. We&apos;ll get back to you within 24 hours.
                </p>
                <button
                  onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', subject: '', message: '' }); }}
                  className="btn btn-outline"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: 24 }}>Send a Message</h2>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="form-input"
                        placeholder="Ahmed Ali"
                        id="contact-name"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone (optional)</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="form-input"
                        placeholder="+92 300..."
                        id="contact-phone"
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="form-input"
                      placeholder="your@email.com"
                      id="contact-email"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subject</label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="form-input"
                      id="contact-subject"
                    >
                      <option value="">Select a topic...</option>
                      <option value="price-inquiry">Price Inquiry</option>
                      <option value="spec-question">Spec Question</option>
                      <option value="report-error">Report an Error</option>
                      <option value="partnership">Partnership</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Message *</label>
                    <textarea
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="form-input"
                      placeholder="Tell us how we can help..."
                      rows={5}
                      id="contact-message"
                      style={{ resize: 'vertical' }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-full"
                    disabled={loading}
                    id="contact-submit-btn"
                  >
                    {loading ? 'Sending...' : 'Send Message →'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
