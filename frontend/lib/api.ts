const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const BACKEND_ORIGIN = process.env.NEXT_PUBLIC_BACKEND_ORIGIN || 'http://localhost:5000';

let authTokenMemory: string | null = null;

export function setClientToken(token: string | null) {
  authTokenMemory = token;
  if (typeof window !== 'undefined') {
    if (token) window.sessionStorage.setItem('raas_jwt', token);
    else window.sessionStorage.removeItem('raas_jwt');
  }
}

export function getClientToken(): string | null {
  if (authTokenMemory) return authTokenMemory;
  if (typeof window !== 'undefined') {
    return window.sessionStorage.getItem('raas_jwt');
  }
  return null;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status: number, code = 'API_ERROR', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getClientToken();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      payload?.error?.message || `Request failed (${res.status})`,
      res.status,
      payload?.error?.code || 'REQUEST_FAILED',
      payload?.error?.details
    );
  }
  return payload.data as T;
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80';
  if (url.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${url}`;
  return url;
}
