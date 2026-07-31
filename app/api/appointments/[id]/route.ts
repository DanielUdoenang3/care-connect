import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';

// GET /api/appointments/[id] — get details of a specific appointment
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: params.id },
      include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
    });

    if (!appointment) return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });

    // Check permission
    if (session.accountType === 'PATIENT' && appointment.patientId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    return NextResponse.json({
      id: appointment.id,
      doctorId: appointment.doctorId,
      date: appointment.date.toISOString().split('T')[0],
      timeSlot: appointment.timeSlot,
      status: appointment.status,
      notes: appointment.notes || '',
      doctorName: `Dr. ${appointment.doctor.staffUser.firstName} ${appointment.doctor.staffUser.lastName}`,
      doctorSpecialty: appointment.doctor.specialty,
    });
  } catch (error) {
    console.error('[GET /api/appointments/[id]]', error);
    return NextResponse.json({ error: 'Failed to fetch appointment.' }, { status: 500 });
  }
}

// PATCH /api/appointments/[id] — update status or details (reschedule)
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const body = await request.json();
    const { status, doctorId, date, timeSlot, notes } = body;

    const appointment = await prisma.appointment.findUnique({ where: { id: params.id } });
    if (!appointment) return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });

    // Patient checks
    if (session.accountType === 'PATIENT') {
      if (appointment.patientId !== session.userId) {
        return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
      }
      // If patient is only updating status, verify it's CANCELLED
      if (status && status !== 'CANCELLED') {
        return NextResponse.json({ error: 'Patients can only cancel or reschedule appointments.' }, { status: 403 });
      }
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    // Rescheduling fields
    if (doctorId || date || timeSlot) {
      const finalDoctorId = doctorId || appointment.doctorId;
      const finalTimeSlot = timeSlot || appointment.timeSlot;
      let finalDate = appointment.date;

      if (date) {
        finalDate = new Date(date);
        finalDate.setHours(0, 0, 0, 0);
      }

      // Check double-booking
      const existing = await prisma.appointment.findFirst({
        where: {
          doctorId: finalDoctorId,
          date: finalDate,
          timeSlot: finalTimeSlot,
          id: { not: params.id },
          status: { not: 'CANCELLED' },
        },
      });

      if (existing) {
        return NextResponse.json({ error: 'This time slot is already booked with this doctor.' }, { status: 409 });
      }

      updateData.doctorId = finalDoctorId;
      updateData.date = finalDate;
      updateData.timeSlot = finalTimeSlot;
    }

    const updated = await prisma.appointment.update({
      where: { id: params.id },
      data: updateData,
    });

    await logAction({
      actorId: session.userId,
      actorType: session.accountType,
      action: 'APPOINTMENT_UPDATED',
      details: `Appointment ${params.id} updated. Fields: ${Object.keys(updateData).join(', ')}`,
    });

    return NextResponse.json({ success: true, appointment: updated });
  } catch (error) {
    console.error('[PATCH /api/appointments/[id]]', error);
    return NextResponse.json({ error: 'Failed to update appointment.' }, { status: 500 });
  }
}

// DELETE /api/appointments/[id] — delete appointment
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    const appointment = await prisma.appointment.findUnique({ where: { id: params.id } });
    if (!appointment) return NextResponse.json({ error: 'Appointment not found.' }, { status: 404 });

    // Patient can only delete their own appointments
    if (session.accountType === 'PATIENT' && appointment.patientId !== session.userId) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    await prisma.appointment.delete({ where: { id: params.id } });

    await logAction({
      actorId: session.userId,
      actorType: session.accountType,
      action: 'APPOINTMENT_DELETED',
      details: `Appointment ${params.id} deleted.`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[DELETE /api/appointments/[id]]', error);
    return NextResponse.json({ error: 'Failed to delete appointment.' }, { status: 500 });
  }
}

