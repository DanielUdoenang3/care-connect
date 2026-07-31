import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import PatientSidebar from '@/components/PatientSidebar';

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.accountType !== 'PATIENT') redirect('/login');

  // Fetch patient details for sidebar profile card
  const patient = await prisma.patient.findUnique({
    where: { id: session.userId },
    select: { firstName: true, lastName: true, email: true },
  });

  const patientName = patient ? `${patient.firstName} ${patient.lastName}` : 'Patient';
  const patientEmail = patient ? patient.email : '';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)' }}>
      <PatientSidebar patientName={patientName} patientEmail={patientEmail} />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
