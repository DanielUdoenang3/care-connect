import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';

// All available time slots per day
const ALL_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30',
];

// GET /api/appointments?mine=true — patient's own appointments
// GET /api/appointments/slots?doctorId=&date= — available slots
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  try {
    if (session.accountType === 'PATIENT') {
      const appointments = await prisma.appointment.findMany({
        where: { patientId: session.userId },
        include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
        orderBy: { date: 'asc' },
      });

      return NextResponse.json(appointments.map(a => ({
        id: a.id,
        date: a.date,
        timeSlot: a.timeSlot,
        status: a.status,
        notes: a.notes,
        doctorName: `Dr. ${a.doctor.staffUser.firstName} ${a.doctor.staffUser.lastName}`,
        doctorSpecialty: a.doctor.specialty,
      })));
    }

    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  } catch (error) {
    console.error('[GET /api/appointments]', error);
    return NextResponse.json({ error: 'Failed to load appointments.' }, { status: 500 });
  }
}

// POST /api/appointments — book a new appointment
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session || session.accountType !== 'PATIENT') {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { doctorId, date, timeSlot } = body;

    if (!doctorId || !date || !timeSlot) {
      return NextResponse.json({ error: 'Doctor, date, and time slot are required.' }, { status: 400 });
    }

    if (!ALL_SLOTS.includes(timeSlot)) {
      return NextResponse.json({ error: 'Invalid time slot.' }, { status: 400 });
    }

    const appointmentDate = new Date(date);
    appointmentDate.setHours(0, 0, 0, 0);

    if (appointmentDate < new Date(new Date().setHours(0, 0, 0, 0))) {
      return NextResponse.json({ error: 'Cannot book appointments in the past.' }, { status: 400 });
    }

    // Check for existing booking (double-booking prevention)
    const existing = await prisma.appointment.findUnique({
      where: { doctorId_date_timeSlot: { doctorId, date: appointmentDate, timeSlot } },
    });

    if (existing && existing.status !== 'CANCELLED') {
      return NextResponse.json({ error: 'This slot is no longer available. Please choose another time.' }, { status: 409 });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: session.userId,
        doctorId,
        date: appointmentDate,
        timeSlot,
        status: 'PENDING',
      },
    });

    await logAction({ actorId: session.userId, actorType: 'PATIENT', action: 'APPOINTMENT_BOOKED', details: `${date} ${timeSlot} with doctor ${doctorId}` });

    return NextResponse.json({ success: true, appointment }, { status: 201 });
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'This slot is no longer available.' }, { status: 409 });
    }
    console.error('[POST /api/appointments]', error);
    return NextResponse.json({ error: 'Failed to book appointment.' }, { status: 500 });
  }
}
