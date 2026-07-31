'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function PatientSignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Registration failed.'); return; }
      router.push('/patient');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', border: '1px solid var(--line)', borderRadius: '8px',
    padding: '11px 45px 11px 14px', fontSize: '14.5px', color: 'var(--navy)',
    background: 'var(--paper)', outline: 'none', fontFamily: 'inherit',
  };

  const buttonStyle: React.CSSProperties = {
    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
    background: 'none', border: 'none', cursor: 'pointer', color: 'var(--slate-light)',
    display: 'flex', alignItems: 'center', padding: '4px'
  };

  return (
    <div style={{ width: '100%', maxWidth: '480px' }}>
      <div style={{
        background: 'var(--white)', border: '1px solid var(--line)',
        borderRadius: '16px', padding: '44px 40px', boxShadow: 'var(--shadow-lg)',
      }}>
        <div className="eyebrow" style={{ marginBottom: '8px' }}>Patient portal</div>
        <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '28px', fontWeight: 600, marginBottom: '6px', color: 'var(--navy)' }}>
          Create your account
        </h1>
        <p style={{ color: 'var(--slate)', fontSize: '14.5px', marginBottom: '32px' }}>
          Register once — book appointments and access your records anytime.
        </p>

        {error && (
          <div style={{
            background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px',
            padding: '12px 14px', marginBottom: '20px', color: '#991B1B', fontSize: '13.5px',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="field">
              <label htmlFor="firstName">First name</label>
              <input id="firstName" type="text" required value={form.firstName} onChange={e => update('firstName', e.target.value)} placeholder="Ada" style={{ ...inputStyle, padding: '11px 14px' }} />
            </div>
            <div className="field">
              <label htmlFor="lastName">Last name</label>
              <input id="lastName" type="text" required value={form.lastName} onChange={e => update('lastName', e.target.value)} placeholder="Okonkwo" style={{ ...inputStyle, padding: '11px 14px' }} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" required value={form.email} onChange={e => update('email', e.target.value)} placeholder="you@example.com" style={{ ...inputStyle, padding: '11px 14px' }} />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone number <span style={{ color: 'var(--slate-light)', fontWeight: 400 }}>(optional)</span></label>
            <input id="phone" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+234 800 000 0000" style={{ ...inputStyle, padding: '11px 14px' }} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input id="password" type={showPassword ? 'text' : 'password'} required value={form.password} onChange={e => update('password', e.target.value)} placeholder="Min. 8 characters" style={inputStyle} />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={buttonStyle}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <div style={{ position: 'relative' }}>
              <input id="confirm" type={showConfirmPassword ? 'text' : 'password'} required value={form.confirm} onChange={e => update('confirm', e.target.value)} placeholder="Re-enter your password" style={inputStyle} />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                style={buttonStyle}
                aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              >
                {showConfirmPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ 
              width: '100%', 
              justifyContent: 'center', 
              marginTop: '4px', 
              opacity: loading ? 0.75 : 1, 
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {loading ? (
              <>
                <svg style={{ animation: 'spin 1s infinite linear', width: '16px', height: '16px', flexShrink: 0 }} viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span>Creating account…</span>
                <style dangerouslySetInnerHTML={{ __html: `
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                `}} />
              </>
            ) : (
              'Create account →'
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13.5px', color: 'var(--slate)' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: 'var(--blue)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
