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

    const patient = await prisma.patient.findUnique({ where: { email: email.toLowerCase() } });

    const INVALID_MSG = 'Invalid email or password.';
    if (!patient) {
      return NextResponse.json({ error: INVALID_MSG }, { status: 401 });
    }

    const passwordValid = await verifyPassword(password, patient.passwordHash);
    if (!passwordValid) {
      return NextResponse.json({ error: INVALID_MSG }, { status: 401 });
    }

    await logAction({ actorId: patient.id, actorType: 'PATIENT', action: 'PATIENT_LOGIN', details: patient.email });

    const response = NextResponse.json({ success: true });
    await attachSessionCookie(response, {
      userId: patient.id,
      email: patient.email,
      accountType: 'PATIENT',
    });

    return response;
  } catch (error) {
    console.error('[POST /api/auth/login]', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
