'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import ConfirmModal from '@/components/ConfirmModal';

interface Appointment {
  id: string; date: string; timeSlot: string; status: string;
  doctorName: string; doctorSpecialty: string; notes?: string;
}

const statusColor: Record<string, string> = {
  PENDING: '#F59E0B', CONFIRMED: '#3B82F6', CANCELLED: '#EF4444', COMPLETED: '#10B981',
};

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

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
    const res = await fetch('/api/appointments');
    if (res.ok) setAppointments(await res.json());
    setLoading(false);
  }, []);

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

  function handleCancelClick(id: string) {
    triggerConfirm(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment?',
      'Yes, Cancel',
      async () => {
        setActionId(id);
        const res = await fetch(`/api/appointments/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'CANCELLED' }),
        });
        if (res.ok) await load();
        setActionId(null);
      },
      true
    );
  }

  function handleDeleteClick(id: string) {
    triggerConfirm(
      'Delete Appointment',
      'Are you sure you want to permanently delete this appointment from your record? This action is irreversible.',
      'Yes, Delete',
      async () => {
        setActionId(id);
        const res = await fetch(`/api/appointments/${id}`, {
          method: 'DELETE',
        });
        if (res.ok) await load();
        setActionId(null);
      },
      true
    );
  }

  function formatDate(d: string) {
    const datePart = d.split('T')[0];
    const [year, month, day] = datePart.split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return utcDate.toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  const todayObj = new Date();
  const yyyy = todayObj.getFullYear();
  const mm = String(todayObj.getMonth() + 1).padStart(2, '0');
  const dd = String(todayObj.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const upcoming = appointments.filter(a => {
    const isStatusOk = ['PENDING', 'CONFIRMED'].includes(a.status);
    const apptDateStr = a.date.split('T')[0];
    return isStatusOk && apptDateStr >= todayStr;
  });
  const past = appointments.filter(a => !upcoming.includes(a));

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
          <div className="eyebrow" style={{ marginBottom: '8px' }}>Patient Portal</div>
          <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)' }}>My Appointments</h1>
        </div>
        <Link href="/patient/appointments/book" className="btn btn-primary">Book new appointment →</Link>
      </div>

      {loading ? <p style={{ color: 'var(--slate)' }}>Loading…</p> : (
        <>
          <h2 style={{ fontFamily: "'Newsreader', serif", fontSize: '20px', color: 'var(--navy)', marginBottom: '14px' }}>Upcoming ({upcoming.length})</h2>
          {upcoming.length === 0
            ? <div style={{ background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '32px', textAlign: 'center', color: 'var(--slate)', marginBottom: '36px' }}>No upcoming appointments. <Link href="/patient/appointments/book" style={{ color: 'var(--blue)' }}>Book one now →</Link></div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '36px' }}>
              {upcoming.map(a => (
                <div key={a.id} className="glass" style={{ border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', boxShadow: 'var(--glass-shadow)' }}>
                  <div style={{ background: 'rgba(79,168,222,0.12)', borderRadius: '8px', padding: '8px 12px', textAlign: 'center' }}>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', color: 'var(--sky)', fontWeight: 600 }}>{a.timeSlot}</div>
                  </div>
                  <div style={{ flex: 1, minWidth: '150px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '15px' }}>{a.doctorName}</div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{a.doctorSpecialty} · {formatDate(a.date)}</div>
                  </div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', padding: '5px 12px', borderRadius: '20px', color: statusColor[a.status], border: `1px solid ${statusColor[a.status]}40`, background: `${statusColor[a.status]}10`, fontWeight: 600 }}>{a.status}</div>
                  
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <Link href={`/patient/appointments/book?id=${a.id}`} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '6px' }}>
                      Reschedule
                    </Link>
                    <button onClick={() => handleCancelClick(a.id)} disabled={actionId === a.id}
                      className="btn"
                      style={{ background: 'transparent', border: '1px solid #FECACA', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', color: '#EF4444', cursor: 'pointer', fontFamily: 'inherit' }}>
                      {actionId === a.id ? '…' : 'Cancel'}
                    </button>
                    <button onClick={() => handleDeleteClick(a.id)} disabled={actionId === a.id}
                      className="btn"
                      style={{ background: 'transparent', border: '1px solid var(--line)', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit' }}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          }

          {past.length > 0 && (
            <>
              <h2 style={{ fontFamily: "'Newsreader', serif", fontSize: '20px', color: 'var(--navy)', marginBottom: '14px' }}>Past & History ({past.length})</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {past.map(a => (
                  <div key={a.id} className="glass" style={{ border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '16px 22px', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                    <div style={{ background: 'var(--paper-deep)', borderRadius: '8px', padding: '6px 10px', textAlign: 'center' }}>
                      <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--text-muted)' }}>{a.timeSlot}</div>
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                      <div style={{ fontWeight: 500, color: 'var(--text-secondary)', fontSize: '14.5px' }}>{a.doctorName}</div>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{a.doctorSpecialty} · {formatDate(a.date)}</div>
                    </div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', padding: '4px 10px', borderRadius: '20px', color: statusColor[a.status], border: `1px solid ${statusColor[a.status]}40`, background: `${statusColor[a.status]}10`, fontWeight: 600 }}>{a.status}</div>
                    
                    <button onClick={() => handleDeleteClick(a.id)} disabled={actionId === a.id}
                      className="btn"
                      style={{ background: 'transparent', border: '1px solid var(--line)', borderRadius: '6px', padding: '6px 12px', fontSize: '12px', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit' }}>
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
