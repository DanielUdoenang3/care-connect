import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';

// Fetch secret key from process.env — DO NOT hardcode fallback secret keys.
const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length === 0) {
    throw new Error('JWT_SECRET environment variable is missing from process.env');
  }
  return new TextEncoder().encode(secret);
};

export interface SessionPayload {
  userId: string;
  email: string;
  accountType: 'PATIENT' | 'STAFF';
  role?: 'DOCTOR' | 'NURSE' | 'ADMIN' | 'MANAGER';
}

/**
 * Hashes a plain text password using bcryptjs.
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verifies a plain text password against a bcrypt hash.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Signs a JWT with user session data and sets an expiration duration.
 */
export async function signJWT(payload: SessionPayload, expiresIn = '7d'): Promise<string> {
  const secretKey = getJwtSecretKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);
}

/**
 * Verifies a JWT string using the environment secret key.
 */
export async function verifyJWT(token: string): Promise<SessionPayload | null> {
  try {
    const secretKey = getJwtSecretKey();
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as SessionPayload;
  } catch (error) {
    // TODO: Add logging or handle expired/invalid JWT tokens gracefully
    return null;
  }
}

// TODO: Implement helper functions for attaching and clearing the session httpOnly cookie on Next.js Response / cookies() header
