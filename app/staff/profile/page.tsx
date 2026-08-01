import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import ProfileSettingsForm from '@/components/ProfileSettingsForm';

export const metadata = { title: 'Profile & Settings — CareConnect' };

export default async function StaffProfilePage() {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') redirect('/staff-login');

  const staff = await prisma.staffUser.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, firstName: true, lastName: true, role: true },
  });

  if (!staff) redirect('/staff-login');

  const initialUser = {
    email: staff.email,
    firstName: staff.firstName,
    lastName: staff.lastName,
    displayName: `${staff.firstName} ${staff.lastName}`,
    username: staff.email.split('@')[0],
    role: staff.role,
    accountType: 'STAFF' as const,
  };

  return <ProfileSettingsForm initialUser={initialUser} />;
}
