import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJWT } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session')?.value;

  // Protect /patient and /staff routes
  const isPatientRoute = pathname.startsWith('/patient');
  const isStaffRoute = pathname.startsWith('/staff');

  if (!isPatientRoute && !isStaffRoute) {
    return NextResponse.next();
  }

  if (!sessionCookie) {
    if (isPatientRoute) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    if (isStaffRoute) {
      return NextResponse.redirect(new URL('/staff-login', request.url));
    }
  }

  const session = await verifyJWT(sessionCookie!);

  if (!session) {
    // Cookie invalid or expired
    const loginUrl = isStaffRoute ? '/staff-login' : '/login';
    const response = NextResponse.redirect(new URL(loginUrl, request.url));
    response.cookies.delete('session');
    return response;
  }

  // RBAC checks
  if (isPatientRoute && session.accountType !== 'PATIENT') {
    // Staff user trying to access patient routes
    return NextResponse.redirect(new URL('/staff', request.url));
  }

  if (isStaffRoute && session.accountType !== 'STAFF') {
    // Patient trying to access staff routes
    return NextResponse.redirect(new URL('/patient', request.url));
  }

  // TODO: Implement fine-grained Staff sub-role RBAC rules:
  // - Doctors: /staff/doctor/*
  // - Nurses: /staff/nurse/*
  // - Admin / Managers: /staff/admin/*

  return NextResponse.next();
}

export const config = {
  matcher: ['/patient/:path*', '/staff/:path*'],
};
