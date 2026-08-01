'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';
import ThemeToggle from '@/components/ThemeToggle';

interface StaffSidebarProps {
  role: string;
  staffName: string;
  staffEmail: string;
}

const roleLabels: Record<string, string> = {
  DOCTOR: 'Doctor', NURSE: 'Nurse', ADMIN: 'Administrator', MANAGER: 'Clinic Manager',
};

// ── SVG Icons ────────────────────────────────────────
const Icons = {
  Overview: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  Schedule: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  Patients: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Reports: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
    </svg>
  ),
  User: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Settings: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

export default function StaffSidebar({ role, staffName, staffEmail }: StaffSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: '/staff', label: 'Overview', Icon: Icons.Overview },
    { href: '/staff/schedule', label: 'Clinic Schedule', Icon: Icons.Schedule },
    { href: '/staff/patients', label: 'Patient Registry', Icon: Icons.Patients },
    ...(role === 'MANAGER' ? [{ href: '/staff/reports', label: 'Performance Reports', Icon: Icons.Reports }] : []),
    { href: '/staff/profile', label: 'Profile & settings', Icon: Icons.Settings },
  ];

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .staff-sidebar-container {
          position: fixed; top: 0; left: 0; bottom: 0; width: 260px;
          background: var(--navy-sidebar, #0A2540);
          border-right: 1px solid rgba(255,255,255,0.06);
          display: flex; flex-direction: column; z-index: 100;
          transition: transform 0.3s cubic-bezier(0.25, 1, 0.5, 1);
        }
        [data-theme="dark"] .staff-sidebar-container {
          background: #020817;
          border-right: 1px solid rgba(255,255,255,0.05);
        }
        .staff-main-content {
          margin-left: 260px; min-height: 100vh;
          padding: 40px 48px; background: var(--page-bg);
          transition: margin-left 0.3s ease, background 0.3s ease;
        }
        .staff-mobile-header {
          display: none; height: 64px;
          background: var(--navy-sidebar, #0A2540);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          align-items: center; justify-content: space-between;
          padding: 0 20px; position: sticky; top: 0; z-index: 99;
        }
        [data-theme="dark"] .staff-mobile-header { background: #020817; }
        .staff-mobile-overlay {
          display: none; position: fixed; inset: 0;
          background: rgba(0,0,0,0.55); backdrop-filter: blur(4px);
          z-index: 98; opacity: 0; transition: opacity 0.3s ease; pointer-events: none;
        }
        .staff-nav-link {
          display: flex; align-items: center; gap: 12px;
          padding: 11px 16px; border-radius: 10px;
          font-size: 14px; font-weight: 500;
          color: rgba(255,255,255,0.6);
          background: transparent; transition: all 0.18s ease; text-decoration: none;
        }
        .staff-nav-link:hover { background: rgba(255,255,255,0.07); color: white; }
        .staff-nav-link.active { background: rgba(79,168,222,0.15); color: white; font-weight: 600; }
        .staff-nav-link .snav-icon { color: rgba(255,255,255,0.35); transition: color 0.18s ease; flex-shrink: 0; }
        .staff-nav-link:hover .snav-icon, .staff-nav-link.active .snav-icon { color: var(--sky); }
        @media (max-width: 900px) {
          .staff-sidebar-container { transform: translateX(-100%); z-index: 1000; }
          .staff-sidebar-container.open { transform: translateX(0); }
          .staff-main-content { margin-left: 0; padding: 24px 16px; }
          .staff-mobile-header { display: flex; }
          .staff-mobile-overlay.open { display: block; opacity: 1; pointer-events: all; }
        }
        @media (max-width: 480px) {
          .staff-main-content { padding: 16px 12px; }
        }
      `}} />

      {/* Mobile Header */}
      <div className="staff-mobile-header">
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: "'Newsreader', serif", fontSize: '18px', fontWeight: 600, color: 'white', textDecoration: 'none' }}>
          <img src="/careconnect-removebg-preview.png" alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
          CareConnect
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          <button onClick={() => setMobileOpen(!mobileOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', color: 'white', display: 'flex', alignItems: 'center' }} aria-label="Toggle menu">
            <Icons.Menu open={mobileOpen} />
          </button>
        </div>
      </div>

      <div className={`staff-mobile-overlay ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} />

      {/* Sidebar */}
      <aside className={`staff-sidebar-container ${mobileOpen ? 'open' : ''}`}>

        {/* Brand */}
        <div style={{ padding: '24px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: "'Newsreader', serif", fontSize: '19px', fontWeight: 600, color: 'white', textDecoration: 'none' }}>
            <img src="/careconnect-removebg-preview.png" alt="" style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            CareConnect
          </Link>
          <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '10px', padding: '3px 9px', borderRadius: '20px', background: 'rgba(79,168,222,0.12)', color: 'var(--sky)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
              {roleLabels[role] || 'Staff'}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {links.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`staff-nav-link${active ? ' active' : ''}`}>
                <span className="snav-icon"><Icon /></span>
                {label}
                {active && <span style={{ marginLeft: 'auto', width: '5px', height: '5px', borderRadius: '50%', background: 'var(--sky)', flexShrink: 0 }} />}
              </Link>
            );
          })}
        </nav>

        {/* Bottom: theme + profile */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>Dark mode</span>
            <ThemeToggle />
          </div>
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.07)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(79,168,222,0.12)', border: '1px solid rgba(79,168,222,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--sky)' }}>
              <Icons.User />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: 'white', fontSize: '13.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{staffName}</div>
              <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{staffEmail}</div>
            </div>
          </div>
          <LogoutButton style={{ width: '100%', textAlign: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)', background: 'transparent' }} />
        </div>
      </aside>
    </>
  );
}
