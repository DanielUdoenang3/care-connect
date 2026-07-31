import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { logAction } from '@/lib/audit';

export default async function PatientDetailPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') redirect('/staff-login');

  const patient = await prisma.patient.findUnique({
    where: { id: params.id },
    include: {
      appointments: {
        include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
        orderBy: { date: 'desc' },
      },
      medicalRecords: {
        include: { appointment: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!patient) notFound();

  await logAction({ actorId: session.userId, actorType: 'STAFF', action: 'PATIENT_RECORD_ACCESSED', details: patient.id });

  function formatDate(d: Date) {
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  const statusColor: Record<string, string> = {
    PENDING: '#F59E0B', CONFIRMED: '#10B981', CANCELLED: '#EF4444', COMPLETED: 'var(--blue)',
  };

  return (
    <div>
      <div style={{ marginBottom: '8px' }}>
        <Link href="/staff/patients" style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--slate)', textDecoration: 'none' }}>
          ← Back to registry
        </Link>
      </div>
      <div className="eyebrow" style={{ marginBottom: '8px' }}>Patient record</div>
      <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
        {patient.firstName} {patient.lastName}
      </h1>

      {/* Profile card */}
      <div style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '14px', padding: '24px', marginBottom: '32px', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          {[
            { label: 'Email', value: patient.email },
            { label: 'Phone', value: patient.phone || '—' },
            { label: 'Date of birth', value: patient.dateOfBirth ? formatDate(patient.dateOfBirth) : '—' },
            { label: 'Registered', value: formatDate(patient.createdAt) },
          ].map(f => (
            <div key={f.label}>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '10.5px', color: 'var(--slate-light)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>{f.label}</div>
              <div style={{ fontSize: '14.5px', color: 'var(--navy)' }}>{f.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Appointments */}
      <h2 style={{ fontFamily: "'Newsreader', serif", fontSize: '22px', color: 'var(--navy)', marginBottom: '16px' }}>
        Appointments ({patient.appointments.length})
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '36px' }}>
        {patient.appointments.length === 0 ? (
          <p style={{ color: 'var(--slate)' }}>No appointments yet.</p>
        ) : patient.appointments.map(a => (
          <div key={a.id} style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '10px', padding: '14px 20px', display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--sky)' }}>{a.timeSlot}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14.5px', fontWeight: 500, color: 'var(--navy)' }}>Dr. {a.doctor.staffUser.firstName} {a.doctor.staffUser.lastName}</div>
              <div style={{ fontSize: '12.5px', color: 'var(--slate)' }}>{formatDate(a.date)} · {a.doctor.specialty}</div>
            </div>
            <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', padding: '3px 10px', borderRadius: '20px', color: statusColor[a.status], border: `1px solid ${statusColor[a.status]}40` }}>{a.status}</div>
          </div>
        ))}
      </div>

      {/* Medical records */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontFamily: "'Newsreader', serif", fontSize: '22px', color: 'var(--navy)' }}>Medical Records ({patient.medicalRecords.length})</h2>
        {session.role === 'DOCTOR' && (
          <Link href={`/staff/patients/${patient.id}/add-record`} className="btn btn-primary" style={{ fontSize: '13px', padding: '8px 16px' }}>+ Add record</Link>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {patient.medicalRecords.length === 0 ? (
          <p style={{ color: 'var(--slate)' }}>No medical records yet.</p>
        ) : patient.medicalRecords.map(r => (
          <div key={r.id} style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '12px', padding: '20px 22px', boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ fontFamily: "'Newsreader', serif", fontSize: '17px', fontWeight: 600, color: 'var(--navy)' }}>{r.diagnosis}</div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', color: 'var(--slate-light)' }}>{formatDate(r.createdAt)}</div>
            </div>
            {r.prescription && <div style={{ fontSize: '13.5px', color: 'var(--slate)', marginBottom: '6px' }}><strong>Rx:</strong> {r.prescription}</div>}
            {r.notes && <div style={{ fontSize: '13px', color: 'var(--slate-light)' }}>{r.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
