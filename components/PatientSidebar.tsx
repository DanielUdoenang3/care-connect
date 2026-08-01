'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import ThemeToggle from '@/components/ThemeToggle';

interface PatientSidebarProps {
  patientName: string;
  patientEmail: string;
}

// ── Professional SVG icons ──────────────────────────
const Icons = {
  Dashboard: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  Appointments: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  BookSlot: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
    </svg>
  ),
  Records: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/>
    </svg>
  ),
  User: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Menu: ({ open }: { open: boolean }) => open ? (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
};

const links = [
  { href: '/patient', label: 'Dashboard', Icon: Icons.Dashboard },
  { href: '/patient/appointments', label: 'Appointments', Icon: Icons.Appointments },
  { href: '/patient/appointments/book', label: 'Book A Slot', Icon: Icons.BookSlot },
  { href: '/patient/records', label: 'Medical Records', Icon: Icons.Records },
  { href: '/patient/profile', label: 'Profile & settings', Icon: Icons.User },
];

export default function PatientSidebar({ patientName, patientEmail }: PatientSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .sidebar-container {
          position: fixed; top: 0; left: 0; bottom: 0; width: 260px;
          background: var(--sidebar-bg);
          border-right: 1px solid var(--sidebar-border);
          display: flex; flex-direction: column; z-index: 100;
          transition: transform 0.3s cubic-bezier(0.25, 1, 0.5, 1);
        }
        .main-content {
          margin-left: 260px; min-height: 100vh;
          padding: 40px 48px; background: var(--page-bg);
          transition: margin-left 0.3s ease, background 0.3s ease;
        }
        .mobile-header {
          display: none; height: 64px;
          background: var(--sidebar-bg);
          border-bottom: 1px solid var(--sidebar-border);
          align-items: center; justify-content: space-between;
          padding: 0 20px; position: sticky; top: 0; z-index: 99;
          transition: background 0.3s ease;
        }
        .mobile-overlay {
          display: none; position: fixed; inset: 0;
          background: rgba(10,37,64,0.45); backdrop-filter: blur(4px);
          z-index: 98; opacity: 0; transition: opacity 0.3s ease; pointer-events: none;
        }
        .sidebar-nav-link {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 16px; border-radius: 10px;
          font-size: 14px; font-weight: 500;
          color: var(--sidebar-text);
          background: transparent;
          transition: all 0.18s ease; text-decoration: none;
        }
        .sidebar-nav-link:hover {
          background: var(--sidebar-active-bg);
          color: var(--sidebar-active-text);
        }
        .sidebar-nav-link.active {
          background: var(--sidebar-active-bg);
          color: var(--sidebar-active-text);
          font-weight: 600;
        }
        .sidebar-nav-link .nav-icon {
          color: var(--sidebar-icon);
          transition: color 0.18s ease;
          flex-shrink: 0;
        }
        .sidebar-nav-link:hover .nav-icon,
        .sidebar-nav-link.active .nav-icon {
          color: var(--sidebar-active-text);
        }
        @media (max-width: 900px) {
          .sidebar-container { transform: translateX(-100%); z-index: 1000; }
          .sidebar-container.open { transform: translateX(0); }
          .main-content { margin-left: 0; padding: 24px 16px; }
          .mobile-header { display: flex; }
          .mobile-overlay.open { display: block; opacity: 1; pointer-events: all; }
        }
        @media (max-width: 480px) {
          .main-content { padding: 16px 12px; }
        }
      `}} />

      {/* Mobile Top Header */}
      <div className="mobile-header">
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: "'Newsreader', serif", fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none' }}>
          <img src="/careconnect-removebg-preview.png" alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
          CareConnect
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}
            aria-label="Toggle menu"
          >
            <Icons.Menu open={mobileOpen} />
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      <div className={`mobile-overlay ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} />

      {/* Left Sidebar */}
      <aside className={`sidebar-container ${mobileOpen ? 'open' : ''}`}>

        {/* Brand */}
        <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid var(--sidebar-border)' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: "'Newsreader', serif", fontSize: '19px', fontWeight: 600, color: 'var(--text-primary)', textDecoration: 'none' }}>
            <img src="/careconnect-removebg-preview.png" alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            CareConnect
          </Link>
          <div style={{ marginTop: '6px', fontFamily: "'IBM Plex Mono', monospace", fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Patient Portal
          </div>
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {links.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`sidebar-nav-link${active ? ' active' : ''}`}>
                <span className="nav-icon"><Icon /></span>
                {label}
                {active && (
                  <span style={{ marginLeft: 'auto', width: '5px', height: '5px', borderRadius: '50%', background: 'var(--blue)', flexShrink: 0 }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Theme Toggle + Profile */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--sidebar-border)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Theme toggle row */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12.5px', color: 'var(--text-muted)', fontWeight: 500 }}>Dark mode</span>
            <ThemeToggle />
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: 'var(--sidebar-border)' }} />

          {/* Profile card */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'var(--sidebar-active-bg)', border: '1px solid var(--sidebar-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--sidebar-active-text)' }}>
              <Icons.User />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{patientName}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '11.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{patientEmail}</div>
            </div>
          </div>
          <LogoutButton style={{ width: '100%', textAlign: 'center', justifyContent: 'center' }} />
        </div>
      </aside>
    </>
  );
}
