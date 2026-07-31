import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// GET /api/staff/schedule?date=YYYY-MM-DD
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const dateStr = searchParams.get('date') || new Date().toISOString().split('T')[0];

  try {
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);

    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);

    const whereClause: any = {
      date: { gte: date, lt: nextDay },
    };

    // Doctors only see their own schedule
    if (session.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { staffUserId: session.userId } });
      if (doctor) whereClause.doctorId = doctor.id;
    }

    const appointments = await prisma.appointment.findMany({
      where: whereClause,
      include: {
        patient: { select: { firstName: true, lastName: true, phone: true } },
        doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } },
      },
      orderBy: { timeSlot: 'asc' },
    });

    return NextResponse.json(appointments.map(a => ({
      id: a.id,
      timeSlot: a.timeSlot,
      status: a.status,
      notes: a.notes,
      patientName: `${a.patient.firstName} ${a.patient.lastName}`,
      patientPhone: a.patient.phone,
      doctorName: `Dr. ${a.doctor.staffUser.firstName} ${a.doctor.staffUser.lastName}`,
      doctorSpecialty: a.doctor.specialty,
    })));
  } catch (error) {
    console.error('[GET /api/staff/schedule]', error);
    return NextResponse.json({ error: 'Failed to load schedule.' }, { status: 500 });
  }
}
