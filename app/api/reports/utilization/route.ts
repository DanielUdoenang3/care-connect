import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { logAction } from '@/lib/audit';

// GET /api/reports/utilization?from=YYYY-MM-DD&to=YYYY-MM-DD
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session || session.accountType !== 'STAFF' || session.role !== 'MANAGER') {
    return NextResponse.json({ error: 'Only clinic managers can access reports.' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const fromStr = searchParams.get('from');
  const toStr = searchParams.get('to');

  const from = fromStr ? new Date(fromStr) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = toStr ? new Date(toStr) : new Date();
  to.setHours(23, 59, 59, 999);

  try {
    const appointments = await prisma.appointment.findMany({
      where: { date: { gte: from, lte: to } },
      include: { doctor: { include: { staffUser: { select: { firstName: true, lastName: true } } } } },
    });

    const total = appointments.length;
    const completed = appointments.filter(a => a.status === 'COMPLETED').length;
    const cancelled = appointments.filter(a => a.status === 'CANCELLED').length;
    const pending = appointments.filter(a => a.status === 'PENDING').length;
    const confirmed = appointments.filter(a => a.status === 'CONFIRMED').length;

    // Per-doctor breakdown
    const doctorMap: Record<string, { name: string; total: number; completed: number; cancelled: number }> = {};
    for (const a of appointments) {
      const key = a.doctorId;
      if (!doctorMap[key]) {
        doctorMap[key] = {
          name: `Dr. ${a.doctor.staffUser.firstName} ${a.doctor.staffUser.lastName}`,
          total: 0, completed: 0, cancelled: 0,
        };
      }
      doctorMap[key].total++;
      if (a.status === 'COMPLETED') doctorMap[key].completed++;
      if (a.status === 'CANCELLED') doctorMap[key].cancelled++;
    }

    await logAction({ actorId: session.userId, actorType: 'STAFF', action: 'REPORT_VIEWED', details: `${fromStr} to ${toStr}` });

    return NextResponse.json({
      from, to, total, completed, cancelled, pending, confirmed,
      noShowRate: total > 0 ? ((cancelled / total) * 100).toFixed(1) : '0',
      utilizationRate: total > 0 ? ((completed / total) * 100).toFixed(1) : '0',
      byDoctor: Object.values(doctorMap),
    });
  } catch (error) {
    console.error('[GET /api/reports/utilization]', error);
    return NextResponse.json({ error: 'Failed to generate report.' }, { status: 500 });
  }
}
