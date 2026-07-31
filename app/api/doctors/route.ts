import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        staffUser: { select: { firstName: true, lastName: true } },
      },
      orderBy: { staffUser: { firstName: 'asc' } },
    });

    const result = doctors.map(d => ({
      id: d.id,
      name: `Dr. ${d.staffUser.firstName} ${d.staffUser.lastName}`,
      specialty: d.specialty,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('[GET /api/doctors]', error);
    return NextResponse.json({ error: 'Failed to load doctors.' }, { status: 500 });
  }
}
