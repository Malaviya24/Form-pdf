export interface CategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  color_key?: string;
  sort_order: number;
  is_active: number;
  deleted_at?: string | null;
}

export const ALLOWED_ICON_KEYS = [
  'folder',
  'gavel',
  'scale',
  'landmark',
  'file-text',
  'scroll-text',
  'users',
  'heart',
  'map-pin',
  'home',
  'zap',
  'shield',
] as const;

export const ALLOWED_COLOR_KEYS = [
  'blue',
  'orange',
  'sky',
  'indigo',
  'teal',
  'emerald',
  'amber',
  'slate',
] as const;

const ICON_SET = new Set<string>(ALLOWED_ICON_KEYS);
const COLOR_SET = new Set<string>(ALLOWED_COLOR_KEYS);

export function sanitizeIconName(raw?: string | null): string {
  const k = String(raw ?? '').trim().toLowerCase();
  return ICON_SET.has(k) ? k : 'folder';
}

export function sanitizeColorKey(raw?: string | null): string {
  const k = String(raw ?? '').trim().toLowerCase();
  return COLOR_SET.has(k) ? k : 'blue';
}

export function slugifyCategory(input: string, fallback = 'filter'): string {
  const cleaned = String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (cleaned) return cleaned.slice(0, 64);
  return `${fallback}-${crypto.randomUUID().slice(0, 6)}`;
}

export function validateCategoryPayload(body: { name_gu?: string; name_en?: string; slug?: string } | null):
  | { ok: true; name_gu: string; name_en: string; slug: string }
  | { ok: false; error: string } {
  const nameGu = (body?.name_gu ?? '').trim();
  const nameEn = (body?.name_en ?? '').trim();
  if (!nameGu) {
    return { ok: false, error: 'Gujarati filter name (name_gu) is required' };
  }
  if (nameGu.length > 80 || nameEn.length > 80) {
    return { ok: false, error: 'Filter name must be 80 characters or fewer' };
  }
  const slug = slugifyCategory(body?.slug || nameEn || nameGu, 'filter');
  return { ok: true, name_gu: nameGu, name_en: nameEn, slug };
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export type BatchCategoryOp =
  | { type: 'create'; temp_id: string; name_gu: string; name_en?: string; icon_name?: string; color_key?: string }
  | { type: 'update'; id: string; name_gu?: string; name_en?: string; is_active?: boolean; icon_name?: string; color_key?: string }
  | { type: 'reorder'; ordered_ids: string[] }
  | { type: 'delete'; id: string }
  | { type: 'add_form'; category_id: string; form_slug: string }
  | { type: 'remove_form'; category_id: string; form_slug: string }
  | { type: 'undo'; history_id: string };

export const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
};
