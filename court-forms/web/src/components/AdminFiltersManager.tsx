import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  FolderPlus,
  History,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import {
  CATEGORY_COLOR_OPTIONS,
  CATEGORY_ICON_OPTIONS,
  FOLDER_TILE_ORANGE_STYLE,
  normalizeCategoryIconKey,
  resolveCategoryColor,
  resolveCategoryIcon,
  type CategoryColorKey,
  type CategoryIconKey,
} from '../lib/categoryAppearance';

interface AdminCategory {
  id: string;
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  color_key?: string;
  parent_id?: string | null;
  sort_order: number;
  is_active: number;
  form_count: number;
  total_form_count?: number;
  child_folder_count?: number;
  draft_count: number;
}

interface AdminFormWithCats {
  id: string;
  slug: string;
  title_en: string;
  title_gu: string;
  official_form_code: string;
  status: string;
  render_mode: string;
  categories: Array<{ id: string; slug: string; name_gu: string; name_en: string; is_active: number }>;
}

interface CategoryHistoryItem {
  id: string;
  admin_id: string;
  admin_email: string;
  action: string;
  target_id: string;
  summary: string;
  before_json: string | null;
  undone_at: string | null;
  created_at: string;
}

type DraftOp =
  | { type: 'create'; temp_id: string; name_gu: string; name_en: string; icon_name: CategoryIconKey; color_key: CategoryColorKey; parent_id: string | null; summary: string }
  | { type: 'update'; id: string; name_gu?: string; name_en?: string; icon_name?: CategoryIconKey; color_key?: CategoryColorKey; parent_id?: string | null; is_active?: boolean; summary: string }
  | { type: 'reorder'; ordered_ids: string[]; summary: string }
  | { type: 'delete'; id: string; summary: string }
  | { type: 'add_form'; category_id: string; form_slug: string; summary: string }
  | { type: 'remove_form'; category_id: string; form_slug: string; summary: string }
  | { type: 'undo'; history_id: string; summary: string };

function AppearancePicker({
  icon,
  color,
  previewLabel,
  onIconChange,
  onColorChange,
}: {
  icon: CategoryIconKey;
  color: CategoryColorKey;
  previewLabel: string;
  onIconChange: (k: CategoryIconKey) => void;
  onColorChange: (k: CategoryColorKey) => void;
}) {
  const PreviewIcon = resolveCategoryIcon(icon);
  const colorOpt = resolveCategoryColor(color);
  return (
    <div className="space-y-2.5 pt-1">
      {/* Live preview matching mobile folder tile */}
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorOpt.iconBg} ${colorOpt.iconText}`}>
          <PreviewIcon className="w-5 h-5" />
        </span>
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Tile preview</div>
          <div className="text-sm font-bold text-slate-900 truncate">{previewLabel || 'ફિલ્ટરનું નામ'}</div>
        </div>
      </div>

      <div>
        <div className="text-[11px] font-bold text-slate-600 mb-1.5">Icon</div>
        <div className="grid grid-cols-6 gap-1.5">
          {CATEGORY_ICON_OPTIONS.map(({ key, label, Icon }) => {
            const active = icon === key;
            return (
              <button
                key={key}
                type="button"
                title={label}
                aria-label={`Choose ${label} icon`}
                onClick={() => onIconChange(key)}
                className={`min-h-11 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                  active
                    ? 'border-brand-blue bg-blue-50 text-brand-blue ring-2 ring-brand-blue/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-bold text-slate-600 mb-1.5">Soft colour</div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {CATEGORY_COLOR_OPTIONS.map((opt) => {
            const active = color === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                title={opt.label}
                aria-label={`Choose ${opt.label} colour`}
                onClick={() => onColorChange(opt.key)}
                className={`min-h-11 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                  active
                    ? 'border-slate-900 ring-2 ring-slate-900/15 bg-white'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                  style={{ backgroundColor: opt.swatchHex }}
                >
                  {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface Props {
  adminApi: string;
  fetchJson: <T>(url: string, init?: RequestInit) => Promise<T>;
  onBanner: (msg: string) => void;
  onError: (msg: string) => void;
}

function safeParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function slugPreview(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'new-filter';
}

function applyDraftOps(
  baseCats: AdminCategory[],
  baseForms: AdminFormWithCats[],
  baseHistory: CategoryHistoryItem[],
  ops: DraftOp[],
): {
  categories: AdminCategory[];
  forms: AdminFormWithCats[];
  queuedUndoIds: Set<string>;
} {
  let cats = baseCats.map((c) => ({ ...c }));
  let forms = baseForms.map((f) => ({ ...f, categories: f.categories.map((c) => ({ ...c })) }));
  const queuedUndoIds = new Set<string>();
  const histById = new Map(baseHistory.map((h) => [h.id, h]));

  const recount = () => {
    const pubSlugs = new Map<string, Set<string>>();
    const drf = new Map<string, number>();
    for (const f of forms) {
      for (const c of f.categories) {
        if (f.status === 'published') {
          const s = pubSlugs.get(c.id) ?? new Set<string>();
          s.add(f.slug);
          pubSlugs.set(c.id, s);
        }
        if (f.status === 'draft') drf.set(c.id, (drf.get(c.id) ?? 0) + 1);
      }
    }
    const kidsMap = new Map<string, string[]>();
    for (const c of cats) {
      const pid = c.parent_id ?? null;
      if (!pid) continue;
      const list = kidsMap.get(pid) ?? [];
      list.push(c.id);
      kidsMap.set(pid, list);
    }
    const getAll = (id: string, seen = new Set<string>()): Set<string> => {
      if (seen.has(id)) return new Set();
      seen.add(id);
      const out = new Set<string>(pubSlugs.get(id) ?? []);
      for (const kid of kidsMap.get(id) ?? []) {
        for (const s of getAll(kid, seen)) out.add(s);
      }
      return out;
    };
    cats = cats.map((c) => ({
      ...c,
      parent_id: c.parent_id ?? null,
      form_count: (pubSlugs.get(c.id) ?? new Set()).size,
      total_form_count: getAll(c.id).size,
      child_folder_count: (kidsMap.get(c.id) ?? []).length,
      draft_count: drf.get(c.id) ?? 0,
    }));
  };

  const syncFormCatMeta = () => {
    const byId = new Map(cats.map((c) => [c.id, c]));
    forms = forms.map((f) => ({
      ...f,
      categories: f.categories
        .filter((fc) => byId.has(fc.id))
        .map((fc) => {
          const live = byId.get(fc.id)!;
          return { id: live.id, slug: live.slug, name_gu: live.name_gu, name_en: live.name_en, is_active: live.is_active };
        }),
    }));
  };

  for (const op of ops) {
    if (op.type === 'create') {
      const maxSort = cats.reduce((m, c) => Math.max(m, c.sort_order), 0);
      cats.push({
        id: op.temp_id,
        slug: slugPreview(op.name_en || op.name_gu),
        name_gu: op.name_gu,
        name_en: op.name_en,
        icon_name: op.icon_name,
        color_key: op.color_key,
        parent_id: op.parent_id ?? null,
        sort_order: maxSort + 1,
        is_active: 1,
        form_count: 0,
        total_form_count: 0,
        child_folder_count: 0,
        draft_count: 0,
      });
    } else if (op.type === 'update') {
      cats = cats.map((c) =>
        c.id === op.id
          ? {
              ...c,
              name_gu: op.name_gu ?? c.name_gu,
              name_en: op.name_en ?? c.name_en,
              icon_name: op.icon_name ?? c.icon_name,
              color_key: op.color_key ?? c.color_key,
              parent_id: Object.prototype.hasOwnProperty.call(op, 'parent_id') ? (op.parent_id ?? null) : (c.parent_id ?? null),
              is_active: typeof op.is_active === 'boolean' ? (op.is_active ? 1 : 0) : c.is_active,
            }
          : c,
      );
      syncFormCatMeta();
    } else if (op.type === 'reorder') {
      const byId = new Map(cats.map((c) => [c.id, c]));
      const next: AdminCategory[] = [];
      op.ordered_ids.forEach((id, idx) => {
        const item = byId.get(id);
        if (item) {
          next.push({ ...item, sort_order: idx + 1 });
          byId.delete(id);
        }
      });
      for (const rest of byId.values()) next.push(rest);
      cats = next;
    } else if (op.type === 'delete') {
      const deleted = cats.find((c) => c.id === op.id);
      const liftTo = deleted?.parent_id ?? null;
      cats = cats
        .filter((c) => c.id !== op.id)
        .map((c) => ((c.parent_id ?? null) === op.id ? { ...c, parent_id: liftTo } : c));
      syncFormCatMeta();
    } else if (op.type === 'add_form') {
      const targetCat = cats.find((c) => c.id === op.category_id);
      if (targetCat) {
        forms = forms.map((f) => {
          if (f.slug !== op.form_slug || f.categories.some((c) => c.id === targetCat.id)) return f;
          return {
            ...f,
            categories: [
              ...f.categories,
              {
                id: targetCat.id,
                slug: targetCat.slug,
                name_gu: targetCat.name_gu,
                name_en: targetCat.name_en,
                is_active: targetCat.is_active,
              },
            ],
          };
        });
      }
    } else if (op.type === 'remove_form') {
      forms = forms.map((f) =>
        f.slug === op.form_slug
          ? { ...f, categories: f.categories.filter((c) => c.id !== op.category_id) }
          : f,
      );
    } else if (op.type === 'undo') {
      queuedUndoIds.add(op.history_id);
      const h = histById.get(op.history_id);
      if (!h) continue;
      if (h.action === 'CREATE') {
        cats = cats.filter((c) => c.id !== h.target_id);
        syncFormCatMeta();
      } else if (h.action === 'RENAME' || h.action === 'TOGGLE_ACTIVE') {
        const before = safeParse<{ name_gu: string; name_en: string; icon_name?: string; color_key?: string; is_active: number } | null>(h.before_json, null);
        if (before) {
          cats = cats.map((c) =>
            c.id === h.target_id
              ? {
                  ...c,
                  name_gu: before.name_gu,
                  name_en: before.name_en,
                  icon_name: before.icon_name ?? c.icon_name,
                  color_key: before.color_key ?? c.color_key,
                  is_active: before.is_active,
                }
              : c,
          );
          syncFormCatMeta();
        }
      } else if (h.action === 'REORDER') {
        const before = safeParse<{ order?: Array<{ id: string; sort_order: number }> } | null>(h.before_json, null);
        if (before?.order) {
          const ord = new Map(before.order.map((o) => [o.id, o.sort_order]));
          cats = [...cats].sort((a, b) => (ord.get(a.id) ?? 999) - (ord.get(b.id) ?? 999));
        }
      } else if (h.action === 'DELETE') {
        const before = safeParse<{ category?: AdminCategory; form_slugs?: string[] } | null>(h.before_json, null);
        if (before?.category && !cats.some((c) => c.id === before.category!.id)) {
          cats.push({ ...before.category, form_count: 0, draft_count: 0 });
          cats.sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
          for (const slug of before.form_slugs ?? []) {
            forms = forms.map((f) =>
              f.slug === slug && !f.categories.some((c) => c.id === before.category!.id)
                ? {
                    ...f,
                    categories: [
                      ...f.categories,
                      {
                        id: before.category!.id,
                        slug: before.category!.slug,
                        name_gu: before.category!.name_gu,
                        name_en: before.category!.name_en,
                        is_active: before.category!.is_active,
                      },
                    ],
                  }
                : f,
            );
          }
        }
      } else if (h.action === 'ADD_FORM') {
        const before = safeParse<{ category_id: string; form_slug: string } | null>(h.before_json, null);
        if (before) {
          forms = forms.map((f) =>
            f.slug === before.form_slug
              ? { ...f, categories: f.categories.filter((c) => c.id !== before.category_id) }
              : f,
          );
        }
      } else if (h.action === 'REMOVE_FORM') {
        const before = safeParse<{ category_id: string; form_slug: string } | null>(h.before_json, null);
        const targetCat = before ? cats.find((c) => c.id === before.category_id) : undefined;
        if (before && targetCat) {
          forms = forms.map((f) =>
            f.slug === before.form_slug && !f.categories.some((c) => c.id === targetCat.id)
              ? {
                  ...f,
                  categories: [
                    ...f.categories,
                    {
                      id: targetCat.id,
                      slug: targetCat.slug,
                      name_gu: targetCat.name_gu,
                      name_en: targetCat.name_en,
                      is_active: targetCat.is_active,
                    },
                  ],
                }
              : f,
          );
        }
      }
    }
  }

  recount();
  return { categories: cats, forms, queuedUndoIds };
}

export function AdminFiltersManager({ adminApi, fetchJson, onBanner, onError }: Props) {
  const [savedCats, setSavedCats] = useState<AdminCategory[]>([]);
  const [savedForms, setSavedForms] = useState<AdminFormWithCats[]>([]);
  const [savedHistory, setSavedHistory] = useState<CategoryHistoryItem[]>([]);
  const [draftOps, setDraftOps] = useState<DraftOp[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedId, setSelectedId] = useState<string>('');
  const [currentParentId, setCurrentParentId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<'list' | 'forms'>('list');
  const [search, setSearch] = useState('');
  const [membershipFilter, setMembershipFilter] = useState<'all' | 'in' | 'out'>('all');

  const [showCreate, setShowCreate] = useState(false);
  const [newNameGu, setNewNameGu] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newIcon, setNewIcon] = useState<CategoryIconKey>('folder');
  const [newColor, setNewColor] = useState<CategoryColorKey>('orange');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editGu, setEditGu] = useState('');
  const [editEn, setEditEn] = useState('');
  const [editIcon, setEditIcon] = useState<CategoryIconKey>('folder');
  const [editColor, setEditColor] = useState<CategoryColorKey>('orange');
  const [editParentId, setEditParentId] = useState<string>('');

  const [confirmDeleteCat, setConfirmDeleteCat] = useState<AdminCategory | null>(null);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveModalError, setSaveModalError] = useState('');

  const loadAll = async (preserveSelected = true) => {
    setLoading(true);
    try {
      const noCache: RequestInit = { cache: 'no-store' };
      const [cRes, fRes, hRes] = await Promise.all([
        fetchJson<{ categories: AdminCategory[] }>(`${adminApi}/categories`, noCache),
        fetchJson<{ forms: AdminFormWithCats[] }>(`${adminApi}/forms-with-categories`, noCache),
        fetchJson<{ history: CategoryHistoryItem[] }>(`${adminApi}/categories/history`, noCache),
      ]);
      setSavedCats(cRes.categories);
      setSavedForms(fRes.forms);
      setSavedHistory(hRes.history);
      if (!preserveSelected || !selectedId || !cRes.categories.some((c) => c.id === selectedId)) {
        setSelectedId(cRes.categories[0]?.id ?? '');
      }
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll(false);
  }, []);

  // Warn before leaving page with unsaved changes
  useEffect(() => {
    if (draftOps.length === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [draftOps.length]);

  const draftView = useMemo(
    () => applyDraftOps(savedCats, savedForms, savedHistory, draftOps),
    [savedCats, savedForms, savedHistory, draftOps],
  );

  const { categories, forms, queuedUndoIds } = draftView;

  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const currentFolderBreadcrumbs = useMemo(() => {
    const chain: AdminCategory[] = [];
    const seen = new Set<string>();
    let cur = currentParentId ? catById.get(currentParentId) : undefined;
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.unshift(cur);
      cur = cur.parent_id ? catById.get(cur.parent_id) : undefined;
    }
    return chain;
  }, [currentParentId, catById]);

  const visibleFolders = useMemo(
    () => categories.filter((c) => (c.parent_id ?? null) === currentParentId),
    [categories, currentParentId],
  );

  const selectedCat = useMemo(
    () => categories.find((c) => c.id === selectedId) ?? (currentParentId ? catById.get(currentParentId) : null) ?? visibleFolders[0] ?? categories[0] ?? null,
    [categories, selectedId, currentParentId, catById, visibleFolders],
  );

  const getDescendantIds = (rootId: string): Set<string> => {
    const out = new Set<string>([rootId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const c of categories) {
        if (c.parent_id && out.has(c.parent_id) && !out.has(c.id)) {
          out.add(c.id);
          grew = true;
        }
      }
    }
    return out;
  };

  const filteredForms = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return forms.filter((f) => {
      const inSelected = selectedCat ? f.categories.some((c) => c.id === selectedCat.id) : false;
      if (membershipFilter === 'in' && !inSelected) return false;
      if (membershipFilter === 'out' && inSelected) return false;
      if (!needle) return true;
      return (
        f.title_gu.toLowerCase().includes(needle) ||
        f.title_en.toLowerCase().includes(needle) ||
        f.slug.toLowerCase().includes(needle) ||
        f.official_form_code.toLowerCase().includes(needle)
      );
    });
  }, [forms, search, membershipFilter, selectedCat]);

  const queueOp = (op: DraftOp) => {
    setSaveModalError('');
    setDraftOps((prev) => [...prev, op]);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const gu = newNameGu.trim();
    const en = newNameEn.trim();
    if (!gu) {
      onError('Gujarati filter name is required');
      return;
    }
    const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const parentLabel = currentParentId ? catById.get(currentParentId)?.name_gu : '';
    queueOp({
      type: 'create',
      temp_id: tempId,
      name_gu: gu,
      name_en: en,
      icon_name: newIcon,
      color_key: newColor,
      parent_id: currentParentId,
      summary: `Create folder "${gu}"${parentLabel ? ` inside "${parentLabel}"` : ' at Root'}`,
    });
    setNewNameGu('');
    setNewNameEn('');
    setNewIcon('folder');
    setNewColor('orange');
    setShowCreate(false);
    setSelectedId(tempId);
  };

  const handleRenameSave = (cat: AdminCategory) => {
    const gu = editGu.trim();
    const en = editEn.trim();
    if (!gu) {
      onError('Gujarati folder name cannot be empty');
      return;
    }
    const prevIcon = normalizeCategoryIconKey(cat.icon_name);
    const prevColor = resolveCategoryColor(cat.color_key).key;
    const prevParent = cat.parent_id ?? null;
    const nextParent = editParentId.trim() ? editParentId.trim() : null;
    if (gu === cat.name_gu && en === (cat.name_en || '') && editIcon === prevIcon && editColor === prevColor && nextParent === prevParent) {
      setEditingId(null);
      return;
    }
    const moved = nextParent !== prevParent;
    const styleChanged = editIcon !== prevIcon || editColor !== prevColor;
    const renamed = gu !== cat.name_gu || en !== (cat.name_en || '');
    queueOp({
      type: 'update',
      id: cat.id,
      name_gu: gu,
      name_en: en,
      icon_name: editIcon,
      color_key: editColor,
      parent_id: nextParent,
      summary: moved
        ? `Move "${gu}" -> ${nextParent ? `"${catById.get(nextParent)?.name_gu || 'folder'}"` : 'Root'}`
        : renamed
          ? `Update folder "${cat.name_gu}" -> "${gu}"${styleChanged ? ` (${editIcon}, ${editColor})` : ''}`
          : `Update icon/colour for "${cat.name_gu}" (${editIcon}, ${editColor})`,
    });
    setEditingId(null);
  };

  const handleToggleActive = (cat: AdminCategory) => {
    const nextActive = cat.is_active !== 1;
    queueOp({
      type: 'update',
      id: cat.id,
      is_active: nextActive,
      summary: `${nextActive ? 'Show' : 'Hide'} filter "${cat.name_gu}"`,
    });
  };

  const handleMove = (visibleIdx: number, dir: -1 | 1) => {
    const nextVisibleIdx = visibleIdx + dir;
    if (nextVisibleIdx < 0 || nextVisibleIdx >= visibleFolders.length) return;
    const moved = visibleFolders[visibleIdx];
    const target = visibleFolders[nextVisibleIdx];
    const fullCopy = [...categories];
    const fromFull = fullCopy.findIndex((c) => c.id === moved.id);
    const toFull = fullCopy.findIndex((c) => c.id === target.id);
    if (fromFull < 0 || toFull < 0) return;
    const [removed] = fullCopy.splice(fromFull, 1);
    fullCopy.splice(toFull, 0, removed);
    queueOp({
      type: 'reorder',
      ordered_ids: fullCopy.map((c) => c.id),
      summary: `Move "${moved.name_gu}" ${dir === -1 ? 'up' : 'down'}`,
    });
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteCat) return;
    const cat = confirmDeleteCat;
    queueOp({
      type: 'delete',
      id: cat.id,
      summary: `Delete filter "${cat.name_gu}" (${cat.form_count + cat.draft_count} form link(s) detached; forms kept)`,
    });
    if (selectedId === cat.id) {
      const next = categories.find((c) => c.id !== cat.id);
      setSelectedId(next?.id ?? '');
      setMobileView('list');
    }
    setConfirmDeleteCat(null);
  };

  const handleToggleFormLink = (form: AdminFormWithCats, inSelected: boolean) => {
    if (!selectedCat) return;
    if (inSelected) {
      queueOp({
        type: 'remove_form',
        category_id: selectedCat.id,
        form_slug: form.slug,
        summary: `Remove "${form.title_gu}" from "${selectedCat.name_gu}"`,
      });
    } else {
      queueOp({
        type: 'add_form',
        category_id: selectedCat.id,
        form_slug: form.slug,
        summary: `Add "${form.title_gu}" to "${selectedCat.name_gu}"`,
      });
    }
  };

  const handleQueueUndo = (item: CategoryHistoryItem) => {
    if (queuedUndoIds.has(item.id) || item.undone_at) return;
    queueOp({
      type: 'undo',
      history_id: item.id,
      summary: `Undo: ${item.summary}`,
    });
  };

  const handleDiscard = () => {
    if (draftOps.length === 0) return;
    if (!window.confirm(`Discard all ${draftOps.length} unsaved change(s)?`)) return;
    setDraftOps([]);
    setSaveModalError('');
    setShowSaveModal(false);
    setEditingId(null);
    onBanner('Discarded all unsaved filter changes');
  };

  const handleCommitSave = async () => {
    if (draftOps.length === 0) return;
    setSaving(true);
    setSaveModalError('');
    try {
      const payloadOps = draftOps.map((op) => {
        if (op.type === 'create') {
          return { type: 'create', temp_id: op.temp_id, name_gu: op.name_gu, name_en: op.name_en, icon_name: op.icon_name, color_key: op.color_key, parent_id: op.parent_id };
        }
        if (op.type === 'update') {
          const out: Record<string, unknown> = { type: 'update', id: op.id, name_gu: op.name_gu, name_en: op.name_en, icon_name: op.icon_name, color_key: op.color_key, is_active: op.is_active };
          if (Object.prototype.hasOwnProperty.call(op, 'parent_id')) out.parent_id = op.parent_id;
          return out;
        }
        if (op.type === 'reorder') {
          return { type: 'reorder', ordered_ids: op.ordered_ids };
        }
        if (op.type === 'delete') {
          return { type: 'delete', id: op.id };
        }
        if (op.type === 'add_form') {
          return { type: 'add_form', category_id: op.category_id, form_slug: op.form_slug };
        }
        if (op.type === 'remove_form') {
          return { type: 'remove_form', category_id: op.category_id, form_slug: op.form_slug };
        }
        return { type: 'undo', history_id: op.history_id };
      });

      const res = await fetchJson<{ ok: boolean; applied: number }>(`${adminApi}/categories/batch-save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operations: payloadOps }),
      });

      setDraftOps([]);
      setShowSaveModal(false);
      onBanner(`Saved ${res.applied} filter change(s) live on Home, All Forms & Android!`);
      await loadAll(false);
    } catch (e) {
      // Atomic failure: keep draft completely intact!
      const msg = (e as Error).message;
      setSaveModalError(msg);
      onError(`Nothing was saved — your draft is kept safe. Error: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading && savedCats.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 flex items-center justify-center gap-2 text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-brand-blue" />
        <span>Loading form filters...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-28 lg:pb-6 min-w-0 max-w-full overflow-x-hidden">
      {/* Unsaved draft banner */}
      {draftOps.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            You have <strong>{draftOps.length} unsaved change(s)</strong>. Changes are NOT live on the website until you tap <strong>Save changes</strong>.
          </span>
        </div>
      )}

      {/* Main layout: 360px mobile = separate screens; lg+ desktop = side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start min-w-0">
        {/* SCREEN 1 (Mobile) / LEFT PANEL (Desktop): Filters List */}
        <section
          className={`rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3 min-w-0 ${
            mobileView === 'forms' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="space-y-2 pb-2 border-b border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-[#0a2540] font-exo truncate">
                  {currentParentId ? catById.get(currentParentId)?.name_gu || 'Subfolder' : `Folders (${visibleFolders.length})`}
                </h2>
                <p className="text-[11px] text-slate-500">
                  {currentParentId
                    ? 'Create subfolders inside this folder or add forms on the right.'
                    : 'Unlimited nesting: Folder → Folder → Folder → Form.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreate((v) => !v)}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-brand-blue px-3.5 text-xs font-bold text-white hover:bg-blue-800 cursor-pointer"
              >
                <FolderPlus className="w-4 h-4" />
                <span>{currentParentId ? 'Subfolder' : 'New Folder'}</span>
              </button>
            </div>

            {/* Breadcrumbs inside Folder Explorer */}
            {currentParentId && (
              <nav aria-label="Admin folder breadcrumbs" className="flex items-center gap-1 overflow-x-auto text-xs font-semibold text-slate-600 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setCurrentParentId(null);
                    setSelectedId(categories.find((c) => !c.parent_id)?.id ?? '');
                  }}
                  className="shrink-0 text-brand-blue hover:underline cursor-pointer"
                >
                  Root
                </button>
                {currentFolderBreadcrumbs.map((bc, i) => {
                  const isLast = i === currentFolderBreadcrumbs.length - 1;
                  return (
                    <span key={bc.id} className="inline-flex items-center gap-1 shrink-0">
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      {isLast ? (
                        <span className="font-extrabold text-[#c2410c]">{bc.name_gu}</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setCurrentParentId(bc.id);
                            setSelectedId(bc.id);
                          }}
                          className="text-brand-blue hover:underline cursor-pointer"
                        >
                          {bc.name_gu}
                        </button>
                      )}
                    </span>
                  );
                })}
              </nav>
            )}
          </div>

          {showCreate && (
            <form onSubmit={handleCreate} className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 space-y-2.5">
              <input
                type="text"
                required
                value={newNameGu}
                onChange={(e) => setNewNameGu(e.target.value)}
                placeholder="ગુજરાતી નામ (દા.ત. કોર્ટ ફોર્મ) *"
                className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue"
              />
              <input
                type="text"
                value={newNameEn}
                onChange={(e) => setNewNameEn(e.target.value)}
                placeholder="English name (optional)"
                className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-brand-blue"
              />
              <AppearancePicker
                icon={newIcon}
                color={newColor}
                previewLabel={newNameGu.trim()}
                onIconChange={setNewIcon}
                onColorChange={setNewColor}
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-11 rounded-xl bg-brand-orange text-xs font-bold text-white hover:bg-orange-700 cursor-pointer"
                >
                  Add to Draft
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5 lg:max-h-[600px] lg:overflow-y-auto lg:pr-0.5">
            {currentParentId && (
              <button
                type="button"
                onClick={() => {
                  const parentOfCur = catById.get(currentParentId)?.parent_id ?? null;
                  setCurrentParentId(parentOfCur);
                  if (parentOfCur) setSelectedId(parentOfCur);
                }}
                className="w-full min-h-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 text-xs font-bold text-slate-700 flex items-center gap-2 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to parent folder</span>
              </button>
            )}
            {visibleFolders.length === 0 && currentParentId && (
              <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50/40 p-3 text-center text-xs font-semibold text-slate-600">
                No subfolders inside here yet. Tap <strong>+ Subfolder</strong> to nest deeper, or add forms on the right.
              </div>
            )}
            {visibleFolders.map((cat, idx) => {
              const isSelected = selectedCat?.id === cat.id;
              const isEditing = editingId === cat.id;
              const isNewDraft = cat.id.startsWith('tmp-');
              const disallowedParents = isEditing ? getDescendantIds(cat.id) : new Set<string>();
              return (
                <div
                  key={cat.id}
                  className={`rounded-xl border p-3 transition min-w-0 ${
                    isSelected
                      ? 'border-brand-orange bg-orange-50/50 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={editGu}
                        onChange={(e) => setEditGu(e.target.value)}
                        className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                      <input
                        type="text"
                        value={editEn}
                        onChange={(e) => setEditEn(e.target.value)}
                        placeholder="English name (optional)"
                        className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                      />
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Parent folder (Move)</label>
                        <select
                          value={editParentId}
                          onChange={(e) => setEditParentId(e.target.value)}
                          className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                        >
                          <option value="">Root (Top-level)</option>
                          {categories
                            .filter((candidate) => !disallowedParents.has(candidate.id))
                            .map((candidate) => (
                              <option key={candidate.id} value={candidate.id}>
                                {candidate.name_gu}
                              </option>
                            ))}
                        </select>
                      </div>
                      <AppearancePicker
                        icon={editIcon}
                        color={editColor}
                        previewLabel={editGu.trim()}
                        onIconChange={setEditIcon}
                        onColorChange={setEditColor}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="min-h-11 rounded-xl border border-slate-300 bg-white text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRenameSave(cat)}
                          className="min-h-11 rounded-xl bg-brand-blue text-xs font-bold text-white cursor-pointer"
                        >
                          Apply Draft
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(cat.id);
                          setCurrentParentId(cat.id);
                          setMobileView('forms');
                        }}
                        className="w-full text-left flex items-center justify-between gap-2 min-h-11 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {(() => {
                            const CatIcon = resolveCategoryIcon(cat.icon_name);
                            return (
                              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${FOLDER_TILE_ORANGE_STYLE.iconBg} ${FOLDER_TILE_ORANGE_STYLE.iconText}`}>
                                <CatIcon className="w-5 h-5 stroke-[2]" />
                              </span>
                            );
                          })()}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-sm text-slate-900 break-words">{cat.name_gu}</span>
                              {isNewDraft && (
                                <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-brand-blue">
                                  NEW DRAFT
                                </span>
                              )}
                            </div>
                            {cat.name_en && <div className="text-xs text-slate-500 truncate">{cat.name_en}</div>}
                            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                              {cat.is_active === 0 ? (
                                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                  Hidden
                                </span>
                              ) : (cat.total_form_count ?? cat.form_count) === 0 ? (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                  Empty (auto-hidden)
                                </span>
                              ) : (
                                <span className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-bold text-green-700">
                                  Live
                                </span>
                              )}
                              <span className="text-[11px] font-semibold text-slate-600">
                                {(cat.child_folder_count ?? 0) > 0 ? `${cat.child_folder_count} sub • ` : ''}
                                {cat.total_form_count ?? cat.form_count} form{(cat.total_form_count ?? cat.form_count) === 1 ? '' : 's'}
                                {cat.draft_count > 0 ? ` (+${cat.draft_count} draft)` : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                      </button>

                      {/* 44px+ mobile-friendly action buttons */}
                      <div className="mt-2 pt-2 border-t border-slate-100 grid grid-cols-5 gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          aria-label={`Move ${cat.name_gu} up`}
                          className="min-h-11 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-brand-blue hover:text-brand-blue disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === visibleFolders.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          aria-label={`Move ${cat.name_gu} down`}
                          className="min-h-11 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-brand-blue hover:text-brand-blue disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleActive(cat)}
                          aria-label={cat.is_active === 1 ? `Hide ${cat.name_gu}` : `Show ${cat.name_gu}`}
                          className="min-h-11 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-brand-blue hover:text-brand-blue cursor-pointer"
                        >
                          {cat.is_active === 1 ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4 text-amber-700" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(cat.id);
                            setEditGu(cat.name_gu);
                            setEditEn(cat.name_en || '');
                            setEditIcon(normalizeCategoryIconKey(cat.icon_name));
                            setEditColor(resolveCategoryColor(cat.color_key).key);
                            setEditParentId(cat.parent_id ?? '');
                          }}
                          aria-label={`Edit ${cat.name_gu}`}
                          className="min-h-11 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:border-brand-blue hover:text-brand-blue cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCat(cat)}
                          aria-label={`Delete ${cat.name_gu}`}
                          className="min-h-11 rounded-lg border border-red-200 bg-white flex items-center justify-center text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* SCREEN 2 (Mobile) / RIGHT PANEL (Desktop): Forms in selected filter */}
        <section
          className={`rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3 min-w-0 ${
            mobileView === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Mobile Back Button */}
          <button
            type="button"
            onClick={() => setMobileView('list')}
            className="lg:hidden inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Filters
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="min-w-0">
              <h2 className="text-base font-extrabold text-[#0a2540] font-exo break-words">
                {selectedCat ? `Forms in: ${selectedCat.name_gu}` : 'Select a filter'}
              </h2>
              {selectedCat && (
                <p className="text-[11px] text-slate-500">
                  {selectedCat.is_active === 0 ? 'Hidden filter • ' : ''}
                  {selectedCat.form_count} live form{selectedCat.form_count === 1 ? '' : 's'} • Tap Add / Remove to queue draft changes.
                </p>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1 shrink-0">
              {(['all', 'in', 'out'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setMembershipFilter(mode)}
                  className={`min-h-10 rounded-lg px-2.5 text-xs font-bold cursor-pointer ${
                    membershipFilter === mode
                      ? 'bg-brand-blue text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {mode === 'all' ? 'All' : mode === 'in' ? 'In filter' : 'Not in'}
                </button>
              ))}
            </div>
          </div>

          {/* Search at top */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search forms by name, slug, code..."
              className="w-full min-h-11 rounded-xl border border-slate-300 bg-white pl-9 pr-10 text-sm outline-none focus:border-brand-blue"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 lg:max-h-[540px] lg:overflow-y-auto">
            {filteredForms.map((f) => {
              const inSelected = selectedCat ? f.categories.some((c) => c.id === selectedCat.id) : false;
              return (
                <div key={f.slug} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-start gap-1.5 flex-wrap">
                      <span className="font-semibold text-sm text-slate-900 break-words">{f.title_gu}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase shrink-0 ${
                          f.status === 'published'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 break-words">{f.title_en}</div>
                    <div className="flex flex-wrap gap-1">
                      {f.categories.length === 0 ? (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                          No filter (All Forms only)
                        </span>
                      ) : (
                        f.categories.map((c) => (
                          <span
                            key={c.id}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              c.is_active === 1
                                ? 'bg-blue-50 text-brand-blue border border-blue-200'
                                : 'bg-slate-100 text-slate-500 border border-slate-200'
                            }`}
                          >
                            {c.name_gu}
                            {c.is_active === 0 ? ' (hidden)' : ''}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                  {selectedCat && (
                    <button
                      type="button"
                      onClick={() => handleToggleFormLink(f, inSelected)}
                      className={`min-h-11 w-full sm:w-auto sm:min-w-[104px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold transition cursor-pointer ${
                        inSelected
                          ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {inSelected ? (
                        <>
                          <X className="w-4 h-4" /> Remove
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" /> Add
                        </>
                      )}
                    </button>
                  )}
                </div>
              );
            })}
            {filteredForms.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">No forms match this search.</p>
            )}
          </div>
        </section>
      </div>

      {/* HISTORY & UNDO (Undo also queues as draft and needs Save!) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3 min-w-0">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-brand-orange" />
            <h3 className="text-sm font-extrabold text-[#0a2540] font-exo">Filter Change History &amp; Undo</h3>
          </div>
          <span className="text-[11px] text-slate-500">Undo needs Save</span>
        </div>

        <div className="space-y-2 lg:hidden">
          {savedHistory.map((item) => {
            const isQueued = queuedUndoIds.has(item.id);
            return (
              <div key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                    {item.action}
                  </span>
                  <span className="text-[11px] text-slate-500">{item.created_at}</span>
                </div>
                <div className="font-medium text-slate-800 break-words">{item.summary}</div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate">{item.admin_email || item.admin_id}</span>
                  {item.action === 'UNDO' ? null : item.undone_at ? (
                    <span className="text-slate-400 font-semibold">Undone</span>
                  ) : isQueued ? (
                    <span className="text-amber-700 font-bold">Undo queued</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleQueueUndo(item)}
                      className="min-h-10 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> Undo
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {savedHistory.length === 0 && (
            <p className="py-4 text-center text-xs text-slate-500">No filter changes recorded yet.</p>
          )}
        </div>

        <div className="hidden lg:block overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-3 py-2">When</th>
                <th className="px-3 py-2">Admin</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Summary</th>
                <th className="px-3 py-2 text-right">Undo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {savedHistory.map((item) => {
                const isQueued = queuedUndoIds.has(item.id);
                return (
                  <tr key={item.id}>
                    <td className="px-3 py-2 whitespace-nowrap text-slate-500">{item.created_at}</td>
                    <td className="px-3 py-2 whitespace-nowrap font-medium text-slate-700">{item.admin_email || item.admin_id}</td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-700">{item.action}</span>
                    </td>
                    <td className="px-3 py-2 text-slate-800">{item.summary}</td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      {item.action === 'UNDO' ? (
                        <span className="text-slate-400">—</span>
                      ) : item.undone_at ? (
                        <span className="text-slate-400 font-semibold">Undone</span>
                      ) : isQueued ? (
                        <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">Undo queued</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleQueueUndo(item)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-[11px] font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue cursor-pointer"
                        >
                          <Undo2 className="w-3.5 h-3.5" /> Undo
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {savedHistory.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                    No filter changes recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* STICKY / FIXED BOTTOM SAVE BAR (always accessible on 360px phone & desktop) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur px-3 py-2.5 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:sticky lg:bottom-3 lg:rounded-2xl lg:border lg:px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-700 hidden sm:block">
            {draftOps.length === 0 ? (
              <span className="inline-flex items-center gap-1.5 text-green-700">
                <Check className="w-4 h-4" /> All changes saved
              </span>
            ) : (
              <span className="text-amber-800 font-bold">
                {draftOps.length} unsaved change{draftOps.length === 1 ? '' : 's'}
              </span>
            )}
          </div>
          <div className="grid grid-cols-[auto_1fr] sm:flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              disabled={draftOps.length === 0 || saving}
              onClick={handleDiscard}
              className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              <RotateCcw className="w-4 h-4" />
              Discard
            </button>
            <button
              type="button"
              disabled={draftOps.length === 0 || saving}
              onClick={() => {
                setSaveModalError('');
                setShowSaveModal(true);
              }}
              className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-5 text-xs sm:text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-40 cursor-pointer disabled:cursor-default"
            >
              <Save className="w-4 h-4" />
              Save changes{draftOps.length > 0 ? ` (${draftOps.length})` : ''}
            </button>
          </div>
        </div>
      </div>

      {/* PRE-SAVE SUMMARY MODAL */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl border border-slate-200 p-4 sm:p-5 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-[#0a2540] font-exo">
                  Review {draftOps.length} change{draftOps.length === 1 ? '' : 's'}
                </h3>
                <p className="text-xs text-slate-500">
                  Everything saves together. If anything fails, nothing changes and your draft stays intact.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveModal(false)}
                className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {saveModalError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                {saveModalError}
              </div>
            )}

            <ul className="divide-y divide-slate-100 overflow-y-auto text-xs text-slate-800 border border-slate-200 rounded-xl">
              {draftOps.map((op, i) => (
                <li key={i} className="px-3 py-2.5 flex items-start gap-2">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-blue-50 text-brand-blue font-bold flex items-center justify-center text-[10px]">
                    {i + 1}
                  </span>
                  <span className="break-words">{op.summary}</span>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowSaveModal(false)}
                className="min-h-11 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleCommitSave()}
                className="min-h-11 rounded-xl bg-green-600 hover:bg-green-700 text-sm font-bold text-white inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE FILTER MODAL */}
      {confirmDeleteCat && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-white shadow-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Delete folder &ldquo;{confirmDeleteCat.name_gu}&rdquo;?</h3>
                <p className="text-xs text-slate-600 mt-1">
                  Forms will <strong>never</strong> be deleted. Any direct subfolders inside this folder will move up one level safely.
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Forms will <strong>NOT</strong> be deleted — they stay safe under <strong>&ldquo;બધા ફોર્મ&rdquo; (All Forms)</strong>. This is queued as a draft until you tap Save changes.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteCat(null)}
                className="min-h-11 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-11 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-bold text-white cursor-pointer"
              >
                Delete (Draft)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
