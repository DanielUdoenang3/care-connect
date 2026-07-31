import { cookies } from 'next/headers';
import { verifyJWT, signJWT, SessionPayload } from './auth';
import { NextResponse } from 'next/server';

const COOKIE_NAME = 'session';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

/**
 * Reads and verifies the session cookie (server-side: pages, layouts, API routes).
 * Returns the decoded payload or null if missing / invalid.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyJWT(token);
}

/**
 * Attaches a signed session cookie to a NextResponse.
 * Call this after successful authentication in API route handlers.
 */
export async function attachSessionCookie(
  response: NextResponse,
  payload: SessionPayload
): Promise<NextResponse> {
  const token = await signJWT(payload);
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  });
  return response;
}

/**
 * Deletes the session cookie from a NextResponse.
 */
export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.delete(COOKIE_NAME);
  return response;
}
