import type { AdminUserProfile } from '../types/cms';

let inMemoryAdminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  inMemoryAdminToken = token;
}

export function getAdminToken(): string | null {
  return inMemoryAdminToken;
}

export async function adminFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body && typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryAdminToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryAdminToken}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const msg = typeof data.error === 'string' ? data.error : `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data as T;
}

export async function adminLogin(
  email: string,
  password: string
): Promise<{ token: string; admin: AdminUserProfile }> {
  const data = await adminFetch<{ token: string; admin: AdminUserProfile }>(
    '/api/admin/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  setAdminToken(data.token);
  return data;
}

export async function adminLogout(): Promise<void> {
  try {
    await adminFetch('/api/admin/auth/logout', { method: 'POST' });
  } finally {
    setAdminToken(null);
  }
}

export async function fetchCurrentAdmin(): Promise<AdminUserProfile | null> {
  try {
    const data = await adminFetch<{ admin: AdminUserProfile }>('/api/admin/auth/me');
    return data.admin;
  } catch {
    return null;
  }
}
