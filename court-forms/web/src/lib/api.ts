import type { AuthUser, Category, FormField, FormItem, PlatformStats, ToolItem } from '../types';

const TOKEN_KEY = 'court_forms_token';
const USER_KEY = 'court_forms_user';
const ADMIN_TOKEN_KEY = 'court_forms_admin_token';

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: AuthUser): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  else sessionStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(url), init);
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

const NO_STORE_INIT: RequestInit = { cache: 'no-store' };

export const api = {
  getCategories: () => requestJson<{ categories: Category[] }>('/api/categories', NO_STORE_INIT),
  getStats: () => requestJson<{ stats: PlatformStats }>('/api/stats', NO_STORE_INIT),
  getForms: (params?: { q?: string; category?: string; filter?: string; limit?: number; offset?: number }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.category) sp.set('category', params.category);
    if (params?.filter) sp.set('filter', params.filter);
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.offset) sp.set('offset', String(params.offset));
    return requestJson<{ forms: FormItem[]; total: number }>(`/api/forms?${sp.toString()}`, NO_STORE_INIT);
  },
  getFormDetail: (slug: string) => requestJson<{ form: FormItem; fields: FormField[] }>(`/api/forms/${slug}`),
  trackDownload: (slug: string) => fetch(apiUrl(`/api/forms/${slug}/track-download`), { method: 'POST' }).catch(() => undefined),
  getTools: (params?: { category?: string; q?: string; most_used?: boolean }) => {
    const sp = new URLSearchParams();
    if (params?.category) sp.set('category', params.category);
    if (params?.q) sp.set('q', params.q);
    if (params?.most_used) sp.set('most_used', 'true');
    return requestJson<{ tools: ToolItem[] }>(`/api/tools?${sp.toString()}`);
  },
  register: (payload: { display_name: string; mobile: string; password: string; turnstile_token?: string }) =>
    requestJson<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  login: (payload: { mobile: string; password: string; turnstile_token?: string }) =>
    requestJson<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  changePassword: (payload: { current_password: string; new_password: string }) =>
    requestJson<{ ok: boolean; token: string; user: AuthUser }>('/api/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken() ?? ''}`,
      },
      body: JSON.stringify(payload),
    }),
  logout: async () => {
    const tok = getAuthToken();
    if (tok) {
      await fetch(apiUrl('/api/auth/logout'), { method: 'POST', headers: { Authorization: `Bearer ${tok}` } }).catch(() => undefined);
    }
    clearAuthSession();
  },
};
