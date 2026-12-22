import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FolderPlus,
  History,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';

interface AdminCategory {
  id: string;
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  sort_order: number;
  is_active: number;
  form_count: number;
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
  undone_at: string | null;
  created_at: string;
}

interface Props {
  adminApi: string;
  fetchJson: <T>(url: string, init?: RequestInit) => Promise<T>;
  onBanner: (msg: string) => void;
  onError: (msg: string) => void;
}

export function AdminFiltersManager({ adminApi, fetchJson, onBanner, onError }: Props) {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [forms, setForms] = useState<AdminFormWithCats[]>([]);
  const [history, setHistory] = useState<CategoryHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [selectedId, setSelectedId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [membershipFilter, setMembershipFilter] = useState<'all' | 'in' | 'out'>('all');

  const [newNameGu, setNewNameGu] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editGu, setEditGu] = useState('');
  const [editEn, setEditEn] = useState('');

  const loadAll = async (preserveSelected = true) => {
    setLoading(true);
    try {
      const [cRes, fRes, hRes] = await Promise.all([
        fetchJson<{ categories: AdminCategory[] }>(`${adminApi}/categories`),
        fetchJson<{ forms: AdminFormWithCats[] }>(`${adminApi}/forms-with-categories`),
        fetchJson<{ history: CategoryHistoryItem[] }>(`${adminApi}/categories/history`),
      ]);
      setCategories(cRes.categories);
      setForms(fRes.forms);
      setHistory(hRes.history);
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

  const selectedCat = useMemo(
    () => categories.find((c) => c.id === selectedId) ?? null,
    [categories, selectedId],
  );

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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameGu.trim()) return onError('Gujarati filter name is required');
    setBusy(true);
    try {
      const res = await fetchJson<{ category: AdminCategory }>(`${adminApi}/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name_gu: newNameGu.trim(), name_en: newNameEn.trim() }),
      });
      setNewNameGu('');
      setNewNameEn('');
      setShowCreate(false);
      onBanner(`Created filter "${res.category.name_gu}"`);
      await loadAll(false);
      setSelectedId(res.category.id);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleRename = async (id: string) => {
    if (!editGu.trim()) return onError('Gujarati filter name cannot be empty');
    setBusy(true);
    try {
      await fetchJson(`${adminApi}/categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name_gu: editGu.trim(), name_en: editEn.trim() }),
      });
      setEditingId(null);
      onBanner('Filter renamed');
      await loadAll(true);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleActive = async (cat: AdminCategory) => {
    setBusy(true);
    try {
      await fetchJson(`${adminApi}/categories/${cat.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: cat.is_active !== 1 }),
      });
      onBanner(cat.is_active === 1 ? `Hidden "${cat.name_gu}" from users` : `Visible "${cat.name_gu}" to users`);
      await loadAll(true);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= categories.length) return;
    const copy = [...categories];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setBusy(true);
    try {
      await fetchJson(`${adminApi}/categories/reorder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ordered_ids: copy.map((c) => c.id) }),
      });
      onBanner('Updated filter display order');
      await loadAll(true);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (cat: AdminCategory) => {
    if (
      !window.confirm(
        `Delete filter "${cat.name_gu}"?\n\nForms will NOT be deleted — they stay safe under "બધા ફોર્મ" (All Forms). You can undo this from History.`,
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      await fetchJson(`${adminApi}/categories/${cat.id}`, { method: 'DELETE' });
      onBanner(`Deleted filter "${cat.name_gu}" (forms kept safe)`);
      await loadAll(false);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleToggleFormLink = async (formSlug: string, currentlyLinked: boolean) => {
    if (!selectedCat) return;
    setBusy(true);
    try {
      if (currentlyLinked) {
        await fetchJson(`${adminApi}/categories/${selectedCat.id}/forms/${encodeURIComponent(formSlug)}`, {
          method: 'DELETE',
        });
        onBanner(`Removed "${formSlug}" from "${selectedCat.name_gu}"`);
      } else {
        await fetchJson(`${adminApi}/categories/${selectedCat.id}/forms`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ form_slug: formSlug }),
        });
        onBanner(`Added "${formSlug}" to "${selectedCat.name_gu}"`);
      }
      await loadAll(true);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleUndo = async (item: CategoryHistoryItem) => {
    setBusy(true);
    try {
      await fetchJson(`${adminApi}/categories/history/${item.id}/undo`, { method: 'POST' });
      onBanner(`Undid: ${item.summary}`);
      await loadAll(true);
    } catch (e) {
      onError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading && categories.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 flex items-center justify-center gap-2 text-slate-600">
        <Loader2 className="w-5 h-5 animate-spin text-brand-blue" />
        <span>Loading form filters...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5 items-start">
        {/* LEFT: Filters List & Create */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-[#0a2540] font-exo">Filters / Categories</h2>
              <p className="text-[11px] text-slate-500">Empty or hidden filters stay hidden from users.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-blue px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-800 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              New
            </button>
          </div>

          {showCreate && (
            <form onSubmit={handleCreate} className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 space-y-2">
              <input
                type="text"
                required
                value={newNameGu}
                onChange={(e) => setNewNameGu(e.target.value)}
                placeholder="ગુજરાતી નામ (દા.ત. કોર્ટ ફોર્મ) *"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
              <input
                type="text"
                value={newNameEn}
                onChange={(e) => setNewNameEn(e.target.value)}
                placeholder="English name (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-blue"
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-brand-orange px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-50 cursor-pointer"
                >
                  Create Filter
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-0.5">
            {categories.map((cat, idx) => {
              const isSelected = cat.id === selectedId;
              const isEditing = editingId === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => !isEditing && setSelectedId(cat.id)}
                  className={`rounded-xl border p-2.5 transition cursor-pointer ${
                    isSelected
                      ? 'border-brand-blue bg-blue-50/70 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={editGu}
                        onChange={(e) => setEditGu(e.target.value)}
                        className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
                      />
                      <input
                        type="text"
                        value={editEn}
                        onChange={(e) => setEditEn(e.target.value)}
                        placeholder="English name (optional)"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                      <div className="flex gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded border border-slate-300 px-2 py-1 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleRename(cat.id)}
                          className="rounded bg-brand-blue px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 truncate">{cat.name_gu}</div>
                          {cat.name_en && <div className="text-[11px] text-slate-500 truncate">{cat.name_en}</div>}
                        </div>
                        <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-700">
                          {cat.form_count}
                          {cat.draft_count > 0 ? ` (+${cat.draft_count} draft)` : ''}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          {cat.is_active === 0 ? (
                            <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                              Hidden
                            </span>
                          ) : cat.form_count === 0 ? (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              Empty (auto-hidden)
                            </span>
                          ) : (
                            <span className="rounded bg-green-100 px-1.5 py-0.5 text-[10px] font-bold text-green-700">
                              Live
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            disabled={busy || idx === 0}
                            onClick={() => void handleMove(idx, -1)}
                            title="Move up"
                            className="p-1 text-slate-500 hover:text-brand-blue disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busy || idx === categories.length - 1}
                            onClick={() => void handleMove(idx, 1)}
                            title="Move down"
                            className="p-1 text-slate-500 hover:text-brand-blue disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleActive(cat)}
                            title={cat.is_active === 1 ? 'Hide filter' : 'Show filter'}
                            className="p-1 text-slate-500 hover:text-brand-blue cursor-pointer"
                          >
                            {cat.is_active === 1 ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              setEditingId(cat.id);
                              setEditGu(cat.name_gu);
                              setEditEn(cat.name_en || '');
                            }}
                            title="Rename filter"
                            className="p-1 text-slate-500 hover:text-brand-blue cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleDelete(cat)}
                            title="Delete filter (keeps forms)"
                            className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* RIGHT: Forms picker for selected filter */}
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-[#0a2540] font-exo">
                {selectedCat ? `Forms in: ${selectedCat.name_gu}` : 'Select a filter'}
              </h2>
              {selectedCat && (
                <p className="text-[11px] text-slate-500">
                  Slug: <code>{selectedCat.slug}</code> • A form can belong to multiple filters. Drafts never show publicly.
                </p>
              )}
            </div>
            <div className="flex gap-1">
              {(['all', 'in', 'out'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setMembershipFilter(mode)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                    membershipFilter === mode
                      ? 'bg-brand-blue text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {mode === 'all' ? 'All' : mode === 'in' ? 'In filter' : 'Not in filter'}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search all forms by Gujarati/English title, slug, or code..."
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-8 py-2 text-sm outline-none focus:border-brand-blue"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {filteredForms.map((f) => {
              const inSelected = selectedCat ? f.categories.some((c) => c.id === selectedCat.id) : false;
              return (
                <div key={f.slug} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-slate-900">{f.title_gu}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          f.status === 'published'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {f.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">{f.title_en}</div>
                    <div className="flex flex-wrap gap-1">
                      {f.categories.length === 0 ? (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                          No filter (shown under બધા ફોર્મ)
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
                      disabled={busy}
                      onClick={() => void handleToggleFormLink(f.slug, inSelected)}
                      className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                        inSelected
                          ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {inSelected ? (
                        <>
                          <X className="w-3.5 h-3.5" /> Remove
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Add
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

      {/* HISTORY & UNDO */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <History className="w-4 h-4 text-brand-orange" />
          <h3 className="text-sm font-extrabold text-[#0a2540] font-exo">Filter Change History &amp; Undo</h3>
        </div>
        <div className="overflow-x-auto max-h-72 overflow-y-auto">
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
              {history.map((item) => (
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
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleUndo(item)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue cursor-pointer disabled:opacity-40"
                      >
                        <Undo2 className="w-3 h-3" /> Undo
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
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
    </div>
  );
}
