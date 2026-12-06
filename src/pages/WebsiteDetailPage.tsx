import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Clock,
  ExternalLink,
  Lock,
  ShieldCheck,
  Unlock,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DirectoryNotFoundError, fetchWebsiteDetail } from '../lib/directoryClient';
import type { Website } from '../types/directory';
import { getSafeHref, getVerificationBadgeInfo } from '../utils/directory';
import { WebsiteCard } from '../components/WebsiteCard';
import { WebsiteLogo } from '../components/WebsiteLogo';

export function WebsiteDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t, bookmarkIds, toggleBookmark, recordVisit } = useApp();

  const [website, setWebsite] = useState<Website | null>(null);
  const [related, setRelated] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setNotFound(false);
        setLoadError('');
        const data = await fetchWebsiteDetail(slug || '');
        if (active) {
          setWebsite(data.website);
          setRelated(data.related ?? []);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof DirectoryNotFoundError) {
          setNotFound(true);
        } else {
          console.error('Website detail fetch failed:', err);
          setLoadError(
            lang === 'bn'
              ? 'ওয়েবসাইটের তথ্য লোড করা যায়নি।'
              : 'Unable to load website details at the moment.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [lang, slug]);

  if (loading) {
    return (
      <div className="h-64 bg-white border border-slate-200 rounded-xl animate-pulse" />
    );
  }

  if (loadError) {
    return (
      <div role="alert" className="bg-red-50 border border-red-200 text-red-900 rounded-xl p-8 text-center">
        <p className="text-sm font-medium">{loadError}</p>
        <Link
          to="/websites"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#006A4E] rounded-lg"
        >
          {t.nav.directory}
        </Link>
      </div>
    );
  }

  if (notFound || !website) {
    return (
      <div className="bg-white/95 border border-slate-200 rounded-xl p-12 text-center">
        <h1 className="font-display font-bold text-2xl text-slate-900">
          {lang === 'bn' ? 'ওয়েবসাইট পাওয়া যায়নি' : 'Website not found'}
        </h1>
        <Link
          to="/websites"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#006A4E] rounded-lg"
        >
          {t.nav.directory}
        </Link>
      </div>
    );
  }

  const name = lang === 'bn' ? website.nameBn : website.nameEn;
  const altName = lang === 'bn' ? website.nameEn : website.nameBn;
  const description = lang === 'bn' ? website.descriptionBn : website.descriptionEn;
  const org = lang === 'bn' ? website.organizationBn : website.organizationEn;
  const verifyInfo = getVerificationBadgeInfo(website.verificationStatus, lang);
  const isSaved = bookmarkIds.has(website.id);
  const safeHref = getSafeHref(website.url);

  const handleBookmark = async () => {
    await toggleBookmark(website.id);
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          to={website.category ? `/categories/${website.category.slug}` : '/websites'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-[#006A4E]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>
            {website.category
              ? lang === 'bn'
                ? website.category.nameBn
                : website.category.nameEn
              : t.nav.directory}
          </span>
        </Link>
      </div>

      <div className="bg-white/95 border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <WebsiteLogo
              logoUrl={website.logoUrl}
              name={website.nameEn}
              domain={website.domain}
              size="lg"
            />
            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                {name}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">{altName}</p>
              <p className="text-sm font-medium text-slate-700 mt-2">{org}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleBookmark}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors ${
                isSaved
                  ? 'bg-[#006A4E]/10 border-[#006A4E]/30 text-[#006A4E]'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#006A4E]' : ''}`} aria-hidden="true" />
              <span>{isSaved ? t.card.saved : t.card.save}</span>
            </button>

            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordVisit(website.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg transition-colors"
            >
              <span>{t.card.visit}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="mt-6 text-base text-slate-700 leading-relaxed">{description}</p>

        {/* Technical & Source Verification Details Grid */}
        <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <div className="text-xs font-medium text-slate-500">
              {lang === 'bn' ? 'যাচাইকরণ অবস্থা' : 'Verification Status'}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold">
              {verifyInfo.tone === 'verified' ? (
                <ShieldCheck className="w-4 h-4 text-[#006A4E]" aria-hidden="true" />
              ) : verifyInfo.tone === 'unavailable' ? (
                <AlertTriangle className="w-4 h-4 text-[#D92638]" aria-hidden="true" />
              ) : verifyInfo.tone === 'submitted' ? (
                <UserCheck className="w-4 h-4 text-slate-600" aria-hidden="true" />
              ) : (
                <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />
              )}
              <span
                className={
                  verifyInfo.tone === 'verified'
                    ? 'text-[#006A4E]'
                    : verifyInfo.tone === 'unavailable'
                    ? 'text-[#D92638]'
                    : 'text-slate-800'
                }
              >
                {verifyInfo.label}
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">
              {lang === 'bn' ? 'মূল ডোমেইন ও প্রোটোকল' : 'Domain & HTTPS'}
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-sm font-mono text-slate-800">
              {website.httpsAvailable ? (
                <Lock className="w-4 h-4 text-[#006A4E]" aria-hidden="true" />
              ) : (
                <Unlock className="w-4 h-4 text-amber-600" aria-hidden="true" />
              )}
              <span>{website.domain}</span>
              <span className="text-xs text-slate-500">
                ({website.httpsAvailable ? t.card.httpsSecure : t.card.httpOnly})
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">
              {lang === 'bn' ? 'খাত' : 'Classification'}
            </div>
            <div className="mt-1.5 text-sm font-semibold text-slate-800">
              {website.sector === 'government' ? t.card.government : t.card.private}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">
              {lang === 'bn' ? 'দাপ্তরিক সূত্র' : 'Official Source Reference'}
            </div>
            <div className="mt-1.5 text-sm text-slate-800 font-mono">
              {website.officialSourceRef || '—'}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">
              {lang === 'bn' ? 'সর্বশেষ যাচাইয়ের তারিখ' : 'Last Verified Date'}
            </div>
            <div className="mt-1.5 text-sm text-slate-800 font-mono tabular-nums">
              {website.lastVerifiedAt
                ? new Date(website.lastVerifiedAt).toLocaleDateString()
                : '—'}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-500">
              {lang === 'bn' ? 'সরাসরি ঠিকানা' : 'Original URL'}
            </div>
            <div className="mt-1.5 text-xs font-mono text-[#006A4E]">
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block truncate hover:underline"
              >
                {website.url}
              </a>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="font-display font-bold text-xl text-slate-900 mb-4">
            {lang === 'bn' ? 'একই বিভাগের আরও ওয়েবসাইট' : 'Related Websites in this Category'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {related.map((item) => (
              <WebsiteCard key={item.id} website={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
