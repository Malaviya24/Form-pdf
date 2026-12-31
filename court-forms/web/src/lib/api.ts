import type { AuthUser, Category, FormField, FormItem, PlatformStats, ToolItem } from '../types';

const TOKEN_KEY = 'court_forms_token';
const USER_KEY = 'court_forms_user';
const ADMIN_TOKEN_KEY = 'court_forms_admin_token';

export const DEFAULT_API_TIMEOUT_MS = 15000;
export const PDF_TIMEOUT_MS = 45000;

export const FRIENDLY_MESSAGES = {
  offline: 'ઇન્ટરનેટ કનેક્શન નથી. કૃપા કરીને Wi-Fi અથવા મોબાઇલ ડેટા ચાલુ કરી ફરી પ્રયાસ કરો.',
  timeout: 'ઇન્ટરનેટ ધીમું છે અથવા સર્વર જવાબ આપવામાં સમય લઈ રહ્યું છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.',
  server: 'હમણાં સેવા વ્યસ્ત છે અથવા તકનીકી ખામી છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.',
  auth: 'તમારું લૉગિન સત્ર સમાપ્ત થયું છે. કૃપા કરીને ફરી લૉગિન કરો.',
  generic: 'કામ પૂર્ણ થઈ શક્યું નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
} as const;

export type AppErrorCode = 'OFFLINE' | 'TIMEOUT' | 'SERVER' | 'AUTH' | 'VALIDATION' | 'UNKNOWN';

export class AppNetworkError extends Error {
  code: AppErrorCode;
  constructor(message: string, code: AppErrorCode = 'UNKNOWN') {
    super(message);
    this.name = 'AppNetworkError';
    this.code = code;
  }
}

export function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

const RAW_TECH_PATTERN =
  /failed to fetch|networkerror|load failed|err_internet_disconnected|err_name_not_resolved|err_connection|unexpected token|syntaxerror|json\.parse|typeerror|aborterror|the operation was aborted|request failed \(\d+\)|http \d{3}|internal server error|bad gateway|service unavailable|gateway timeout/i;

export function toUserFriendlyError(err: unknown, fallback: string = FRIENDLY_MESSAGES.generic): string {
  if (err instanceof AppNetworkError) {
    return err.message;
  }
  if (isBrowserOffline()) {
    return FRIENDLY_MESSAGES.offline;
  }
  if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
    return FRIENDLY_MESSAGES.timeout;
  }
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (/abort|timed out|timeout/i.test(trimmed)) return FRIENDLY_MESSAGES.timeout;
  if (/network|failed to fetch|load failed|offline|err_internet|err_connection|err_name_not_resolved/i.test(trimmed)) {
    return FRIENDLY_MESSAGES.offline;
  }
  if (RAW_TECH_PATTERN.test(trimmed)) return FRIENDLY_MESSAGES.server;
  return trimmed;
}

export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_API_TIMEOUT_MS,
): Promise<Response> {
  if (isBrowserOffline()) {
    throw new AppNetworkError(FRIENDLY_MESSAGES.offline, 'OFFLINE');
  }
  const controller = new AbortController();
  const callerSignal = init.signal;
  let timedOut = false;

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) controller.abort();
    else callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (err) {
    if (callerSignal?.aborted && !timedOut) {
      throw new DOMException('Request aborted', 'AbortError');
    }
    if (isBrowserOffline()) {
      throw new AppNetworkError(FRIENDLY_MESSAGES.offline, 'OFFLINE');
    }
    if (timedOut) {
      throw new AppNetworkError(FRIENDLY_MESSAGES.timeout, 'TIMEOUT');
    }
    if (err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError') {
      throw new AppNetworkError(FRIENDLY_MESSAGES.timeout, 'TIMEOUT');
    }
    throw new AppNetworkError(FRIENDLY_MESSAGES.offline, 'OFFLINE');
  } finally {
    globalThis.clearTimeout(timer);
    if (callerSignal) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}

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

async function requestJson<T>(url: string, init?: RequestInit, timeoutMs = DEFAULT_API_TIMEOUT_MS): Promise<T> {
  const res = await fetchWithTimeout(apiUrl(url), init, timeoutMs);
  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json')
    ? (((await res.json().catch(() => ({}))) as { error?: string } & T) || ({} as { error?: string } & T))
    : ({} as { error?: string } & T);

  if (!res.ok) {
    if (res.status === 401) {
      const serverMsg = typeof data.error === 'string' && data.error.trim() && !RAW_TECH_PATTERN.test(data.error)
        ? data.error.trim()
        : FRIENDLY_MESSAGES.auth;
      throw new AppNetworkError(serverMsg, 'AUTH');
    }
    if (res.status >= 500) {
      throw new AppNetworkError(FRIENDLY_MESSAGES.server, 'SERVER');
    }
    const cleanMsg = toUserFriendlyError(data.error || '', FRIENDLY_MESSAGES.generic);
    throw new AppNetworkError(cleanMsg, 'VALIDATION');
  }
  return data;
}

const NO_STORE_INIT: RequestInit = { cache: 'no-store' };

export function isRequestAborted(err: unknown): boolean {
  return Boolean(err && typeof err === 'object' && 'name' in err && (err as { name?: string }).name === 'AbortError');
}

export const api = {
  getCategories: () => requestJson<{ categories: Category[] }>('/api/categories', NO_STORE_INIT),
  getStats: () => requestJson<{ stats: PlatformStats }>('/api/stats', NO_STORE_INIT),
  getForms: (params?: { q?: string; category?: string; include_subfolders?: boolean; filter?: string; limit?: number; offset?: number; signal?: AbortSignal }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.category) sp.set('category', params.category);
    if (params?.include_subfolders) sp.set('include_subfolders', '1');
    if (params?.filter) sp.set('filter', params.filter);
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.offset) sp.set('offset', String(params.offset));
    return requestJson<{ forms: FormItem[]; total: number }>(`/api/forms?${sp.toString()}`, {
      ...NO_STORE_INIT,
      signal: params?.signal,
    });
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
