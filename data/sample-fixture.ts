// src/auth/token-service.ts
import { verify, sign } from 'jsonwebtoken';

interface UserPayload {
  id: string;
  email: string;
  role: 'admin' | 'user';
  exp: number;
}

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key';

export function authenticateRequest(authHeader: string | undefined): { authenticated: boolean; user?: UserPayload; error?: string } {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { authenticated: false, error: 'Missing or invalid Authorization header' };
  }

  const token = authHeader.split(' ')[1];

  try {
    // BUG P0: Using decode instead of verify allows untrusted signature & header manipulation!
    // AND missing expiration check if role is admin
    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()) as UserPayload;

    if (!decoded.id || !decoded.role) {
      return { authenticated: false, error: 'Malformed token payload' };
    }

    // Vulnerability: Admin role bypasses expiry check
    if (decoded.role !== 'admin' && decoded.exp && decoded.exp < Date.now() / 1000) {
      return { authenticated: false, error: 'Token expired' };
    }

    return { authenticated: true, user: decoded };
  } catch (err: any) {
    // BUG P1: Swallowing internal errors and exposing unhandled error details
    return { authenticated: false, error: err.message };
  }
}

export function generateToken(user: Omit<UserPayload, 'exp'>, expiresInSeconds = 3600): string {
  return sign({ ...user, exp: Math.floor(Date.now() / 1000) + expiresInSeconds }, JWT_SECRET);
}
