import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';

// GET /api/patients/me/records
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.accountType !== 'PATIENT') {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const records = await prisma.medicalRecord.findMany({
      where: { patientId: session.userId },
      include: {
        appointment: {
          include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    await logAction({ actorId: session.userId, actorType: 'PATIENT', action: 'MEDICAL_RECORDS_VIEWED' });

    return NextResponse.json(records.map(r => ({
      id: r.id,
      diagnosis: r.diagnosis,
      prescription: r.prescription,
      notes: r.notes,
      createdAt: r.createdAt,
      doctorName: r.appointment ? `Dr. ${r.appointment.doctor.staffUser.firstName} ${r.appointment.doctor.staffUser.lastName}` : 'N/A',
      appointmentDate: r.appointment?.date ?? null,
    })));
  } catch (error) {
    console.error('[GET /api/patients/me/records]', error);
    return NextResponse.json({ error: 'Failed to load records.' }, { status: 500 });
  }
}
