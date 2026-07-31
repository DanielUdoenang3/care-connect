import React from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import StaffSidebar from '@/components/StaffSidebar';

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') redirect('/staff-login');

  // Fetch staff user details for the sidebar
  const staff = await prisma.staffUser.findUnique({
    where: { id: session.userId },
    select: { firstName: true, lastName: true, email: true },
  });

  const staffName = staff ? `${staff.firstName} ${staff.lastName}` : 'Staff Member';
  const staffEmail = staff ? staff.email : '';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)' }}>
      <StaffSidebar role={session.role || 'STAFF'} staffName={staffName} staffEmail={staffEmail} />
      <main className="staff-main-content">
        {children}
      </main>
    </div>
  );
}
