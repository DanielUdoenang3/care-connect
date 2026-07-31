import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

// GET /api/patients?search=
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF') {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';

  try {
    const patients = await prisma.patient.findMany({
      where: search ? {
        OR: [
          { firstName: { contains: search, mode: 'insensitive' } },
          { lastName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
        ],
      } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true, firstName: true, lastName: true, email: true,
        phone: true, dateOfBirth: true, createdAt: true,
        _count: { select: { appointments: true } },
      },
    });

    return NextResponse.json(patients);
  } catch (error) {
    console.error('[GET /api/patients]', error);
    return NextResponse.json({ error: 'Failed to search patients.' }, { status: 500 });
  }
}
