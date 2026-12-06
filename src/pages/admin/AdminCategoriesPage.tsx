import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Category, Subcategory } from '../../types/directory';
import { AdminLayout } from './AdminLayout';

export function AdminCategoriesPage() {
  const { lang, getToken, refreshBootstrap } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [catForm, setCatForm] = useState({
    nameEn: '',
    nameBn: '',
    descriptionEn: '',
    descriptionBn: '',
    icon: 'Globe',
    sortOrder: 0,
  });
  const [subForm, setSubForm] = useState({ categoryId: 0, nameEn: '', nameBn: '' });
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    try {
      const token = await getToken();
      if (!token) {
        setNotice('Authentication session expired. Please sign in again.');
        return;
      }
      const res = await fetch('/api/admin/categories', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories ?? []);
        setSubcategories(data.subcategories ?? []);
        if (data.categories?.[0]) {
          setSubForm((s) => (s.categoryId ? s : { ...s, categoryId: data.categories[0].id }));
        }
      } else {
        setNotice('Failed to load categories.');
      }
    } catch {
      setNotice('Network error loading categories.');
    }
  }, [getToken]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCat = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(catForm),
    });
    if (res.ok) {
      setCatForm({ nameEn: '', nameBn: '', descriptionEn: '', descriptionBn: '', icon: 'Globe', sortOrder: 0 });
      await loadData();
      await refreshBootstrap();
      setNotice('Category added.');
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error || 'Could not create category.');
    }
  };

  const handleCreateSub = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const token = await getToken();
    if (!token) return;
    const res = await fetch('/api/admin/subcategories', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...subForm, categoryId: Number(subForm.categoryId) }),
    });
    if (res.ok) {
      setSubForm((s) => ({ ...s, nameEn: '', nameBn: '' }));
      await loadData();
      await refreshBootstrap();
      setNotice('Subcategory added.');
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error || 'Could not create subcategory.');
    }
  };

  const handleUpdateSort = async (cat: Category, nextSort: number) => {
    setNotice('');
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sortOrder: nextSort }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error || 'Could not update category order.');
      return;
    }
    await loadData();
    await refreshBootstrap();
  };

  const handleDeleteCat = async (id: number) => {
    setNotice('');
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setNotice(data.error || 'Could not delete category.');
      return;
    }
    await loadData();
    await refreshBootstrap();
    setNotice('Category removed.');
  };

  const handleDeleteSub = async (id: number) => {
    setNotice('');
    const token = await getToken();
    if (!token) return;
    const res = await fetch(`/api/admin/subcategories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(data.error || 'Could not delete subcategory.');
      return;
    }
    await loadData();
    await refreshBootstrap();
  };

  return (
    <AdminLayout title={lang === 'bn' ? 'ক্যাটাগরি ব্যবস্থাপনা' : 'Category Management'}>
      <div className="space-y-8">
        {notice && (
          <div className="p-3 rounded-lg bg-slate-900 text-white text-xs">{notice}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateCat}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display font-bold text-base text-slate-900">
              {lang === 'bn' ? 'নতুন ক্যাটাগরি যোগ করুন' : 'Add Category'}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                aria-label="Category Name (English)"
                placeholder="Name (English)"
                value={catForm.nameEn}
                onChange={(e) => setCatForm({ ...catForm, nameEn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                aria-label="Category Name (Bangla)"
                placeholder="Name (Bangla)"
                value={catForm.nameBn}
                onChange={(e) => setCatForm({ ...catForm, nameBn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                aria-label="Category Icon"
                placeholder="Icon (e.g. Landmark, Globe)"
                value={catForm.icon}
                onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="number"
                aria-label="Category Sort Order"
                placeholder="Sort Order"
                value={catForm.sortOrder}
                onChange={(e) => setCatForm({ ...catForm, sortOrder: Number(e.target.value) })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#006A4E] rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Create Category</span>
            </button>
          </form>

          <form
            onSubmit={handleCreateSub}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-display font-bold text-base text-slate-900">
              {lang === 'bn' ? 'সাব-ক্যাটাগরি যোগ করুন' : 'Add Subcategory'}
            </h2>
            <select
              aria-label="Parent Category"
              value={subForm.categoryId}
              onChange={(e) => setSubForm({ ...subForm, categoryId: Number(e.target.value) })}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameEn}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                aria-label="Subcategory Name (English)"
                placeholder="Subcategory (English)"
                value={subForm.nameEn}
                onChange={(e) => setSubForm({ ...subForm, nameEn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
              <input
                type="text"
                required
                aria-label="Subcategory Name (Bangla)"
                placeholder="Subcategory (Bangla)"
                value={subForm.nameBn}
                onChange={(e) => setSubForm({ ...subForm, nameBn: e.target.value })}
                className="h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#006A4E] rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Create Subcategory</span>
            </button>
          </form>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {categories.map((cat) => {
            const subs = subcategories.filter((s) => s.categoryId === cat.id);
            return (
              <div key={cat.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-sm text-slate-900">
                    {cat.nameEn} <span className="text-slate-500">({cat.nameBn})</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Icon: <span className="font-mono">{cat.icon}</span> · Order:{' '}
                    <span className="font-mono">{cat.sortOrder}</span>
                  </div>
                  {subs.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {subs.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-slate-100 px-2 py-0.5 rounded"
                        >
                          <span>{s.nameEn}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteSub(s.id)}
                            aria-label={`Delete ${s.nameEn}`}
                            className="text-red-600 hover:text-red-800"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUpdateSort(cat, cat.sortOrder - 1)}
                    className="px-2.5 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50"
                  >
                    Move Up
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateSort(cat, cat.sortOrder + 1)}
                    className="px-2.5 py-1 text-xs border border-slate-200 rounded hover:bg-slate-50"
                  >
                    Move Down
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCat(cat.id)}
                    aria-label={`Delete ${cat.nameEn}`}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
