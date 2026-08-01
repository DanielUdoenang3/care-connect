import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import ProfileSettingsForm from '@/components/ProfileSettingsForm';

export const metadata = { title: 'Profile & Settings — CareConnect' };

export default async function PatientProfilePage() {
  const session = await getSession();
  if (!session || session.accountType !== 'PATIENT') redirect('/login');

  const patient = await prisma.patient.findUnique({
    where: { id: session.userId },
    select: { id: true, email: true, firstName: true, lastName: true },
  });

  if (!patient) redirect('/login');

  const initialUser = {
    email: patient.email,
    firstName: patient.firstName,
    lastName: patient.lastName,
    displayName: `${patient.firstName} ${patient.lastName}`,
    username: patient.email.split('@')[0],
    accountType: 'PATIENT' as const,
  };

  return <ProfileSettingsForm initialUser={initialUser} />;
}
