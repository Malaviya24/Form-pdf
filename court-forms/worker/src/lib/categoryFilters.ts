export interface CategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  color_key?: string;
  parent_id?: string | null;
  sort_order: number;
  is_active: number;
  deleted_at?: string | null;
}

export function normalizeParentId(raw: unknown): string | null {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).trim();
  return s ? s : null;
}

/**
 * Returns true if setting nodeId.parent_id = nextParentId would create a cycle
 * (including moving a folder inside itself or any of its descendants).
 */
export function wouldCreateCycle(
  catMap: Map<string, { id: string; parent_id?: string | null; deleted_at?: string | null }>,
  nodeId: string,
  nextParentId: string | null,
): boolean {
  if (!nextParentId) return false;
  if (nextParentId === nodeId) return true;
  const visited = new Set<string>([nodeId]);
  let cur: string | null = nextParentId;
  while (cur) {
    if (visited.has(cur)) return true;
    visited.add(cur);
    const parentRow = catMap.get(cur);
    if (!parentRow || parentRow.deleted_at) return false;
    cur = normalizeParentId(parentRow.parent_id);
  }
  return false;
}

/**
 * Collects rootId plus every descendant folder ID at any depth (cycle-safe).
 */
export function collectSubtreeIds(
  categories: Array<{ id: string; parent_id?: string | null; is_active?: number; deleted_at?: string | null }>,
  rootId: string,
  activeOnly = false,
): Set<string> {
  const childrenByParent = new Map<string, string[]>();
  for (const c of categories) {
    if (c.deleted_at) continue;
    if (activeOnly && c.is_active !== 1) continue;
    const pid = normalizeParentId(c.parent_id);
    if (!pid) continue;
    const list = childrenByParent.get(pid) ?? [];
    list.push(c.id);
    childrenByParent.set(pid, list);
  }
  const result = new Set<string>();
  const stack = [rootId];
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (result.has(id)) continue;
    result.add(id);
    const kids = childrenByParent.get(id);
    if (kids) {
      for (const kid of kids) stack.push(kid);
    }
  }
  return result;
}

/**
 * Computes deduplicated recursive published form counts across unlimited folder nesting depth,
 * plus direct child folder counts.
 */
export function computeNestedFolderStats(
  categories: Array<{ id: string; parent_id?: string | null; is_active?: number; deleted_at?: string | null }>,
  directFormSlugsByCat: Map<string, Set<string>>,
  activeOnly = false,
): Map<string, { direct_form_count: number; total_form_count: number; child_folder_count: number; all_slugs: Set<string> }> {
  const validIds = new Set(
    categories
      .filter((c) => !c.deleted_at && (!activeOnly || c.is_active === 1))
      .map((c) => c.id),
  );
  const childrenByParent = new Map<string, string[]>();
  for (const c of categories) {
    if (!validIds.has(c.id)) continue;
    const pid = normalizeParentId(c.parent_id);
    if (!pid || !validIds.has(pid)) continue;
    const list = childrenByParent.get(pid) ?? [];
    list.push(c.id);
    childrenByParent.set(pid, list);
  }

  const memo = new Map<string, Set<string>>();
  const visiting = new Set<string>();

  const getAllSlugs = (id: string): Set<string> => {
    if (memo.has(id)) return memo.get(id)!;
    if (visiting.has(id)) return new Set();
    visiting.add(id);
    const combined = new Set<string>(directFormSlugsByCat.get(id) ?? []);
    const kids = childrenByParent.get(id) ?? [];
    for (const kid of kids) {
      for (const s of getAllSlugs(kid)) combined.add(s);
    }
    visiting.delete(id);
    memo.set(id, combined);
    return combined;
  };

  const out = new Map<string, { direct_form_count: number; total_form_count: number; child_folder_count: number; all_slugs: Set<string> }>();
  for (const id of validIds) {
    const direct = directFormSlugsByCat.get(id) ?? new Set<string>();
    const allSlugs = getAllSlugs(id);
    const kids = childrenByParent.get(id) ?? [];
    const childCount = activeOnly
      ? kids.filter((kid) => getAllSlugs(kid).size > 0).length
      : kids.length;
    out.set(id, {
      direct_form_count: direct.size,
      total_form_count: allSlugs.size,
      child_folder_count: childCount,
      all_slugs: allSlugs,
    });
  }
  return out;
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
  | { type: 'create'; temp_id: string; name_gu: string; name_en?: string; icon_name?: string; color_key?: string; parent_id?: string | null }
  | { type: 'update'; id: string; name_gu?: string; name_en?: string; is_active?: boolean; icon_name?: string; color_key?: string; parent_id?: string | null }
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
