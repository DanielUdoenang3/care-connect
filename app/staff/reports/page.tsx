'use client';

import { useState, useEffect } from 'react';

interface DoctorRow { name: string; total: number; completed: number; cancelled: number; }
interface ReportData {
  total: number; completed: number; cancelled: number; pending: number; confirmed: number;
  noShowRate: string; utilizationRate: string; byDoctor: DoctorRow[];
}

export default function ReportsPage() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const today = new Date().toISOString().split('T')[0];

  const [from, setFrom] = useState(thirtyDaysAgo);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadReport() {
    setLoading(true);
    const res = await fetch(`/api/reports/utilization?from=${from}&to=${to}`);
    if (res.ok) setData(await res.json());
    setLoading(false);
  }

  useEffect(() => { loadReport(); }, []);

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: '8px' }}>Clinic manager</div>
      <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)', marginBottom: '6px' }}>Utilization Reports</h1>
      <p style={{ color: 'var(--slate)', marginBottom: '32px' }}>Attendance and utilization data for any date range.</p>

      {/* Date range */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '36px' }}>
        <div className="field">
          <label htmlFor="from">From</label>
          <input id="from" type="date" value={from} onChange={e => setFrom(e.target.value)}
            style={{ border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', fontFamily: 'inherit', color: 'var(--navy)', background: 'var(--white)' }} />
        </div>
        <div className="field">
          <label htmlFor="to">To</label>
          <input id="to" type="date" value={to} onChange={e => setTo(e.target.value)}
            style={{ border: '1px solid var(--line)', borderRadius: '8px', padding: '10px 14px', fontSize: '14px', fontFamily: 'inherit', color: 'var(--navy)', background: 'var(--white)' }} />
        </div>
        <button onClick={loadReport} disabled={loading} className="btn btn-primary" style={{ padding: '10px 22px' }}>
          {loading ? 'Generating…' : 'Generate report →'}
        </button>
      </div>

      {data && (
        <>
          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '36px' }}>
            {[
              { label: 'Total appointments', value: data.total, color: 'var(--navy)' },
              { label: 'Completed', value: data.completed, color: '#10B981' },
              { label: 'Cancelled / no-show', value: data.cancelled, color: '#EF4444' },
              { label: 'No-show rate', value: `${data.noShowRate}%`, color: '#F59E0B' },
              { label: 'Utilization rate', value: `${data.utilizationRate}%`, color: 'var(--blue)' },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '12px', padding: '22px 18px', boxShadow: 'var(--shadow)', textAlign: 'center' }}>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '26px', fontWeight: 500, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '12px', color: 'var(--slate)', marginTop: '6px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Per-doctor breakdown */}
          <h2 style={{ fontFamily: "'Newsreader', serif", fontSize: '22px', color: 'var(--navy)', marginBottom: '16px' }}>By Doctor</h2>
          <div style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '14px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: '768px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '16px', padding: '12px 22px', background: 'var(--paper-deep)', borderBottom: '1px solid var(--line)', fontFamily: "'IBM Plex Mono', monospace", fontSize: '10.5px', color: 'var(--slate-light)', textTransform: 'uppercase' }}>
                  <div>Doctor</div><div>Total</div><div>Completed</div><div>Cancelled</div><div>Utilization</div>
                </div>
                {data.byDoctor.length === 0 ? (
                  <div style={{ padding: '32px', textAlign: 'center', color: 'var(--slate)' }}>No data for this period.</div>
                ) : data.byDoctor.map((d, i) => (
                  <div key={d.name} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr', gap: '16px', padding: '16px 22px', borderBottom: i < data.byDoctor.length - 1 ? '1px solid var(--line)' : 'none', alignItems: 'center' }}>
                    <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '14.5px' }}>{d.name}</div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '14px', color: 'var(--slate)' }}>{d.total}</div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '14px', color: '#10B981' }}>{d.completed}</div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '14px', color: '#EF4444' }}>{d.cancelled}</div>
                    <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '14px', color: 'var(--blue)' }}>
                      {d.total > 0 ? `${((d.completed / d.total) * 100).toFixed(0)}%` : '—'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
