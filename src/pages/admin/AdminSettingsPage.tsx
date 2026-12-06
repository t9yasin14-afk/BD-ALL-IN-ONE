import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { HomepageSectionConfig, SiteSettings } from '../../types/directory';
import { OFFICIAL_LOGO_URL } from '../../components/OfficialLogo';
import { AdminLayout } from './AdminLayout';

export function AdminSettingsPage() {
  const { lang, settings, bootLoading, getToken, refreshBootstrap } = useApp();
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (settings) {
      setForm(JSON.parse(JSON.stringify(settings)));
    }
  }, [settings]);

  if (!form) {
    return (
      <AdminLayout title="Settings">
        {bootLoading ? (
          <div className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
        ) : (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-5 text-sm">
            Unable to load site settings.
          </div>
        )}
      </AdminLayout>
    );
  }

  const toggleSection = (key: string) => {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        homepage_sections: prev.homepage_sections.map((s) =>
          s.key === key ? { ...s, enabled: !s.enabled } : s
        ),
      };
    });
  };

  const updateSectionOrder = (key: string, order: number) => {
    setForm((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        homepage_sections: prev.homepage_sections.map((s) =>
          s.key === key ? { ...s, order } : s
        ),
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError('');
    try {
      const token = await getToken();
      if (!token) {
        setError('Authentication session expired. Please sign in again.');
        return;
      }
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        await refreshBootstrap();
        setSaved(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to save site settings.');
      }
    } catch {
      setError('Network error saving site settings.');
    } finally {
      setSaving(false);
    }
  };

  const sortedSections: HomepageSectionConfig[] = [...(form.homepage_sections ?? [])].sort(
    (a, b) => a.order - b.order
  );

  return (
    <AdminLayout title={lang === 'bn' ? 'সাইট সেটিংস' : 'Site Settings'}>
      <form onSubmit={handleSave} className="space-y-8">
        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
            {error}
          </div>
        )}
        {saved && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#006A4E]" aria-hidden="true" />
            <span>Site settings saved and applied.</span>
          </div>
        )}

        {/* Branding & Logo */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            Branding, Logo & Tagline
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-site-name" className="block text-xs font-medium text-slate-700 mb-1">Site Name</label>
              <input
                id="settings-site-name"
                type="text"
                value={form.site_name}
                onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="settings-tagline-bn" className="block text-xs font-medium text-slate-700 mb-1">
                Tagline (Bangla)
              </label>
              <input
                id="settings-tagline-bn"
                type="text"
                value={form.tagline_bn}
                onChange={(e) => setForm({ ...form, tagline_bn: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="settings-tagline-en" className="block text-xs font-medium text-slate-700 mb-1">
                Tagline (English)
              </label>
              <input
                id="settings-tagline-en"
                type="text"
                value={form.tagline_en}
                onChange={(e) => setForm({ ...form, tagline_en: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="settings-default-lang" className="block text-xs font-medium text-slate-700 mb-1">
                Default Language
              </label>
              <select
                id="settings-default-lang"
                value={form.default_language}
                onChange={(e) =>
                  setForm({ ...form, default_language: e.target.value as 'en' | 'bn' })
                }
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="en">English</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="settings-logo-url" className="block text-xs font-medium text-slate-700 mb-1">
                Logo Image Path
              </label>
              <div className="flex gap-2">
                <input
                  id="settings-logo-url"
                  type="text"
                  value={form.logo_url}
                  onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  className="flex-1 h-10 px-3 text-sm font-mono border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, logo_url: OFFICIAL_LOGO_URL })}
                  className="px-3 text-xs font-medium border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Restore Official Logo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & SEO */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">Contact & SEO</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-contact-email" className="block text-xs font-medium text-slate-700 mb-1">
                Contact Email
              </label>
              <input
                id="settings-contact-email"
                type="email"
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="settings-contact-address" className="block text-xs font-medium text-slate-700 mb-1">
                Address (English)
              </label>
              <input
                id="settings-contact-address"
                type="text"
                value={form.contact_address_en}
                onChange={(e) => setForm({ ...form, contact_address_en: e.target.value })}
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="settings-seo-title" className="block text-xs font-medium text-slate-700 mb-1">
                SEO Meta Title
              </label>
              <input
                id="settings-seo-title"
                type="text"
                value={form.seo?.metaTitle || ''}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, metaTitle: e.target.value } })
                }
                className="w-full h-10 px-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="settings-seo-desc" className="block text-xs font-medium text-slate-700 mb-1">
                SEO Meta Description
              </label>
              <textarea
                id="settings-seo-desc"
                rows={2}
                value={form.seo?.metaDescription || ''}
                onChange={(e) =>
                  setForm({ ...form, seo: { ...form.seo, metaDescription: e.target.value } })
                }
                className="w-full p-3 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </section>

        {/* Manage Homepage Sections */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            Homepage Sections Configuration
          </h2>
          <div className="divide-y divide-slate-100">
            {sortedSections.map((sec) => (
              <div
                key={sec.key}
                className="py-2.5 flex items-center justify-between gap-4 text-sm"
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={() => toggleSection(sec.key)}
                  />
                  <span className="font-medium text-slate-900">{sec.titleEn}</span>
                  <span className="text-xs text-slate-500">({sec.titleBn})</span>
                </label>
                <div className="flex items-center gap-2">
                  <label htmlFor={`section-order-${sec.key}`} className="text-xs text-slate-500">
                    Order
                  </label>
                  <input
                    id={`section-order-${sec.key}`}
                    type="number"
                    aria-label={`Order for ${sec.titleEn}`}
                    value={sec.order}
                    onChange={(e) => updateSectionOrder(sec.key, Number(e.target.value))}
                    className="w-16 h-8 px-2 text-xs font-mono border border-slate-300 rounded"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg"
        >
          {saving ? 'Saving...' : 'Save Site Settings'}
        </button>
      </form>
    </AdminLayout>
  );
}
