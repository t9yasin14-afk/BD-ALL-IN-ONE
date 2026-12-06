import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bookmark,
  Clock,
  ExternalLink,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Website } from '../types/directory';
import { getSafeHref, getVerificationBadgeInfo } from '../utils/directory';
import { WebsiteLogo } from './WebsiteLogo';

interface WebsiteCardProps {
  website: Website;
}

export function WebsiteCard({ website }: WebsiteCardProps) {
  const { lang, t, bookmarkIds, toggleBookmark, recordVisit } = useApp();
  const [saving, setSaving] = useState(false);

  const isSaved = bookmarkIds.has(website.id);
  const name = lang === 'bn' ? website.nameBn : website.nameEn;
  const description = lang === 'bn' ? website.descriptionBn : website.descriptionEn;
  const org = lang === 'bn' ? website.organizationBn : website.organizationEn;
  const categoryName = website.category
    ? lang === 'bn'
      ? website.category.nameBn
      : website.category.nameEn
    : '';
  const sectorLabel =
    website.sector === 'government' ? t.card.government : t.card.private;
  const verifyInfo = getVerificationBadgeInfo(website.verificationStatus, lang);
  const safeHref = getSafeHref(website.url);

  const handleBookmarkClick = async () => {
    setSaving(true);
    try {
      await toggleBookmark(website.id);
    } finally {
      setSaving(false);
    }
  };

  const renderVerifyIcon = () => {
    switch (verifyInfo.tone) {
      case 'verified':
        return <ShieldCheck className="w-3.5 h-3.5 text-[#006A4E] shrink-0" aria-hidden="true" />;
      case 'unavailable':
        return <AlertTriangle className="w-3.5 h-3.5 text-[#D92638] shrink-0" aria-hidden="true" />;
      case 'submitted':
        return <UserCheck className="w-3.5 h-3.5 text-slate-600 shrink-0" aria-hidden="true" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />;
    }
  };

  return (
    <article className="group flex flex-col justify-between bg-white/95 border border-slate-200 rounded-xl p-5 hover:border-[#006A4E]/45 transition-colors duration-150">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <WebsiteLogo
              logoUrl={website.logoUrl}
              name={website.nameEn}
              domain={website.domain}
              size="md"
            />
            <div className="min-w-0">
              <Link
                to={`/websites/${website.slug}`}
                className="block font-display font-semibold text-base text-slate-900 group-hover:text-[#006A4E] transition-colors leading-snug line-clamp-2"
              >
                {name}
              </Link>
              <p className="text-xs text-slate-500 mt-0.5 truncate">{org}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBookmarkClick}
            disabled={saving}
            aria-label={isSaved ? `${t.card.saved}: ${name}` : `${t.card.save}: ${name}`}
            aria-pressed={isSaved}
            className={`min-w-9 min-h-9 p-2 rounded-lg border transition-colors shrink-0 ${
              isSaved
                ? 'bg-[#006A4E]/10 border-[#006A4E]/30 text-[#006A4E]'
                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isSaved ? 'fill-[#006A4E]' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Unboxed inline metadata row */}
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
          {categoryName && categoryName !== sectorLabel && (
            <>
              <span className="font-medium text-slate-700">{categoryName}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
            </>
          )}
          <span
            className={
              website.sector === 'government'
                ? 'font-medium text-[#006A4E]'
                : 'font-medium text-slate-700'
            }
          >
            {sectorLabel}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1">
            {renderVerifyIcon()}
            <span
              className={
                verifyInfo.tone === 'verified'
                  ? 'text-[#006A4E] font-medium'
                  : verifyInfo.tone === 'unavailable'
                  ? 'text-[#D92638] font-medium'
                  : 'text-slate-600'
              }
            >
              {verifyInfo.label}
            </span>
          </span>
        </div>

        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
          {description}
        </p>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-slate-500 truncate">
          {website.domain}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={`/websites/${website.slug}`}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {t.card.details}
          </Link>
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordVisit(website.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg transition-colors whitespace-nowrap"
          >
            <span>{t.card.visit}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
}
