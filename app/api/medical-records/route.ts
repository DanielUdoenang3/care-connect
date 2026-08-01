import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';

// POST /api/medical-records — doctor creates a record
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF' || session.role !== 'DOCTOR') {
    return NextResponse.json({ error: 'Only doctors can create medical records.' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { patientId, appointmentId, diagnosis, prescription, notes, fileUrl, fileName, fileSize } = body;

    if (!patientId || !diagnosis) {
      return NextResponse.json({ error: 'Patient and diagnosis are required.' }, { status: 400 });
    }

    const record = await prisma.medicalRecord.create({
      data: {
        patientId,
        appointmentId: appointmentId || null,
        diagnosis,
        prescription: prescription || null,
        notes: notes || null,
        fileUrl: fileUrl || null,
        fileName: fileName || null,
        fileSize: fileSize || null,
      },
    });

    // Mark appointment as completed if linked
    if (appointmentId) {
      await prisma.appointment.update({ where: { id: appointmentId }, data: { status: 'COMPLETED' } });
    }

    logAction({ actorId: session.userId, actorType: 'STAFF', action: 'MEDICAL_RECORD_CREATED', details: `Patient ${patientId}` });

    return NextResponse.json({ success: true, record }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/medical-records]', error);
    return NextResponse.json({ error: 'Failed to create record.' }, { status: 500 });
  }
}
