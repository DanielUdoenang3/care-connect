import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';

export const metadata = { title: 'Staff Overview — CareConnect' };

export default async function StaffDashboardPage() {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') redirect('/staff-login');

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

  const todayCount = await prisma.appointment.count({ where: { date: { gte: today, lt: tomorrow } } });
  const patientCount = await prisma.patient.count();
  const pendingCount = await prisma.appointment.count({ where: { status: 'PENDING', date: { gte: today, lt: tomorrow } } });
  const confirmedCount = await prisma.appointment.count({ where: { status: 'CONFIRMED', date: { gte: today, lt: tomorrow } } });

  const roleGreeting: Record<string, string> = {
    DOCTOR: "Here's your clinic schedule for today.",
    NURSE: "Here's the patient queue for today.",
    ADMIN: "Here's an overview of today's clinic activity.",
    MANAGER: "Here's the operational summary.",
  };

  const quickActions: Record<string, { label: string; href: string; primary?: boolean }[]> = {
    DOCTOR: [{ label: "View my schedule →", href: "/staff/schedule", primary: true }, { label: "Patient registry", href: "/staff/patients" }],
    NURSE: [{ label: "Today's queue →", href: "/staff/schedule", primary: true }, { label: "Patient registry", href: "/staff/patients" }],
    ADMIN: [{ label: "Today's schedule →", href: "/staff/schedule", primary: true }, { label: "Register patient →", href: "/staff/patients", primary: false }, { label: "Patient registry", href: "/staff/patients" }],
    MANAGER: [{ label: "View schedule →", href: "/staff/schedule", primary: true }, { label: "View reports →", href: "/staff/reports", primary: true }, { label: "Patient registry", href: "/staff/patients" }],
  };

  const actions = session.role ? quickActions[session.role] : [];

  return (
    <div>
      <div style={{ marginBottom: '36px' }}>
        <div className="eyebrow" style={{ marginBottom: '8px', color: 'var(--blue)' }}>Staff console</div>
        <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>Good day 👋</h1>
        <p style={{ color: 'var(--slate)', fontSize: '15px' }}>{session.role ? roleGreeting[session.role] : 'Welcome to the staff portal.'}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '36px' }}>
        {[
          { label: "Today's appointments", value: todayCount, color: 'var(--blue)' },
          { label: 'Pending confirmation', value: pendingCount, color: '#F59E0B' },
          { label: 'Confirmed / arrived', value: confirmedCount, color: '#10B981' },
          { label: 'Total patients', value: patientCount, color: 'var(--navy)' },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '12px', padding: '24px 20px', boxShadow: 'var(--shadow)' }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '28px', fontWeight: 500, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: '13px', color: 'var(--slate)', marginTop: '6px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {actions.map(a => (
          <Link key={a.href} href={a.href} className={a.primary ? 'btn btn-primary' : 'btn btn-ghost'}>{a.label}</Link>
        ))}
      </div>
    </div>
  );
}
