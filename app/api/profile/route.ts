import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, attachSessionCookie } from '@/lib/session';
import { logAction } from '@/lib/audit';
import bcrypt from 'bcryptjs';

// GET /api/profile — Fetch current user profile
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    if (session.accountType === 'STAFF') {
      const staff = await prisma.staffUser.findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, firstName: true, lastName: true, role: true },
      });
      if (!staff) return NextResponse.json({ error: 'User not found' }, { status: 404 });
      return NextResponse.json({
        id: staff.id,
        email: staff.email,
        firstName: staff.firstName,
        lastName: staff.lastName,
        displayName: `${staff.firstName} ${staff.lastName}`,
        username: staff.email.split('@')[0],
        role: staff.role,
        accountType: 'STAFF',
      });
    } else {
      const patient = await prisma.patient.findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, firstName: true, lastName: true, phone: true },
      });
      if (!patient) return NextResponse.json({ error: 'User not found' }, { status: 404 });
      return NextResponse.json({
        id: patient.id,
        email: patient.email,
        firstName: patient.firstName,
        lastName: patient.lastName,
        displayName: `${patient.firstName} ${patient.lastName}`,
        username: patient.email.split('@')[0],
        phone: patient.phone,
        accountType: 'PATIENT',
      });
    }
  } catch (error) {
    console.error('[GET /api/profile]', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

// PATCH /api/profile — Update account details or password
export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { action, email, firstName, lastName, displayName, currentPassword, newPassword } = body;

    // ── Update Account Details ───────────────────────────────────────
    if (action === 'UPDATE_ACCOUNT') {
      let fName = firstName;
      let lName = lastName;

      // Support display name split if provided
      if (displayName && (!firstName || !lastName)) {
        const parts = displayName.trim().split(' ');
        fName = parts[0] || '';
        lName = parts.slice(1).join(' ') || '';
      }

      if (!email || !fName) {
        return NextResponse.json({ error: 'Email and Name are required.' }, { status: 400 });
      }

      if (session.accountType === 'STAFF') {
        // Check email uniqueness if changed
        const existing = await prisma.staffUser.findUnique({ where: { email } });
        if (existing && existing.id !== session.userId) {
          return NextResponse.json({ error: 'Email address is already in use.' }, { status: 400 });
        }

        const updated = await prisma.staffUser.update({
          where: { id: session.userId },
          data: { email, firstName: fName, lastName: lName },
        });

        logAction({ actorId: session.userId, actorType: 'STAFF', action: 'PROFILE_UPDATED' });

        const res = NextResponse.json({
          success: true,
          message: 'Account details updated successfully.',
          user: {
            email: updated.email,
            firstName: updated.firstName,
            lastName: updated.lastName,
            displayName: `${updated.firstName} ${updated.lastName}`,
            username: updated.email.split('@')[0],
          },
        });

        return attachSessionCookie(res, {
          userId: updated.id,
          email: updated.email,
          accountType: 'STAFF',
          role: updated.role,
        });
      } else {
        // Patient update
        const existing = await prisma.patient.findUnique({ where: { email } });
        if (existing && existing.id !== session.userId) {
          return NextResponse.json({ error: 'Email address is already in use.' }, { status: 400 });
        }

        const updated = await prisma.patient.update({
          where: { id: session.userId },
          data: { email, firstName: fName, lastName: lName },
        });

        logAction({ actorId: session.userId, actorType: 'PATIENT', action: 'PROFILE_UPDATED' });

        const res = NextResponse.json({
          success: true,
          message: 'Account details updated successfully.',
          user: {
            email: updated.email,
            firstName: updated.firstName,
            lastName: updated.lastName,
            displayName: `${updated.firstName} ${updated.lastName}`,
            username: updated.email.split('@')[0],
          },
        });

        return attachSessionCookie(res, {
          userId: updated.id,
          email: updated.email,
          accountType: 'PATIENT',
        });
      }
    }

    // ── Update Security / Password ────────────────────────────────────
    if (action === 'UPDATE_PASSWORD') {
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 });
      }

      if (session.accountType === 'STAFF') {
        const staff = await prisma.staffUser.findUnique({ where: { id: session.userId } });
        if (!staff) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        if (currentPassword) {
          const isValid = await bcrypt.compare(currentPassword, staff.passwordHash);
          if (!isValid) {
            return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
          }
        }

        const newHash = await bcrypt.hash(newPassword, 10);
        await prisma.staffUser.update({
          where: { id: session.userId },
          data: { passwordHash: newHash },
        });

        logAction({ actorId: session.userId, actorType: 'STAFF', action: 'PASSWORD_CHANGED' });
      } else {
        const patient = await prisma.patient.findUnique({ where: { id: session.userId } });
        if (!patient) return NextResponse.json({ error: 'User not found' }, { status: 404 });

        if (currentPassword) {
          const isValid = await bcrypt.compare(currentPassword, patient.passwordHash);
          if (!isValid) {
            return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
          }
        }

        const newHash = await bcrypt.hash(newPassword, 10);
        await prisma.patient.update({
          where: { id: session.userId },
          data: { passwordHash: newHash },
        });

        logAction({ actorId: session.userId, actorType: 'PATIENT', action: 'PASSWORD_CHANGED' });
      }

      return NextResponse.json({
        success: true,
        message: 'Password updated successfully.',
      });
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    console.error('[PATCH /api/profile]', error);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}
