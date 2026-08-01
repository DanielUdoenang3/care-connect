import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';
import { promises as fs } from 'fs';
import path from 'path';

// GET /api/medical-records/[id] — Fetch single medical record
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const record = await prisma.medicalRecord.findUnique({
      where: { id: params.id },
      include: {
        patient: { select: { id: true, firstName: true, lastName: true, email: true } },
        appointment: { select: { id: true, date: true, timeSlot: true, doctorId: true } },
      },
    });

    if (!record) {
      return NextResponse.json({ error: 'Medical record not found.' }, { status: 404 });
    }

    // Check authorization: must be staff or the patient themselves
    if (session.accountType === 'PATIENT' && record.patientId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(record);
  } catch (error) {
    console.error('[GET /api/medical-records/[id]]', error);
    return NextResponse.json({ error: 'Failed to fetch medical record.' }, { status: 500 });
  }
}

// PATCH /api/medical-records/[id] — Update medical record (Doctors only)
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF' || (session.role !== 'DOCTOR' && session.role !== 'ADMIN')) {
    return NextResponse.json({ error: 'Only doctors can update medical records.' }, { status: 403 });
  }

  try {
    const existing = await prisma.medicalRecord.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Medical record not found.' }, { status: 404 });
    }

    const body = await request.json();
    const { diagnosis, prescription, notes, appointmentId, fileUrl, fileName, fileSize, removeFile } = body;

    let finalFileUrl = existing.fileUrl;
    let finalFileName = existing.fileName;
    let finalFileSize = existing.fileSize;

    // Handle removing existing file
    if (removeFile && existing.fileUrl) {
      try {
        const filePath = path.join(process.cwd(), 'public', existing.fileUrl);
        await fs.unlink(filePath);
      } catch (err) {
        console.warn('Failed to delete old file from disk:', err);
      }
      finalFileUrl = null;
      finalFileName = null;
      finalFileSize = null;
    } else if (fileUrl !== undefined) {
      // If a new file was uploaded, delete previous file if different
      if (existing.fileUrl && existing.fileUrl !== fileUrl) {
        try {
          const oldPath = path.join(process.cwd(), 'public', existing.fileUrl);
          await fs.unlink(oldPath);
        } catch (err) {
          console.warn('Failed to delete old file from disk:', err);
        }
      }
      finalFileUrl = fileUrl || null;
      finalFileName = fileName || null;
      finalFileSize = fileSize || null;
    }

    const updated = await prisma.medicalRecord.update({
      where: { id: params.id },
      data: {
        diagnosis: diagnosis !== undefined ? diagnosis : existing.diagnosis,
        prescription: prescription !== undefined ? prescription : existing.prescription,
        notes: notes !== undefined ? notes : existing.notes,
        appointmentId: appointmentId !== undefined ? (appointmentId || null) : existing.appointmentId,
        fileUrl: finalFileUrl,
        fileName: finalFileName,
        fileSize: finalFileSize,
      },
    });

    logAction({
      actorId: session.userId,
      actorType: 'STAFF',
      action: 'MEDICAL_RECORD_UPDATED',
      details: `Record ${params.id} for Patient ${existing.patientId}`,
    });

    return NextResponse.json({ success: true, record: updated });
  } catch (error) {
    console.error('[PATCH /api/medical-records/[id]]', error);
    return NextResponse.json({ error: 'Failed to update record.' }, { status: 500 });
  }
}

// DELETE /api/medical-records/[id] — Delete medical record (Doctors & Admins)
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF' || (session.role !== 'DOCTOR' && session.role !== 'ADMIN')) {
    return NextResponse.json({ error: 'Only doctors can delete medical records.' }, { status: 403 });
  }

  try {
    const existing = await prisma.medicalRecord.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: 'Medical record not found.' }, { status: 404 });
    }

    // Delete attached file if present
    if (existing.fileUrl) {
      try {
        const filePath = path.join(process.cwd(), 'public', existing.fileUrl);
        await fs.unlink(filePath);
      } catch (err) {
        console.warn('Failed to delete file from disk:', err);
      }
    }

    await prisma.medicalRecord.delete({ where: { id: params.id } });

    logAction({
      actorId: session.userId,
      actorType: 'STAFF',
      action: 'MEDICAL_RECORD_DELETED',
      details: `Record ${params.id} for Patient ${existing.patientId}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/medical-records/[id]]', error);
    return NextResponse.json({ error: 'Failed to delete record.' }, { status: 500 });
  }
}
