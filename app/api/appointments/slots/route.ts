import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

const ALL_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30',
];

// GET /api/appointments/slots?doctorId=&date=
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get('doctorId');
  const dateStr = searchParams.get('date');
  const excludeAppointmentId = searchParams.get('excludeAppointmentId');

  if (!doctorId || !dateStr) {
    return NextResponse.json({ error: 'doctorId and date are required.' }, { status: 400 });
  }

  try {
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);

    const taken = await prisma.appointment.findMany({
      where: {
        doctorId,
        date,
        status: { in: ['PENDING', 'CONFIRMED'] },
        ...(excludeAppointmentId ? { id: { not: excludeAppointmentId } } : {}),
      },
      select: { timeSlot: true },
    });

    const takenSlots = new Set(taken.map(a => a.timeSlot));

    const slots = ALL_SLOTS.map(slot => ({
      slot,
      available: !takenSlots.has(slot),
    }));

    return NextResponse.json(slots);
  } catch (error) {
    console.error('[GET /api/appointments/slots]', error);
    return NextResponse.json({ error: 'Failed to load slots.' }, { status: 500 });
  }
}
