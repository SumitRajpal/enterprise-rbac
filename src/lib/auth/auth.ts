'use client';

import { SESSION_COOKIE } from '../constants';
import { verifyPassword } from '../utils';
import type { Session } from '../types';
import type { StoredData } from '../db/db';

// ─── Cookie helpers (client-side) ────────────────────────────

export function setSessionCookie(session: Session): void {
  if (typeof document === 'undefined') return;
  const value = encodeURIComponent(JSON.stringify(session));
  // 8 hour expiry
  document.cookie = `${SESSION_COOKIE}=${value}; path=/; max-age=${8 * 60 * 60}; SameSite=Lax`;
}

export function clearSessionCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0`;
}

export function getSessionFromCookie(): Session | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${SESSION_COOKIE}=([^;]*)`));
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(match[1]));
  } catch {
    return null;
  }
}

// ─── Login ────────────────────────────────────────────────────

export type LoginResult =
  | { success: true; session: Session }
  | { success: false; error: string };

export function login(
  username: string,
  password: string,
  storedData: StoredData
): LoginResult {
  const trimmed = username.trim();

  // Check super admin
  if (
    trimmed === storedData.superAdmin.username &&
    verifyPassword(password, storedData.superAdmin.passwordHash)
  ) {
    const session: Session = {
      userId: storedData.superAdmin.id,
      userType: 'super_admin',
      username: trimmed,
    };
    setSessionCookie(session);
    return { success: true, session };
  }

  // Check enterprise admins
  for (const enterprise of storedData.enterprises) {
    const admin = enterprise.enterpriseAdmins.find(
      (a) => a.username === trimmed && verifyPassword(password, a.passwordHash)
    );
    if (admin) {
      const session: Session = {
        userId: admin.id,
        userType: 'enterprise_admin',
        enterpriseId: enterprise.id,
        username: trimmed,
      };
      setSessionCookie(session);
      return { success: true, session };
    }
  }

  return { success: false, error: 'Invalid username or password' };
}

export function logout(): void {
  clearSessionCookie();
}
