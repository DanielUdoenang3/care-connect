'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function StaffLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/staff-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Login failed.'); return; }
      router.push('/staff');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ width: '100%', maxWidth: '440px' }}>
      <div style={{
        background: 'var(--white)', border: '1px solid var(--line)',
        borderRadius: '16px', padding: '44px 40px', boxShadow: 'var(--shadow-lg)',
      }}>
        {/* Staff badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'var(--paper-deep)', border: '1px solid var(--line)',
          borderRadius: '30px', padding: '5px 14px', marginBottom: '22px',
        }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--sky)' }}></span>
          <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--blue)' }}>
            Staff console
          </span>
        </div>

        <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '28px', fontWeight: 600, marginBottom: '6px', color: 'var(--navy)' }}>
          Staff portal login
        </h1>
        <p style={{ color: 'var(--slate)', fontSize: '14.5px', marginBottom: '32px' }}>
          For doctors, nurses, administrators, and clinic managers.
        </p>

        {error && (
          <div style={{
            background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px',
            padding: '12px 14px', marginBottom: '20px', color: '#991B1B', fontSize: '13.5px',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="field">
            <label htmlFor="staffEmail">Work email address</label>
            <input
              id="staffEmail"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="staff@careconnect.clinic"
              style={{
                width: '100%', border: '1px solid var(--line)', borderRadius: '8px',
                padding: '11px 14px', fontSize: '14.5px', color: 'var(--navy)',
                background: 'var(--paper)', outline: 'none', fontFamily: 'inherit',
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="staffPassword">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="staffPassword"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%', border: '1px solid var(--line)', borderRadius: '8px',
                  padding: '11px 45px 11px 14px', fontSize: '14.5px', color: 'var(--navy)',
                  background: 'var(--paper)', outline: 'none', fontFamily: 'inherit',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--slate-light)',
                  display: 'flex', alignItems: 'center', padding: '4px'
                }}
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
          <button
            type="submit"
            disabled={loading}
            style={{
              background: 'var(--navy)', color: 'var(--white)', border: 'none',
              borderRadius: '8px', padding: '13px', fontSize: '15px', fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.75 : 1,
              fontFamily: 'inherit', transition: 'background 0.2s ease',
              marginTop: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            {loading ? (
              <>
                <svg style={{ animation: 'spin 1s infinite linear', width: '16px', height: '16px', flexShrink: 0 }} viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
                </svg>
                <span>Signing in…</span>
                <style dangerouslySetInnerHTML={{ __html: `
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                `}} />
              </>
            ) : (
              'Access staff portal →'
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--slate-light)' }}>
          Staff accounts are created by your clinic administrator.
        </p>
        <p style={{ textAlign: 'center', marginTop: '10px', fontSize: '13px', color: 'var(--slate-light)' }}>
          Are you a patient?{' '}
          <Link href="/login" style={{ color: 'var(--blue)' }}>Patient login →</Link>
        </p>
      </div>
    </div>
  );
}
