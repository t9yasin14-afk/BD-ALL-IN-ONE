import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Website } from '../../types/directory';
import { AdminLayout } from './AdminLayout';

const EMPTY_FORM = {
  nameEn: '',
  nameBn: '',
  url: '',
  descriptionEn: '',
  descriptionBn: '',
  organizationEn: '',
  organizationBn: '',
  logoUrl: '',
  categoryId: 1,
  sector: 'government' as 'government' | 'private',
  verificationStatus: 'not_yet_verified' as
    | 'officially_verified'
    | 'not_yet_verified'
    | 'user_submitted'
    | 'temporarily_unavailable',
  officialSourceRef: '',
  isActive: true,
  isFeatured: false,
  division: '',
  district: '',
  keywords: '',
};

export function AdminWebsitesPage() {
  const { lang, categories, getToken, refreshBootstrap } = useApp();
  const [items, setItems] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterQ, setFilterQ] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState('');
  const [checkingId, setCheckingId] = useState<number | null>(null);

  const loadWebsites = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        setFeedback('Authentication session expired. Please sign in again.');
        return;
      }
      const res = await fetch('/api/admin/websites', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
      } else {
        setFeedback('Failed to load websites.');
      }
    } catch {
      setFeedback('Network error loading websites.');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadWebsites();
  }, [loadWebsites]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ?? 1 });
    setShowForm(true);
    setFeedback('');
  };

  const openEdit = (w: Website) => {
    setEditingId(w.id);
    setForm({
      nameEn: w.nameEn,
      nameBn: w.nameBn,
      url: w.url,
      descriptionEn: w.descriptionEn,
      descriptionBn: w.descriptionBn,
      organizationEn: w.organizationEn,
      organizationBn: w.organizationBn,
      logoUrl: w.logoUrl,
      categoryId: w.categoryId,
      sector: w.sector,
      verificationStatus: w.verificationStatus,
      officialSourceRef: w.officialSourceRef,
      isActive: w.isActive,
      isFeatured: w.isFeatured,
      division: w.division,
      district: w.district,
      keywords: w.keywords,
    });
    setShowForm(true);
    setFeedback('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    try {
      const token = await getToken();
      if (!token) return;

      const res = await fetch(
        editingId ? `/api/admin/websites/${editingId}` : '/api/admin/websites',
        {
          method: editingId ? 'PATCH' : 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ ...form, categoryId: Number(form.categoryId) }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback(data.error || 'Failed to save website.');
        return;
      }

      setShowForm(false);
      await loadWebsites();
      await refreshBootstrap();
      setFeedback(editingId ? 'Website updated.' : 'Website added.');
    } catch {
      setFeedback('Network error saving website.');
    }
  };

  const quickPatch = async (id: number, patch: Record<string, unknown>) => {
    setFeedback('');
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`/api/admin/websites/${id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFeedback(data.error || 'Failed to update website.');
        return;
      }
      await loadWebsites();
      await refreshBootstrap();
    } catch {
      setFeedback('Network error updating website.');
    }
  };

  const handleCheckLink = async (id: number) => {
    setCheckingId(id);
    setFeedback('');
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`/api/admin/websites/${id}/check-link`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback(
          `Link check: ${data.reachable ? 'Reachable' : 'Unreachable'} (HTTP ${data.statusCode || 'N/A'}, HTTPS: ${data.httpsSupported ? 'Yes' : 'No'}, Redirected: ${data.redirected ? 'Yes' : 'No'})`
        );
        await loadWebsites();
      } else {
        setFeedback(data.error || 'Link check failed.');
      }
    } catch {
      setFeedback('Network error checking website link.');
    } finally {
      setCheckingId(null);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    setFeedback('');
    try {
      const token = await getToken();
      if (!token) return;
      const res = await fetch(`/api/admin/websites/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setFeedback(`Deleted "${name}".`);
        await loadWebsites();
        await refreshBootstrap();
      } else {
        const data = await res.json().catch(() => ({}));
        setFeedback(data.error || `Failed to delete "${name}".`);
      }
    } catch {
      setFeedback(`Network error deleting "${name}".`);
    }
  };

  const visibleItems = items.filter((w) => {
    if (!filterQ.trim()) return true;
    const q = filterQ.toLowerCase();
    return (
      w.nameEn.toLowerCase().includes(q) ||
      w.nameBn.includes(filterQ) ||
      w.domain.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title={lang === 'bn' ? 'ওয়েবসাইট ব্যবস্থাপনা' : 'Website Management'}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <input
            type="search"
            value={filterQ}
            onChange={(e) => setFilterQ(e.target.value)}
            placeholder={lang === 'bn' ? 'ওয়েবসাইট খুঁজুন...' : 'Filter websites...'}
            className="h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg w-full sm:w-72"
          />
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'bn' ? 'নতুন ওয়েবসাইট যুক্ত করুন' : 'Add Website'}</span>
          </button>
        </div>

        {feedback && (
          <div className="p-3 rounded-lg bg-slate-900 text-white text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-slate-900">
              {editingId ? 'Edit Website' : 'Add New Website'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                aria-label="Name (English)"
                placeholder="Name (English)"
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                aria-label="Name (Bangla)"
                placeholder="Name (Bangla)"
                value={form.nameBn}
                onChange={(e) => setForm({ ...form, nameBn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="url"
                required
                aria-label="Website URL"
                placeholder="https://example.gov.bd"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                className="h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                aria-label="Logo URL"
                placeholder="Logo URL (optional)"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                aria-label="Organization (English)"
                placeholder="Organization (English)"
                value={form.organizationEn}
                onChange={(e) => setForm({ ...form, organizationEn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                aria-label="Organization (Bangla)"
                placeholder="Organization (Bangla)"
                value={form.organizationBn}
                onChange={(e) => setForm({ ...form, organizationBn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <select
                aria-label="Category"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
                className="h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
              <select
                aria-label="Sector"
                value={form.sector}
                onChange={(e) => setForm({ ...form, sector: e.target.value as 'government' | 'private' })}
                className="h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="government">Government</option>
                <option value="private">Private</option>
              </select>
              <select
                aria-label="Verification Status"
                value={form.verificationStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    verificationStatus: e.target.value as typeof form.verificationStatus,
                  })
                }
                className="h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="officially_verified">Officially Verified</option>
                <option value="not_yet_verified">Not Yet Verified</option>
                <option value="user_submitted">User Submitted</option>
                <option value="temporarily_unavailable">Temporarily Unavailable</option>
              </select>
              <input
                type="text"
                aria-label="Official Source Reference"
                placeholder="Official Source Reference (e.g. bangladesh.gov.bd)"
                value={form.officialSourceRef}
                onChange={(e) => setForm({ ...form, officialSourceRef: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <textarea
                required
                rows={2}
                aria-label="Description (English)"
                placeholder="Description (English)"
                value={form.descriptionEn}
                onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })}
                className="p-3 text-sm border border-slate-300 rounded-lg"
              />
              <textarea
                required
                rows={2}
                aria-label="Description (Bangla)"
                placeholder="Description (Bangla)"
                value={form.descriptionBn}
                onChange={(e) => setForm({ ...form, descriptionBn: e.target.value })}
                className="p-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>Active</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                />
                <span>Featured</span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-[#006A4E] rounded-lg"
              >
                Save Website
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-medium border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading websites...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Website</th>
                  <th className="px-4 py-3 font-semibold">Category & Sector</th>
                  <th className="px-4 py-3 font-semibold">Verification</th>
                  <th className="px-4 py-3 font-semibold">State</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleItems.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{w.nameEn}</div>
                      <div className="font-mono text-slate-500">{w.domain}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div>{w.category?.nameEn}</div>
                      <div className="capitalize text-slate-500">{w.sector}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`font-medium ${
                          w.verificationStatus === 'officially_verified'
                            ? 'text-[#006A4E]'
                            : w.verificationStatus === 'temporarily_unavailable'
                            ? 'text-[#D92638]'
                            : 'text-amber-700'
                        }`}
                      >
                        {w.verificationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        type="button"
                        onClick={() => quickPatch(w.id, { isActive: !w.isActive })}
                        className={`px-2 py-1 rounded border text-[11px] font-medium ${
                          w.isActive
                            ? 'border-emerald-300 text-[#006A4E]'
                            : 'border-slate-300 text-slate-500'
                        }`}
                      >
                        {w.isActive ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        type="button"
                        onClick={() => quickPatch(w.id, { isFeatured: !w.isFeatured })}
                        className={`px-2 py-1 rounded border text-[11px] font-medium ${
                          w.isFeatured
                            ? 'border-amber-300 text-amber-700'
                            : 'border-slate-200 text-slate-500'
                        }`}
                      >
                        {w.isFeatured ? 'Featured' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleCheckLink(w.id)}
                        disabled={checkingId === w.id}
                        className="px-2.5 py-1 border border-slate-200 rounded hover:bg-slate-100 inline-flex items-center gap-1"
                        title="Run live HTTP/HTTPS check"
                      >
                        <RefreshCw className="w-3 h-3" aria-hidden="true" />
                        <span>Check</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          quickPatch(w.id, {
                            verificationStatus:
                              w.verificationStatus === 'officially_verified'
                                ? 'not_yet_verified'
                                : 'officially_verified',
                          })
                        }
                        className="px-2.5 py-1 border border-slate-200 rounded hover:bg-slate-100 inline-flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3 h-3 text-[#006A4E]" aria-hidden="true" />
                        <span>
                          {w.verificationStatus === 'officially_verified' ? 'Unverify' : 'Verify'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(w)}
                        className="px-2.5 py-1 border border-slate-200 rounded hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(w.id, w.nameEn)}
                        aria-label={`Delete ${w.nameEn}`}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded inline-flex items-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
