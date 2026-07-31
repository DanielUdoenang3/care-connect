import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/auth';
import { attachSessionCookie } from '@/lib/session';
import { logAction } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const staffUser = await prisma.staffUser.findUnique({ where: { email: email.toLowerCase() } });

    const INVALID_MSG = 'Invalid email or password.';
    if (!staffUser) {
      return NextResponse.json({ error: INVALID_MSG }, { status: 401 });
    }

    const passwordValid = await verifyPassword(password, staffUser.passwordHash);
    if (!passwordValid) {
      return NextResponse.json({ error: INVALID_MSG }, { status: 401 });
    }

    await logAction({ actorId: staffUser.id, actorType: 'STAFF', action: 'STAFF_LOGIN', details: `${staffUser.role} — ${staffUser.email}` });

    const response = NextResponse.json({ success: true, role: staffUser.role });
    await attachSessionCookie(response, {
      userId: staffUser.id,
      email: staffUser.email,
      accountType: 'STAFF',
      role: staffUser.role,
    });

    return response;
  } catch (error) {
    console.error('[POST /api/auth/staff-login]', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
