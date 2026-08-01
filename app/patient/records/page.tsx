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

  logAction({ actorId: session.userId, actorType: 'PATIENT', action: 'MEDICAL_RECORDS_VIEWED' });

  function formatDate(d: Date) {
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function formatBytes(bytes?: number | null) {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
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

              {/* File Attachment View & Download */}
              {r.fileUrl && (
                <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'rgba(29, 93, 166, 0.1)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--navy)' }}>{r.fileName || 'Attached Lab Result / Document'}</div>
                      {r.fileSize && <div style={{ fontSize: '11.5px', color: 'var(--slate)' }}>{formatBytes(r.fileSize)}</div>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                      style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px', textDecoration: 'none' }}
                    >
                      View File
                    </a>
                    <a
                      href={r.fileUrl}
                      download={r.fileName || 'medical-record'}
                      className="btn btn-primary"
                      style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '8px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      Download File
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
