import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe, MapPin, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchWebsitesList } from '../lib/directoryClient';
import type { Website } from '../types/directory';
import { CategoryIcon } from '../components/CategoryIcon';
import { OfficialLogo } from '../components/OfficialLogo';
import { SearchBar } from '../components/SearchBar';
import { WebsiteCard } from '../components/WebsiteCard';

export function HomePage() {
  const { lang, t, settings, categories, stats } = useApp();
  const [websites, setWebsites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDirectory = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchWebsitesList({ limit: 100, sort: 'popular' }, signal);
      if (!signal?.aborted) {
        setWebsites(data.items ?? []);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      console.error('Homepage website directory fetch failed:', err);
      if (!signal?.aborted) {
        setError(
          lang === 'bn'
            ? 'এই মুহূর্তে ওয়েবসাইট তালিকা লোড করা যাচ্ছে না।'
            : 'Unable to load websites at the moment.'
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [lang]);

  useEffect(() => {
    const controller = new AbortController();
    loadDirectory(controller.signal);
    return () => {
      controller.abort();
    };
  }, [loadDirectory]);

  const enabledSections = useMemo(() => {
    const list = settings?.homepage_sections ?? [];
    return [...list].filter((s) => s.enabled).sort((a, b) => a.order - b.order);
  }, [settings]);

  const getSectionItems = (key: string): { items: Website[]; viewAllTo: string } => {
    switch (key) {
      case 'popular':
        return {
          items: websites.filter((w) => w.isFeatured).slice(0, 6),
          viewAllTo: '/websites',
        };
      case 'essential':
        return {
          items: websites.slice(0, 6),
          viewAllTo: '/websites',
        };
      case 'government':
        return {
          items: websites.filter((w) => w.sector === 'government').slice(0, 6),
          viewAllTo: '/government',
        };
      case 'private':
        return {
          items: websites.filter((w) => w.sector === 'private').slice(0, 6),
          viewAllTo: '/private',
        };
      case 'recent':
        return {
          items: [...websites]
            .filter((w) => w.verificationStatus === 'officially_verified')
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 6),
          viewAllTo: '/recent',
        };
      case 'districts':
        return {
          items: websites.filter((w) => w.category?.slug === 'districts').slice(0, 6),
          viewAllTo: '/districts',
        };
      default:
        return {
          items: websites.filter((w) => w.category?.slug === key).slice(0, 6),
          viewAllTo: `/categories/${key}`,
        };
    }
  };

  const quickQueries =
    lang === 'bn'
      ? ['পাসপোর্ট', 'এনআইডি', 'শিক্ষা বোর্ড', 'বিআরটিএ', 'রেলওয়ে', 'ভূমি সেবা']
      : ['e-Passport', 'NID', 'Education Board', 'BRTA', 'Railway', 'Land Service'];

  return (
    <div className="space-y-8">
      {/* Hero Section with Real Bangladesh Padma Bridge Photograph */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#05231A]">
        <img
          src="/assets/photos/padma-bridge.jpg"
          alt="Padma Bridge over the Padma River, Bangladesh"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#04241B]/92 via-[#04241B]/82 to-[#04241B]/60"
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="xl:col-span-8">
              <p className="text-xs sm:text-sm font-semibold text-emerald-200 mb-2">
                {lang === 'bn'
                  ? settings?.tagline_bn || t.tagline
                  : settings?.tagline_en || t.tagline}
              </p>

              <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white tracking-tight text-balance">
                {t.hero.heading}
              </h1>

              <p className="mt-3 text-sm sm:text-base text-slate-100/90 max-w-2xl leading-relaxed">
                {t.hero.description}
              </p>

              <div className="mt-6 max-w-2xl">
                <SearchBar size="lg" />

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-200">
                  <span className="font-medium text-emerald-100">{t.hero.quickLabel}</span>
                  {quickQueries.map((q) => (
                    <Link
                      key={q}
                      to={`/search?q=${encodeURIComponent(q)}`}
                      className="text-white hover:text-emerald-200 underline-offset-2 hover:underline font-medium"
                    >
                      {q}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Official User-Uploaded Logo Card */}
            <div className="xl:col-span-4 flex flex-col items-center justify-center bg-white/95 rounded-xl p-6 border border-white/40">
              <OfficialLogo className="h-36 sm:h-40 w-auto" />
              <p className="mt-3 font-display font-bold text-base text-slate-900 tracking-tight">
                {settings?.site_name || 'BD ALL IN ONE'}
              </p>
            </div>
          </div>

          {/* Honest Catalog Totals Row */}
          {stats && (
            <div className="mt-7 pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-white">
              <div>
                <div className="font-mono text-xl font-bold tabular-nums">
                  {stats.totalWebsites}
                </div>
                <div className="text-xs text-slate-200 mt-0.5">{t.stats.total}</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-emerald-300 tabular-nums">
                  {stats.governmentWebsites}
                </div>
                <div className="text-xs text-slate-200 mt-0.5">{t.stats.government}</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold tabular-nums">
                  {stats.privateWebsites}
                </div>
                <div className="text-xs text-slate-200 mt-0.5">{t.stats.private}</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-red-300 tabular-nums">
                  {stats.totalCategories}
                </div>
                <div className="text-xs text-slate-200 mt-0.5">{t.stats.categories}</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Categories Grid */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display font-bold text-xl text-slate-900">
            {t.nav.categories}
          </h2>
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:underline whitespace-nowrap"
          >
            <span>{t.common.viewAll}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="group bg-white/95 border border-slate-200 rounded-xl p-4 hover:border-[#006A4E]/50 transition-colors flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-lg bg-[#006A4E]/10 text-[#006A4E] flex items-center justify-center shrink-0">
                  <CategoryIcon name={cat.icon} className="w-4 h-4" />
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {cat.websiteCount ?? 0}
                </span>
              </div>
              <div className="mt-3">
                <h3 className="font-display font-semibold text-sm text-slate-900 group-hover:text-[#006A4E] transition-colors">
                  {lang === 'bn' ? cat.nameBn : cat.nameEn}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {lang === 'bn' ? cat.nameEn : cat.nameBn}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* District Portals Callout with Real Jatiya Sangsad Photograph */}
      <section className="relative overflow-hidden bg-white/95 border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src="/assets/photos/jatiya-sangsad.jpg"
            alt="Jatiya Sangsad Bhaban, Dhaka, Bangladesh"
            className="w-20 h-16 rounded-lg object-cover border border-slate-200 shrink-0 hidden sm:block"
          />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D92638] mb-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'বিভাগ ও জেলা পোর্টাল' : 'Divisions & Districts'}</span>
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
              {lang === 'bn'
                ? 'বাংলাদেশের ৮ বিভাগ ও ৬৪ জেলার সরকারি পোর্টাল'
                : 'Explore 8 Divisions & 64 Districts of Bangladesh'}
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {lang === 'bn'
                ? 'জেলা প্রশাসন, উপজেলা পোর্টাল এবং স্থানীয় সরকারি সেবাসমূহ সরাসরি দেখুন।'
                : 'Access official district administration websites, upazila portals, and local citizen services.'}
            </p>
          </div>
        </div>
        <Link
          to="/districts"
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          {lang === 'bn' ? 'জেলা ডিরেক্টরি দেখুন' : 'Browse District Directory'}
        </Link>
      </section>

      {/* Dynamic Directory Sections */}
      <div className="space-y-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-900 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="text-sm font-medium">{error}</div>
            <button
              type="button"
              onClick={() => loadDirectory()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white border border-red-300 text-red-800 rounded-lg hover:bg-red-100 self-start sm:self-auto shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}</span>
            </button>
          </div>
        ) : websites.length === 0 ? (
          <div className="bg-white/95 border border-slate-200 rounded-xl p-10 text-center">
            <Globe className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
            <h2 className="font-display font-semibold text-lg text-slate-900">
              {lang === 'bn'
                ? 'ডিরেক্টরিতে এখনও কোনো ওয়েবসাইট নেই'
                : 'No websites in the directory yet'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
              {lang === 'bn'
                ? 'ডিরেক্টরি ডেটাবেস বর্তমানে খালি রয়েছে। অনুগ্রহ করে পরে আবার দেখুন।'
                : 'The public website directory currently has no published entries.'}
            </p>
          </div>
        ) : (
          enabledSections.map((section) => {
            const { items, viewAllTo } = getSectionItems(section.key);
            if (items.length === 0) return null;

            return (
              <section key={section.key}>
                <div className="flex items-center justify-between gap-4 mb-4 pb-2.5 border-b border-slate-200">
                  <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                    {lang === 'bn' ? section.titleBn : section.titleEn}
                  </h2>
                  <Link
                    to={viewAllTo}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>{t.common.viewAll}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((site) => (
                    <WebsiteCard key={`${section.key}-${site.id}`} website={site} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
