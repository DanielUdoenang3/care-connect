'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Patient {
  id: string; firstName: string; lastName: string; email: string;
  phone?: string; createdAt: string; _count: { appointments: number };
}

export default function PatientRegistryPage() {
  const [search, setSearch] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/patients?search=${encodeURIComponent(search)}`);
    if (res.ok) setPatients(await res.json());
    setLoading(false);
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '36px' }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>Staff console</div>
          <h1 style={{ fontFamily: "'Newsreader', serif", fontSize: '32px', fontWeight: 600, color: 'var(--navy)' }}>Patient Registry</h1>
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: '24px' }}>
        <input
          type="text"
          placeholder="Search by name, email, or phone…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', maxWidth: '520px', border: '1px solid var(--line)', borderRadius: '8px', padding: '12px 16px', fontSize: '15px', color: 'var(--navy)', background: 'var(--white)', fontFamily: 'inherit', boxShadow: 'var(--shadow)' }}
        />
      </div>

      {loading ? <p style={{ color: 'var(--slate)' }}>Searching…</p> : patients.length === 0 ? (
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '16px', padding: '60px', textAlign: 'center', color: 'var(--slate)' }}>
          No patients found.
        </div>
      ) : (
        <div style={{ background: 'var(--white)', border: '1px solid var(--line)', borderRadius: '14px', overflow: 'hidden', boxShadow: 'var(--shadow)' }}>
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: '768px' }}>
              {/* Header row */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr auto', gap: '16px', padding: '12px 22px', background: 'var(--paper-deep)', borderBottom: '1px solid var(--line)', fontFamily: "'IBM Plex Mono', monospace", fontSize: '10.5px', color: 'var(--slate-light)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <div>Patient</div><div>Email</div><div>Phone</div><div>Appts</div><div></div>
              </div>
              {patients.map((p, i) => (
                <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr auto', gap: '16px', padding: '16px 22px', borderBottom: i < patients.length - 1 ? '1px solid var(--line)' : 'none', alignItems: 'center' }}>
                  <div style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '14.5px' }}>{p.firstName} {p.lastName}</div>
                  <div style={{ color: 'var(--slate)', fontSize: '13.5px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.email}</div>
                  <div style={{ color: 'var(--slate)', fontSize: '13px' }}>{p.phone || '—'}</div>
                  <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '13px', color: 'var(--blue)' }}>{p._count.appointments}</div>
                  <div style={{ paddingRight: '12px' }}>
                    <Link href={`/staff/patients/${p.id}`} style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '11px', padding: '5px 12px', borderRadius: '6px', background: 'var(--paper-deep)', color: 'var(--navy)', border: '1px solid var(--line)', textDecoration: 'none', whiteSpace: 'nowrap' }}>
                      View →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
