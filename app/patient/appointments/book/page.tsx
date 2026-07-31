'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

interface Doctor { id: string; name: string; specialty: string; }
interface Slot { slot: string; available: boolean; }

function BookAppointmentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const appointmentId = searchParams.get('id');

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loadingAppointment, setLoadingAppointment] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  // Fetch doctors
  useEffect(() => {
    fetch('/api/doctors')
      .then(r => r.json())
      .then(setDoctors)
      .catch(() => {});
  }, []);

  // Fetch appointment if in edit/reschedule mode
  useEffect(() => {
    if (!appointmentId) return;
    setLoadingAppointment(true);
    fetch(`/api/appointments/${appointmentId}`)
      .then(r => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(data => {
        setDoctorId(data.doctorId);
        setDate(data.date);
        setSelectedSlot(data.timeSlot);
      })
      .catch(() => {
        setError('Failed to load appointment details.');
      })
      .finally(() => {
        setLoadingAppointment(false);
      });
  }, [appointmentId]);

  // Fetch available slots
  useEffect(() => {
    if (!doctorId || !date) { setSlots([]); return; }
    setLoadingSlots(true);
    // Don't clear selectedSlot if we are pre-populating on initial load
    const url = `/api/appointments/slots?doctorId=${doctorId}&date=${date}${appointmentId ? `&excludeAppointmentId=${appointmentId}` : ''}`;
    fetch(url)
      .then(r => r.json())
      .then(data => {
        setSlots(data);
      })
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [doctorId, date, appointmentId]);

  async function handleBook() {
    if (!doctorId || !date || !selectedSlot) { setError('Please select a doctor, date, and time slot.'); return; }
    setError(''); setSubmitting(true);
    try {
      const url = appointmentId ? `/api/appointments/${appointmentId}` : '/api/appointments';
      const method = appointmentId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctorId, date, timeSlot: selectedSlot }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Operation failed.'); return; }
      setSuccess(true);
      setTimeout(() => router.push('/patient/appointments'), 2000);
    } catch { setError('Something went wrong. Please try again.'); }
    finally { setSubmitting(false); }
  }

  if (loadingAppointment) {
    return <p style={{ color: 'var(--text-secondary)' }}>Loading appointment details…</p>;
  }

  if (success) return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', margin: '0 auto 20px' }}>✓</div>
      <h2 style={{ fontFamily: "'Newsreader', serif", fontSize: '26px', color: 'var(--navy)', marginBottom: '10px' }}>
        {appointmentId ? 'Appointment rescheduled!' : 'Appointment booked!'}
      </h2>
      <p style={{ color: 'var(--slate)' }}>Redirecting to your appointments…</p>
    </div>
  );

  return (
    <div style={{ maxWidth: '640px' }}>
      <div className="eyebrow" style={{ marginBottom: '8px' }}>Patient Portal</div>
      <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>
        {appointmentId ? 'Reschedule Appointment' : 'Book a slot'}
      </h1>
      <p style={{ color: 'var(--slate)', marginBottom: '36px' }}>
        {appointmentId ? 'Update your doctor, date or time slot below.' : 'Select a doctor and an available time slot.'}
      </p>

      {error && <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '8px', padding: '12px 14px', marginBottom: '20px', color: '#991B1B', fontSize: '13.5px' }}>{error}</div>}

      <div className="glass" style={{ border: '1px solid var(--line)', borderRadius: '16px', padding: '32px', boxShadow: 'var(--shadow)' }}>
        {/* Doctor */}
        <div className="field" style={{ marginBottom: '22px' }}>
          <label htmlFor="doctor" style={{ fontWeight: 600, display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-primary)' }}>Select doctor</label>
          <select id="doctor" value={doctorId} onChange={e => { setDoctorId(e.target.value); setSelectedSlot(''); }}
            style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '8px', padding: '11px 14px', fontSize: '14.5px', color: 'var(--navy)', background: 'var(--white)', fontFamily: 'inherit', cursor: 'pointer' }}>
            <option value="">— Choose a doctor —</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name} · {d.specialty}</option>)}
          </select>
        </div>

        {/* Date */}
        <div className="field" style={{ marginBottom: '28px' }}>
          <label htmlFor="date" style={{ fontWeight: 600, display: 'block', marginBottom: '8px', fontSize: '14px', color: 'var(--text-primary)' }}>Select date</label>
          <input id="date" type="date" value={date} min={today} onChange={e => { setDate(e.target.value); setSelectedSlot(''); }}
            style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '8px', padding: '11px 14px', fontSize: '14.5px', color: 'var(--navy)', background: 'var(--white)', fontFamily: 'inherit' }} />
        </div>

        {/* Slots */}
        {doctorId && date && (
          <div style={{ marginBottom: '28px' }}>
            <label style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '10.5px', color: 'var(--slate-light)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '12px' }}>
              {loadingSlots ? 'Loading available slots…' : 'Available time slots'}
            </label>
            {!loadingSlots && slots.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                {slots.map(({ slot, available }) => (
                  <button key={slot} type="button" onClick={() => available && setSelectedSlot(slot)} disabled={!available}
                    style={{
                      padding: '10px 4px', borderRadius: '8px', border: '1px solid',
                      fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', cursor: available ? 'pointer' : 'not-allowed',
                      background: selectedSlot === slot ? 'var(--blue)' : available ? 'var(--white)' : 'var(--paper)',
                      color: selectedSlot === slot ? 'white' : available ? 'var(--navy)' : 'var(--slate-light)',
                      borderColor: selectedSlot === slot ? 'var(--blue)' : 'var(--line)',
                      textDecoration: available ? 'none' : 'line-through',
                      transition: 'all 0.15s ease',
                    }}>
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button onClick={handleBook} disabled={submitting || !selectedSlot} className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', opacity: (!selectedSlot || submitting) ? 0.5 : 1, cursor: (!selectedSlot || submitting) ? 'not-allowed' : 'pointer' }}>
          {submitting ? 'Processing…' : appointmentId ? `Confirm Reschedule to ${selectedSlot || 'slot'} →` : `Confirm ${selectedSlot || 'slot'} →`}
        </button>
      </div>
    </div>
  );
}

export default function BookAppointmentPage() {
  return (
    <Suspense fallback={<p style={{ color: 'var(--text-secondary)' }}>Loading booking details…</p>}>
      <BookAppointmentForm />
    </Suspense>
  );
}
