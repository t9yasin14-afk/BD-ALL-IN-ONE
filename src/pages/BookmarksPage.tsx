import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchWebsitesList } from '../lib/directoryClient';
import type { Website } from '../types/directory';
import { WebsiteCard } from '../components/WebsiteCard';

export function BookmarksPage() {
  const { lang, t, bookmarkIds } = useApp();
  const [allWebsites, setAllWebsites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchWebsitesList({ limit: 120 }, controller.signal);
        if (!controller.signal.aborted) {
          setAllWebsites(data.items ?? []);
        }
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        console.error('Saved websites load failed:', err);
        if (!controller.signal.aborted) {
          setError(
            lang === 'bn'
              ? 'সংরক্ষিত ওয়েবসাইট লোড করা যায়নি।'
              : 'Unable to load saved websites at the moment.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    })();
    return () => {
      controller.abort();
    };
  }, [lang]);

  const items = useMemo(
    () => allWebsites.filter((w) => bookmarkIds.has(w.id)),
    [allWebsites, bookmarkIds]
  );

  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-slate-200 rounded-xl p-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
          {t.nav.bookmarks}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {lang === 'bn'
            ? 'এই ব্রাউজারে সংরক্ষিত আপনার প্রয়োজনীয় বাংলাদেশ ওয়েবসাইটসমূহ।'
            : 'Websites saved locally in your browser for quick access — no account required.'}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-48 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-5 text-sm">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <Bookmark className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-slate-600">
            {lang === 'bn'
              ? 'আপনি এখনও কোনো ওয়েবসাইট সংরক্ষণ করেননি।'
              : 'You have not saved any websites yet.'}
          </p>
          <Link
            to="/websites"
            className="mt-4 inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-[#006A4E] rounded-lg hover:bg-[#00543E]"
          >
            {t.nav.directory}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((site) => (
            <WebsiteCard key={site.id} website={site} />
          ))}
        </div>
      )}
    </div>
  );
}
