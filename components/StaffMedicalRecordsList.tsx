'use client';

import { useState } from 'react';
import Link from 'next/link';
import ConfirmModal from '@/components/ConfirmModal';

interface MedicalRecordItem {
  id: string;
  diagnosis: string;
  prescription?: string | null;
  notes?: string | null;
  fileUrl?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  createdAt: string | Date;
}

interface Props {
  patientId: string;
  records: MedicalRecordItem[];
  userRole: string;
}

export default function StaffMedicalRecordsList({ patientId, records: initialRecords, userRole }: Props) {
  const [records, setRecords] = useState<MedicalRecordItem[]>(initialRecords);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  function formatDate(d: string | Date) {
    return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatBytes(bytes?: number | null) {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  async function handleDeleteConfirm() {
    if (!deletingId) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/medical-records/${deletingId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error('Failed to delete medical record');
      }

      setRecords(prev => prev.filter(r => r.id !== deletingId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete medical record.');
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  }

  const canEditOrDelete = userRole === 'DOCTOR' || userRole === 'ADMIN';

  return (
    <div>
      <ConfirmModal
        isOpen={!!deletingId}
        title="Delete Medical Record"
        message="Are you sure you want to permanently delete this medical record? Any attached file will also be removed. This action cannot be undone."
        confirmText={isDeleting ? 'Deleting…' : 'Yes, Delete'}
        danger
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingId(null)}
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {records.length === 0 ? (
          <p style={{ color: 'var(--slate)' }}>No medical records recorded yet.</p>
        ) : (
          records.map(r => (
            <div key={r.id} style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '12px', padding: '22px', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '10px' }}>
                <div>
                  <div style={{ fontFamily: "'Newsreader', serif", fontSize: '18px', fontWeight: 600, color: 'var(--navy)' }}>{r.diagnosis}</div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', color: 'var(--slate-light)', marginTop: '2px' }}>{formatDate(r.createdAt)}</div>
                </div>

                {canEditOrDelete && (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link
                      href={`/staff/patients/${patientId}/edit-record/${r.id}`}
                      className="btn btn-ghost"
                      style={{ padding: '5px 12px', fontSize: '12px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeletingId(r.id)}
                      className="btn"
                      style={{ background: 'transparent', border: '1px solid #FECACA', borderRadius: '6px', padding: '5px 12px', fontSize: '12px', color: '#EF4444', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                      Delete
                    </button>
                  </div>
                )}
              </div>

              {r.prescription && (
                <div style={{ fontSize: '13.5px', color: 'var(--slate)', marginBottom: '8px', background: 'var(--paper)', padding: '8px 12px', borderRadius: '6px', borderLeft: '3px solid var(--blue)' }}>
                  <strong>Rx:</strong> {r.prescription}
                </div>
              )}

              {r.notes && (
                <div style={{ fontSize: '13px', color: 'var(--slate-light)', marginBottom: r.fileUrl ? '12px' : '0' }}>
                  {r.notes}
                </div>
              )}

              {/* Attached File View/Download */}
              {r.fileUrl && (
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '20px', height: '20px', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                    </div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--navy)' }}>{r.fileName || 'Attached Document'}</div>
                      {r.fileSize && <div style={{ fontSize: '11px', color: 'var(--slate-light)' }}>{formatBytes(r.fileSize)}</div>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={r.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost"
                      style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '6px', textDecoration: 'none' }}
                    >
                      View
                    </a>
                    <a
                      href={r.fileUrl}
                      download={r.fileName || 'medical-record'}
                      className="btn btn-primary"
                      style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '6px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      Download
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    </a>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
