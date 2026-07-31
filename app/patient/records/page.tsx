import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { logAction } from '@/lib/audit';

export const metadata = { title: 'Medical Records — CareConnect' };

export default async function MedicalRecordsPage() {
  const session = await getSession();
  if (!session || session.accountType !== 'PATIENT') redirect('/login');

  const records = await prisma.medicalRecord.findMany({
    where: { patientId: session.userId },
    include: {
      appointment: {
        include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  await logAction({ actorId: session.userId, actorType: 'PATIENT', action: 'MEDICAL_RECORDS_VIEWED' });

  function formatDate(d: Date) {
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: '8px' }}>Patient portal</div>
      <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>Medical Records</h1>
      <p style={{ color: 'var(--slate)', marginBottom: '36px', fontSize: '15px' }}>Your complete health history, securely stored.</p>

      {records.length === 0 ? (
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '16px', padding: '60px', textAlign: 'center' }}>
          <p style={{ color: 'var(--slate)', fontSize: '16px' }}>No medical records yet.</p>
          <p style={{ color: 'var(--slate-light)', fontSize: '13.5px', marginTop: '8px' }}>Records are created by your doctor after each completed appointment.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {records.map(r => (
            <div key={r.id} style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '14px', padding: '28px 28px', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
                <div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', color: 'var(--sky)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>
                    {r.appointment ? `Dr. ${r.appointment.doctor.staffUser.firstName} ${r.appointment.doctor.staffUser.lastName}` : 'Clinical record'}
                  </div>
                  <div style={{ fontFamily: "'Newsreader', serif", fontSize: '18px', fontWeight: 600, color: 'var(--navy)' }}>
                    {r.diagnosis}
                  </div>
                </div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--slate-light)' }}>
                  {formatDate(r.createdAt)}
                </div>
              </div>
              {r.prescription && (
                <div style={{ background: 'var(--paper-deep)', borderRadius: '8px', padding: '12px 16px', marginBottom: '12px' }}>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '10.5px', color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>Prescription</div>
                  <div style={{ fontSize: '14.5px', color: 'var(--navy)' }}>{r.prescription}</div>
                </div>
              )}
              {r.notes && (
                <div style={{ fontSize: '14px', color: 'var(--slate)', borderTop: '1px solid var(--line)', paddingTop: '12px', marginTop: '4px' }}>
                  <strong style={{ color: 'var(--navy)' }}>Notes: </strong>{r.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
