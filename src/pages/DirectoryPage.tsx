import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { RotateCcw, SearchX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchWebsitesList } from '../lib/directoryClient';
import type { Website } from '../types/directory';
import { SearchBar } from '../components/SearchBar';
import { WebsiteCard } from '../components/WebsiteCard';

interface DirectoryPageProps {
  mode: 'all' | 'government' | 'private' | 'popular' | 'recent' | 'search' | 'category';
}

export function DirectoryPage({ mode }: DirectoryPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, t, categories, subcategories } = useApp();

  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [categorySlug, setCategorySlug] = useState(
    mode === 'category' && slug ? slug : searchParams.get('category') || ''
  );
  const [subcategorySlug, setSubcategorySlug] = useState(searchParams.get('subcategory') || '');
  const [sector, setSector] = useState(
    mode === 'government'
      ? 'government'
      : mode === 'private'
      ? 'private'
      : searchParams.get('sector') || ''
  );
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');
  const [sort, setSort] = useState(
    mode === 'recent' ? 'recent' : mode === 'popular' ? 'popular' : searchParams.get('sort') || 'popular'
  );
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<Website[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    if (mode === 'category' && slug) {
      setCategorySlug(slug);
      setSubcategorySlug(searchParams.get('subcategory') || '');
      setSector(searchParams.get('sector') || '');
      setVerifiedOnly(searchParams.get('verifiedOnly') === 'true');
      setSort(searchParams.get('sort') || 'popular');
      setPage(1);
    } else if (mode === 'government') {
      setSector('government');
      setCategorySlug(searchParams.get('category') || '');
      setSubcategorySlug('');
      setVerifiedOnly(searchParams.get('verifiedOnly') === 'true');
      setSort(searchParams.get('sort') || 'popular');
      setPage(1);
    } else if (mode === 'private') {
      setSector('private');
      setCategorySlug(searchParams.get('category') || '');
      setSubcategorySlug('');
      setVerifiedOnly(searchParams.get('verifiedOnly') === 'true');
      setSort(searchParams.get('sort') || 'popular');
      setPage(1);
    } else if (mode === 'popular') {
      setSector('');
      setCategorySlug('');
      setSubcategorySlug('');
      setVerifiedOnly(false);
      setSort('popular');
      setPage(1);
    } else if (mode === 'recent') {
      setSector('');
      setCategorySlug('');
      setSubcategorySlug('');
      setVerifiedOnly(false);
      setSort('recent');
      setPage(1);
    } else if (mode === 'search') {
      setCategorySlug(searchParams.get('category') || '');
      setSubcategorySlug(searchParams.get('subcategory') || '');
      setSector(searchParams.get('sector') || '');
      setVerifiedOnly(searchParams.get('verifiedOnly') === 'true');
      setSort(searchParams.get('sort') || 'popular');
      setPage(1);
    } else {
      setSector(searchParams.get('sector') || '');
      setCategorySlug(searchParams.get('category') || '');
      setSubcategorySlug(searchParams.get('subcategory') || '');
      setVerifiedOnly(searchParams.get('verifiedOnly') === 'true');
      setSort(searchParams.get('sort') || 'popular');
      setPage(1);
    }
  }, [mode, slug, searchParams]);

  const fetchWebsites = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchWebsitesList(
        {
          q: query.trim() || undefined,
          category: categorySlug || undefined,
          subcategory: subcategorySlug || undefined,
          sector: sector || undefined,
          verifiedOnly,
          sort,
          page,
          limit: 18,
        },
        signal
      );
      if (!signal?.aborted) {
        setItems(data.items ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 0);
      }
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      console.error('Directory listing fetch failed:', err);
      if (!signal?.aborted) {
        setError(
          lang === 'bn'
            ? 'ডাটাবেস থেকে ওয়েবসাইট লোড করা যায়নি।'
            : 'Unable to load websites from the directory.'
        );
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [categorySlug, lang, page, query, sector, sort, subcategorySlug, verifiedOnly]);

  useEffect(() => {
    const controller = new AbortController();
    fetchWebsites(controller.signal);
    return () => controller.abort();
  }, [fetchWebsites]);

  const activeCategory = categories.find((c) => c.slug === categorySlug);
  const categorySubs = activeCategory
    ? subcategories.filter((s) => s.categoryId === activeCategory.id)
    : [];

  const getTitle = () => {
    if (mode === 'category' && activeCategory) {
      return lang === 'bn' ? activeCategory.nameBn : activeCategory.nameEn;
    }
    if (mode === 'government') return t.nav.government;
    if (mode === 'private') return t.nav.private;
    if (mode === 'popular') return t.nav.popular;
    if (mode === 'recent') return t.nav.recent;
    if (mode === 'search') return lang === 'bn' ? 'ওয়েবসাইট অনুসন্ধান' : 'Search Directory';
    return t.nav.directory;
  };

  const resetAll = () => {
    setQuery('');
    setCategorySlug(mode === 'category' && slug ? slug : '');
    setSubcategorySlug('');
    setSector(mode === 'government' ? 'government' : mode === 'private' ? 'private' : '');
    setVerifiedOnly(false);
    setSort(mode === 'recent' ? 'recent' : 'popular');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-slate-200 rounded-xl p-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
          {getTitle()}
        </h1>
        {mode === 'category' && activeCategory && (
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            {lang === 'bn' ? activeCategory.descriptionBn : activeCategory.descriptionEn}
          </p>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white/95 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <SearchBar
          size="md"
          initialQuery={query}
          onSearchSubmit={(nextQ) => {
            setQuery(nextQ);
            setPage(1);
            if (nextQ) setSearchParams({ q: nextQ });
            else setSearchParams({});
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {mode !== 'category' && (
            <div>
              <label htmlFor="filter-category" className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
              </label>
              <select
                id="filter-category"
                value={categorySlug}
                onChange={(e) => {
                  setCategorySlug(e.target.value);
                  setSubcategorySlug('');
                  setPage(1);
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E]"
              >
                <option value="">{t.filters.allCategories}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {lang === 'bn' ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>
            </div>
          )}

          {categorySubs.length > 0 && (
            <div>
              <label htmlFor="filter-sub" className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'bn' ? 'সাব-ক্যাটাগরি' : 'Subcategory'}
              </label>
              <select
                id="filter-sub"
                value={subcategorySlug}
                onChange={(e) => {
                  setSubcategorySlug(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E]"
              >
                <option value="">{lang === 'bn' ? 'সকল উপ-বিভাগ' : 'All Subcategories'}</option>
                {categorySubs.map((s) => (
                  <option key={s.id} value={s.slug}>
                    {lang === 'bn' ? s.nameBn : s.nameEn}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode !== 'government' && mode !== 'private' && (
            <div>
              <label htmlFor="filter-sector" className="block text-xs font-medium text-slate-600 mb-1">
                {lang === 'bn' ? 'খাত' : 'Classification'}
              </label>
              <select
                id="filter-sector"
                value={sector}
                onChange={(e) => {
                  setSector(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E]"
              >
                <option value="">{t.filters.allSectors}</option>
                <option value="government">{t.filters.governmentOnly}</option>
                <option value="private">{t.filters.privateOnly}</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="filter-sort" className="block text-xs font-medium text-slate-600 mb-1">
              {lang === 'bn' ? 'সাজানো' : 'Sort By'}
            </label>
            <select
              id="filter-sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E]"
            >
              <option value="popular">{t.filters.sortPopular}</option>
              <option value="recent">{t.filters.sortRecent}</option>
              <option value="alpha">{t.filters.sortAlpha}</option>
              <option value="alpha_bn">{t.filters.sortAlphaBn}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked);
                setPage(1);
              }}
              className="w-4 h-4 rounded border-slate-300 text-[#006A4E] focus:ring-[#006A4E]"
            />
            <span>{t.filters.verifiedOnly}</span>
          </label>

          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="tabular-nums">
              {t.filters.showing} {items.length} {t.filters.of} {total} {t.filters.results}
            </span>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.filters.reset}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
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
            onClick={() => fetchWebsites()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white border border-red-300 text-red-800 rounded-lg hover:bg-red-100 self-start sm:self-auto shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}</span>
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white/95 border border-slate-200 rounded-xl p-12 text-center">
          <SearchX className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display font-semibold text-lg text-slate-900">
            {t.filters.noResultsTitle}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            {t.filters.noResultsDesc}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetAll}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              {t.filters.reset}
            </button>
            <Link
              to="/contact"
              className="px-4 py-2 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg"
            >
              {t.footer.contact}
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {items.map((site) => (
              <WebsiteCard key={site.id} website={site} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 text-sm font-medium border border-slate-300 bg-white rounded-lg disabled:opacity-40 hover:bg-slate-50"
              >
                {t.common.prev}
              </button>
              <span className="font-mono text-sm text-slate-600 tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-4 py-2 text-sm font-medium border border-slate-300 bg-white rounded-lg disabled:opacity-40 hover:bg-slate-50"
              >
                {t.common.next}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
