/**
 * Cliente HTTP tipado para el backend NestJS.
 * - En el servidor (RSC, server actions): usa `API_URL` (red interna en prod).
 * - En el cliente: usa `NEXT_PUBLIC_API_URL`.
 *
 * AUTENTICACIÓN (Sprint 0):
 * Como AUTH_SECRET === JWT_SECRET, firmamos un JWT on-demand desde la sesión
 * de Auth.js usando jsonwebtoken con el mismo secreto. Es stateless y barato.
 * En Sprint 1, cuando agreguemos OAuth providers, podemos refactorizar para
 * que el token se emita una vez en el callback `jwt()` de Auth.js.
 */
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '@leia/shared';
import { auth } from './auth';

const SERVER_API_URL = process.env.API_URL ?? 'http://localhost:4000/api/v1';
const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Token Bearer explícito (override de la sesión). */
  token?: string;
  /** Si true, omite intentar usar la sesión y deja la llamada sin auth. */
  skipAuth?: boolean;
}

async function signApiToken(): Promise<string | undefined> {
  const session = await auth();
  if (!session?.user?.id) return undefined;
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error('AUTH_SECRET no configurado — no puedo firmar tokens para la API');
  }
  const payload: JwtPayload = {
    sub: session.user.id,
    email: session.user.email ?? '',
    workspaceId: session.user.workspaceId,
    role: session.user.role,
  };
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

async function apiFetch<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const isServer = typeof window === 'undefined';
  const baseUrl = isServer ? SERVER_API_URL : PUBLIC_API_URL;

  let token = opts.token;
  if (!token && !opts.skipAuth && isServer) {
    token = await signApiToken();
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(opts.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    ...opts,
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    cache: opts.cache ?? 'no-store',
  });

  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(res.status, text || res.statusText);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ─── Endpoints específicos ───
// La lista crece a medida que avanzan los sprints. Sprint 0: solo /health y /auth/me.

export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  db: 'up' | 'down';
  uptime: number;
  timestamp: string;
}

export function fetchHealth() {
  return apiFetch<HealthResponse>('/health', { skipAuth: true });
}

export function fetchMe() {
  return apiFetch<{
    id: string;
    email: string;
    name: string | null;
    role: 'admin' | 'member' | 'viewer';
    workspace: { id: string; name: string; plan: string };
  }>('/auth/me');
}

export const api = { fetchHealth, fetchMe };
