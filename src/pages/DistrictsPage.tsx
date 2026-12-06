import { useMemo, useState } from 'react';
import { ExternalLink, MapPin, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BANGLADESH_DIVISIONS } from '../data/districts';
import { getSafeHref } from '../utils/directory';

export function DistrictsPage() {
  const { lang } = useApp();
  const [selectedDivision, setSelectedDivision] = useState<string>('all');
  const [filterText, setFilterText] = useState('');

  const filteredDivisions = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return BANGLADESH_DIVISIONS.filter(
      (div) => selectedDivision === 'all' || div.slug === selectedDivision
    )
      .map((div) => {
        if (!q) return div;
        const matchedDistricts = div.districts.filter(
          (d) =>
            d.nameEn.toLowerCase().includes(q) ||
            d.nameBn.includes(q) ||
            d.upazilas.some(
              (u) => u.nameEn.toLowerCase().includes(q) || u.nameBn.includes(q)
            )
        );
        return { ...div, districts: matchedDistricts };
      })
      .filter((div) => div.districts.length > 0);
  }, [filterText, selectedDivision]);

  const totalDistricts = BANGLADESH_DIVISIONS.reduce(
    (sum, div) => sum + div.districts.length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-slate-200 rounded-xl p-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
          {lang === 'bn'
            ? 'বাংলাদেশের বিভাগ, জেলা ও উপজেলা ডিরেক্টরি'
            : 'Bangladesh Division, District & Upazila Directory'}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          {lang === 'bn'
            ? `৮টি বিভাগ এবং ${totalDistricts}টি জেলার দাপ্তরিক সরকারি ওয়েবসাইট (.gov.bd) ও উপজেলা তালিকা।`
            : `Official .gov.bd portals for all 8 administrative divisions and ${totalDistricts} districts across Bangladesh.`}
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white/95 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="relative max-w-md">
          <label htmlFor="district-search" className="sr-only">
            {lang === 'bn' ? 'জেলা বা উপজেলার নাম খুঁজুন' : 'Search district or upazila name'}
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="district-search"
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder={
              lang === 'bn'
                ? 'জেলা বা উপজেলার নাম খুঁজুন...'
                : 'Search district or upazila name...'
            }
            className="w-full h-11 pl-10 pr-4 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedDivision('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              selectedDivision === 'all'
                ? 'bg-[#006A4E] text-white border-[#006A4E]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {lang === 'bn' ? 'সকল বিভাগ (৮)' : 'All Divisions (8)'}
          </button>
          {BANGLADESH_DIVISIONS.map((div) => (
            <button
              key={div.slug}
              type="button"
              onClick={() => setSelectedDivision(div.slug)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                selectedDivision === div.slug
                  ? 'bg-[#006A4E] text-white border-[#006A4E]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {lang === 'bn' ? div.nameBn : div.nameEn}
            </button>
          ))}
        </div>
      </div>

      {/* Divisions & Districts */}
      <div className="space-y-8">
        {filteredDivisions.map((div) => (
          <section key={div.slug}>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 mb-4 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-[#006A4E]" aria-hidden="true" />
                <h2 className="font-display font-bold text-xl text-slate-900">
                  {lang === 'bn' ? div.nameBn : div.nameEn}
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  ({div.districts.length})
                </span>
              </div>

              <a
                href={getSafeHref(div.portalUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006A4E] hover:underline"
              >
                <span>{lang === 'bn' ? 'বিভাগীয় পোর্টাল' : 'Division Portal'}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {div.districts.map((dist) => (
                <div
                  key={dist.slug}
                  className="bg-white/95 border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 p-1">
                          <img
                            src="/assets/logos/govt-seal-bd.svg"
                            alt={`${dist.nameEn} District`}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-base text-slate-900">
                            {lang === 'bn' ? `${dist.nameBn} জেলা` : `${dist.nameEn} District`}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {lang === 'bn' ? dist.nameEn : dist.nameBn}
                          </p>
                        </div>
                      </div>
                      <a
                        href={getSafeHref(dist.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${dist.nameEn} District official portal`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg shrink-0"
                      >
                        <span>{lang === 'bn' ? 'পোর্টাল' : 'Portal'}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>

                    <div className="mt-3 text-xs font-mono text-slate-500">
                      {dist.url.replace(/^https?:\/\//, '')}
                    </div>

                    {dist.upazilas.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-100">
                        <div className="text-xs font-medium text-slate-500 mb-1.5">
                          {lang === 'bn' ? 'প্রধান উপজেলাসমূহ:' : 'Key Upazilas:'}
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {dist.upazilas
                            .map((u) => (lang === 'bn' ? u.nameBn : u.nameEn))
                            .join(' · ')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {filteredDivisions.length === 0 && (
          <div className="bg-white/95 border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
            {lang === 'bn'
              ? 'অনুসন্ধানের সাথে মিলে এমন কোনো জেলা বা উপজেলা পাওয়া যায়নি।'
              : 'No matching district or upazila found.'}
          </div>
        )}
      </div>
    </div>
  );
}
