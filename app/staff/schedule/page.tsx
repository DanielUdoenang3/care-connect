'use client';

import { useState, useEffect, useCallback } from 'react';
import ConfirmModal from '@/components/ConfirmModal';

interface Appointment {
  id: string; timeSlot: string; status: string;
  patientName: string; patientPhone?: string;
  doctorName: string; doctorSpecialty: string; notes?: string;
}

const statusColor: Record<string, string> = {
  PENDING: '#F59E0B', CONFIRMED: '#3B82F6', CANCELLED: '#EF4444', COMPLETED: '#10B981',
};

export default function SchedulePage() {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void;
    danger?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    onConfirm: () => {},
    danger: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/staff/schedule?date=${date}`);
    if (res.ok) setAppointments(await res.json());
    setLoading(false);
  }, [date]);

  useEffect(() => { load(); }, [load]);

  function triggerConfirm(title: string, message: string, confirmText: string, onConfirm: () => void, danger = false) {
    setConfirmConfig({
      isOpen: true,
      title,
      message,
      confirmText,
      onConfirm: () => {
        onConfirm();
        setConfirmConfig(prev => ({ ...prev, isOpen: false }));
      },
      danger,
    });
  }

  async function performStatusUpdate(id: string, status: string) {
    setUpdating(id);
    await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await load();
    setUpdating(null);
  }

  function handleStatusUpdateClick(id: string, status: string) {
    if (status === 'CANCELLED') {
      triggerConfirm(
        'Cancel Appointment',
        'Are you sure you want to cancel this appointment?',
        'Yes, Cancel',
        () => performStatusUpdate(id, status),
        true
      );
    } else {
      performStatusUpdate(id, status);
    }
  }

  function handleDeleteClick(id: string) {
    triggerConfirm(
      'Delete Appointment',
      'Are you sure you want to permanently delete this appointment? This action is irreversible.',
      'Yes, Delete',
      async () => {
        setUpdating(id);
        await fetch(`/api/appointments/${id}`, {
          method: 'DELETE',
        });
        await load();
        setUpdating(null);
      },
      true
    );
  }

  return (
    <div>
      {/* Custom Confirm Modal */}
      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        danger={confirmConfig.danger}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '36px' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>Staff console</div>
          <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)' }}>Clinic Schedule</h1>
        </div>
        <input type="date" value={date} onChange={e => setDate(e.target.value)}
          style={{ border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', fontFamily: 'inherit', color: 'var(--navy)', background: 'var(--white)', cursor: 'pointer' }} />
      </div>

      {loading ? <p style={{ color: 'var(--slate)' }}>Loading schedule…</p> : appointments.length === 0 ? (
        <div className="glass" style={{ border: '1px solid var(--glass-border)', borderRadius: '16px', padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No appointments scheduled for this date.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {appointments.map(a => (
            <div key={a.id} className="glass" style={{ border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', boxShadow: 'var(--glass-shadow)' }}>
              <div style={{ background: 'rgba(79,168,222,0.12)', borderRadius: '8px', padding: '8px 12px', textAlign: 'center', flexShrink: 0 }}>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', color: 'var(--sky)', fontWeight: 600, width: '50px' }}>{a.timeSlot}</div>
              </div>
              <div style={{ flex: 1, minWidth: '150px' }}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '15px' }}>{a.patientName}</div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>{a.doctorName} · {a.doctorSpecialty}</div>
                {a.patientPhone && <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>📞 {a.patientPhone}</div>}
              </div>
              <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', padding: '5px 12px', borderRadius: '20px', color: statusColor[a.status], border: `1px solid ${statusColor[a.status]}40`, background: `${statusColor[a.status]}10`, fontWeight: 600 }}>
                {a.status}
              </div>
              
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {a.status === 'PENDING' && (
                  <button onClick={() => handleStatusUpdateClick(a.id, 'CONFIRMED')} disabled={updating === a.id}
                    className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }}>
                    {updating === a.id ? '…' : 'Mark Arrived'}
                  </button>
                )}
                {a.status === 'CONFIRMED' && (
                  <button onClick={() => handleStatusUpdateClick(a.id, 'COMPLETED')} disabled={updating === a.id}
                    className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }}>
                    {updating === a.id ? '…' : 'Complete'}
                  </button>
                )}
                {['PENDING', 'CONFIRMED'].includes(a.status) && (
                  <button onClick={() => handleStatusUpdateClick(a.id, 'CANCELLED')} disabled={updating === a.id}
                    className="btn"
                    style={{ background: 'transparent', border: '1px solid #FECACA', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', color: '#EF4444', cursor: 'pointer', fontFamily: 'inherit' }}>
                    {updating === a.id ? '…' : 'Cancel'}
                  </button>
                )}
                <button onClick={() => handleDeleteClick(a.id)} disabled={updating === a.id}
                  className="btn"
                  style={{ background: 'transparent', border: '1px solid var(--line)', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit' }}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
