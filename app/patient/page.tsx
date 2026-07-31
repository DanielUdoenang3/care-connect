import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';

export const metadata = { title: 'My Dashboard — CareConnect' };

export default async function PatientDashboardPage() {
  const session = await getSession();
  if (!session || session.accountType !== 'PATIENT') redirect('/login');

  const patient = await prisma.patient.findUnique({
    where: { id: session.userId },
    select: { firstName: true, lastName: true, email: true, createdAt: true },
  });

  const today = new Date(); today.setHours(0, 0, 0, 0);

  const upcomingAppointments = await prisma.appointment.findMany({
    where: { patientId: session.userId, date: { gte: today }, status: { in: ['PENDING', 'CONFIRMED'] } },
    include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
    orderBy: { date: 'asc' },
    take: 5,
  });

  const totalAppointments = await prisma.appointment.count({ where: { patientId: session.userId } });
  const totalRecords = await prisma.medicalRecord.count({ where: { patientId: session.userId } });

  function formatDate(d: Date) {
    const iso = d.toISOString();
    const [year, month, day] = iso.split('T')[0].split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return utcDate.toLocaleDateString('en-GB', { 
      weekday: 'short', 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  const statusColor: Record<string, string> = {
    PENDING: '#F59E0B', CONFIRMED: '#3B82F6', CANCELLED: '#EF4444', COMPLETED: '#10B981',
  };

  const stats = [
    { label: 'Upcoming', value: upcomingAppointments.length, accent: '#3B82F6', icon: '📅' },
    { label: 'Total Appointments', value: totalAppointments, accent: '#0A2540', icon: '📋' },
    { label: 'Medical Records', value: totalRecords, accent: '#4FA8DE', icon: '🗂️' },
  ];

  return (
    <div>
      <style dangerouslySetInnerHTML={{ __html: `
        .stat-card {
          background: var(--glass-bg);
          backdrop-filter: var(--glass-blur);
          -webkit-backdrop-filter: var(--glass-blur);
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
          border-radius: 16px;
          padding: 24px 22px;
          position: relative;
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
        .appt-card {
          background: var(--glass-bg);
          backdrop-filter: var(--glass-blur);
          -webkit-backdrop-filter: var(--glass-blur);
          border: 1px solid var(--glass-border);
          box-shadow: var(--glass-shadow);
          border-radius: 14px;
          padding: 18px 22px;
          display: flex; align-items: center; gap: 20px; flex-wrap: wrap;
          transition: transform 0.18s ease;
        }
        .appt-card:hover { transform: translateY(-1px); }
        .dash-heading { font-family: 'Newsreader', serif; color: var(--text-primary); }
        .dash-sub { color: var(--text-secondary); }
        .dash-muted { color: var(--text-muted); }
        @media (max-width: 600px) {
          .stat-card { padding: 18px 16px; }
          .appt-card { padding: 14px 16px; gap: 12px; }
        }
      `}} />

      {/* Welcome Header */}
      <div style={{ marginBottom: '36px' }}>
        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--blue)', marginBottom: '10px', fontWeight: 600 }}>
          Patient Dashboard
        </div>
        <h1 className="dash-heading" style={{ fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: 600, marginBottom: '6px' }}>
          Good day, {patient?.firstName} 👋
        </h1>
        <p className="dash-sub" style={{ fontSize: '15px' }}>
          Here&apos;s an overview of your health activity.
        </p>
      </div>

      {/* Glassmorphism Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '36px' }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            {/* Accent glow */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: s.accent, borderRadius: '16px 16px 0 0' }} />
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '32px', fontWeight: 600, color: s.accent, lineHeight: 1, marginBottom: '8px' }}>
              {s.value}
            </div>
            <div className="dash-muted" style={{ fontSize: '13px', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '44px' }}>
        <Link href="/patient/appointments/book" className="btn btn-primary" style={{ fontSize: '14px' }}>
          Book appointment →
        </Link>
        <Link href="/patient/appointments" className="btn btn-ghost" style={{ fontSize: '14px' }}>
          All appointments
        </Link>
        <Link href="/patient/records" className="btn btn-ghost" style={{ fontSize: '14px' }}>
          Medical records
        </Link>
      </div>

      {/* Upcoming Appointments */}
      <div>
        <h2 className="dash-heading" style={{ fontSize: '20px', fontWeight: 600, marginBottom: '16px' }}>
          Upcoming Appointments
        </h2>

        {upcomingAppointments.length === 0 ? (
          <div style={{ background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)', border: '1px solid var(--glass-border)', borderRadius: '14px', padding: '48px 32px', textAlign: 'center' }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>📅</div>
            <p className="dash-sub" style={{ marginBottom: '16px', fontSize: '15px' }}>No upcoming appointments.</p>
            <Link href="/patient/appointments/book" className="btn btn-primary">Book your first appointment →</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {upcomingAppointments.map(a => (
              <div key={a.id} className="appt-card">
                {/* Time badge */}
                <div style={{ background: 'rgba(79,168,222,0.12)', borderRadius: '8px', padding: '8px 12px', flexShrink: 0, textAlign: 'center' }}>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', color: 'var(--sky)', fontWeight: 600 }}>{a.timeSlot}</div>
                </div>

                {/* Doctor info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="dash-heading" style={{ fontWeight: 600, fontSize: '15px', fontFamily: 'inherit' }}>
                    Dr. {a.doctor.staffUser.firstName} {a.doctor.staffUser.lastName}
                  </div>
                  <div className="dash-muted" style={{ fontSize: '13px', marginTop: '2px' }}>
                    {a.doctor.specialty} · {formatDate(a.date)}
                  </div>
                </div>

                {/* Status chip */}
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', padding: '5px 12px', borderRadius: '20px', background: `${statusColor[a.status]}18`, color: statusColor[a.status], border: `1px solid ${statusColor[a.status]}40`, fontWeight: 600, flexShrink: 0 }}>
                  {a.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}



