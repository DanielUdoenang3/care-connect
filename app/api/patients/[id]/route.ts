import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';

// GET /api/patients/[id]
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id: params.id },
      include: {
        appointments: {
          include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
          orderBy: { date: 'desc' },
        },
        medicalRecords: {
          include: { appointment: { include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!patient) return NextResponse.json({ error: 'Patient not found.' }, { status: 404 });

    await logAction({ actorId: session.userId, actorType: 'STAFF', action: 'PATIENT_RECORD_ACCESSED', details: `Patient ${params.id}` });

    return NextResponse.json(patient);
  } catch (error) {
    console.error('[GET /api/patients/[id]]', error);
    return NextResponse.json({ error: 'Failed to load patient.' }, { status: 500 });
  }
}
