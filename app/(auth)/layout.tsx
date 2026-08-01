import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--paper)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <header style={{
        borderBottom: '1px solid var(--line)',
        background: 'rgba(245,248,252,0.92)',
        backdropFilter: 'blur(10px)',
      }}>
        <div className="wrap" style={{ display: 'flex', alignItems: 'center', height: '68px' }}>
          <a href="/" className="logo" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <img src="/careconnect-removebg-preview.png" alt="CareConnect" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            CareConnect
          </a>
        </div>
      </header>
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
      }}>
        {children}
      </main>
      <footer style={{
        textAlign: 'center',
        padding: '20px',
        fontSize: '12.5px',
        color: 'var(--slate-light)',
        borderTop: '1px solid var(--line)',
      }}>
        © 2026 CareConnect · Systems Analysis &amp; Design — Group 8
      </footer>
    </div>
  );
}
