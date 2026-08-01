'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  status: string;
}

interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  appointments: Appointment[];
}

export default function EditMedicalRecordPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;
  const recordId = params.recordId as string;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [diagnosis, setDiagnosis] = useState('');
  const [prescription, setPrescription] = useState('');
  const [notes, setNotes] = useState('');
  const [appointmentId, setAppointmentId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [fileAttachment, setFileAttachment] = useState<{ fileUrl: string; fileName: string; fileSize: number } | null>(null);
  const [removeExistingFile, setRemoveExistingFile] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [patientRes, recordRes] = await Promise.all([
          fetch(`/api/patients/${patientId}`),
          fetch(`/api/medical-records/${recordId}`),
        ]);

        if (!patientRes.ok || !recordRes.ok) {
          throw new Error('Failed to load record details.');
        }

        const patientData = await patientRes.json();
        const recordData = await recordRes.json();

        setPatient(patientData);
        setDiagnosis(recordData.diagnosis || '');
        setPrescription(recordData.prescription || '');
        setNotes(recordData.notes || '');
        setAppointmentId(recordData.appointmentId || '');

        if (recordData.fileUrl) {
          setFileAttachment({
            fileUrl: recordData.fileUrl,
            fileName: recordData.fileName || 'Attached Document',
            fileSize: recordData.fileSize || 0,
          });
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load medical record details.');
      } finally {
        setLoading(false);
      }
    }

    if (patientId && recordId) {
      fetchData();
    }
  }, [patientId, recordId]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be 10MB or less.');
      return;
    }

    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'File upload failed.');

      setFileAttachment({
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
      });
      setRemoveExistingFile(false);
    } catch (err: any) {
      setError(err.message || 'Failed to upload attachment.');
    } finally {
      setUploading(false);
    }
  }

  function formatBytes(bytes: number) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!diagnosis.trim()) {
      setError('Diagnosis is required.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`/api/medical-records/${recordId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          diagnosis: diagnosis.trim(),
          prescription: prescription.trim() || undefined,
          notes: notes.trim() || undefined,
          appointmentId: appointmentId || undefined,
          removeFile: removeExistingFile,
          fileUrl: fileAttachment?.fileUrl,
          fileName: fileAttachment?.fileName,
          fileSize: fileAttachment?.fileSize,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update medical record.');
      }

      router.push(`/staff/patients/${patientId}`);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div style={{ color: 'var(--slate)', padding: '40px 0' }}>Loading medical record details…</div>;
  }

  if (!patient) {
    return <div style={{ color: '#EF4444', padding: '40px 0' }}>Patient record not found.</div>;
  }

  return (
    <div style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '16px' }}>
        <Link href={`/staff/patients/${patientId}`} style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--slate)', textDecoration: 'none' }}>
          ← Back to {patient.firstName}&apos;s profile
        </Link>
      </div>

      <div className="eyebrow" style={{ marginBottom: '8px' }}>Clinical Documentation</div>
      <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)', marginBottom: '8px' }}>
        Edit Medical Record
      </h1>
      <p style={{ color: 'var(--slate)', fontSize: '14px', marginBottom: '28px' }}>
        Update clinical notes, diagnosis, prescriptions, or attachments for <strong>{patient.firstName} {patient.lastName}</strong>.
      </p>

      {error && (
        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', borderRadius: '10px', padding: '12px 16px', fontSize: '14px', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass" style={{ border: '1px solid var(--glass-border)', borderRadius: '16px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: 'var(--glass-shadow)' }}>
        
        {/* Linked Appointment selection */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
            Link to Appointment (Optional)
          </label>
          <select
            value={appointmentId}
            onChange={e => setAppointmentId(e.target.value)}
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid var(--line)', background: 'var(--white)', fontSize: '14px', color: 'var(--navy)', cursor: 'pointer' }}
          >
            <option value="">-- No specific appointment link --</option>
            {patient.appointments && patient.appointments.map(a => (
              <option key={a.id} value={a.id}>
                {new Date(a.date).toLocaleDateString('en-GB')} at {a.timeSlot} ({a.status})
              </option>
            ))}
          </select>
        </div>

        {/* Diagnosis */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
            Diagnosis <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Acute Bronchitis, Essential Hypertension"
            value={diagnosis}
            onChange={e => setDiagnosis(e.target.value)}
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid var(--line)', background: 'var(--white)', fontSize: '14px', color: 'var(--navy)' }}
          />
        </div>

        {/* Prescription */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
            Prescription / Medication (Rx)
          </label>
          <input
            type="text"
            placeholder="e.g. Amoxicillin 500mg - 1 tab TID x 7 days"
            value={prescription}
            onChange={e => setPrescription(e.target.value)}
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid var(--line)', background: 'var(--white)', fontSize: '14px', color: 'var(--navy)' }}
          />
        </div>

        {/* Clinical Notes */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
            Clinical Notes / Visit Details
          </label>
          <textarea
            rows={4}
            placeholder="Patient reported mild fever and persistent cough for 3 days."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            style={{ width: '100%', padding: '11px 14px', borderRadius: '8px', border: '1px solid var(--line)', background: 'var(--white)', fontSize: '14px', color: 'var(--navy)', fontFamily: 'inherit', resize: 'vertical' }}
          />
        </div>

        {/* File Attachment Upload */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
            Attached File / Document
          </label>
          
          {fileAttachment && !removeExistingFile ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--paper-deep)', border: '1px solid var(--line)', borderRadius: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                <div style={{ width: '24px', height: '24px', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--navy)', wordBreak: 'break-all' }}>{fileAttachment.fileName}</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--slate)' }}>{formatBytes(fileAttachment.fileSize)}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFileAttachment(null);
                  setRemoveExistingFile(true);
                }}
                style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '13px', fontWeight: 600, padding: '4px 8px' }}
              >
                Remove File
              </button>
            </div>
          ) : (
            <div style={{ border: '2px dashed var(--line)', borderRadius: '10px', padding: '20px', textAlign: 'center', background: 'var(--white)' }}>
              <input
                type="file"
                id="file-upload-edit"
                onChange={handleFileUpload}
                disabled={uploading}
                style={{ display: 'none' }}
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.txt"
              />
              <label htmlFor="file-upload-edit" style={{ cursor: uploading ? 'wait' : 'pointer', display: 'block' }}>
                <div style={{ color: 'var(--blue)', display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                  {uploading ? (
                    <svg style={{ width: '24px', height: '24px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25"></circle>
                      <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
                  )}
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--blue)' }}>
                  {uploading ? 'Uploading attachment…' : 'Click to select a new file to attach'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--slate)', marginTop: '4px' }}>
                  Supports PDF, PNG, JPG, DOC, DOCX up to 10MB
                </div>
              </label>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
          <Link href={`/staff/patients/${patientId}`} className="btn" style={{ background: 'transparent', border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 18px', fontSize: '14px', color: 'var(--navy)', textDecoration: 'none' }}>
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="btn btn-primary"
            style={{ padding: '10px 24px', fontSize: '14px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {submitting && (
              <svg style={{ width: '16px', height: '16px', animation: 'spin 1s linear infinite' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25"></circle>
                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {submitting ? 'Updating record…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
