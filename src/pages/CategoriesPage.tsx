import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CategoryIcon } from '../components/CategoryIcon';

export function CategoriesPage() {
  const { lang, t, categories, subcategories } = useApp();

  return (
    <div className="space-y-6">
      <div className="bg-white/95 border border-slate-200 rounded-xl p-6">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
          {t.nav.categories}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          {lang === 'bn'
            ? 'বিষয়ভিত্তিক ক্যাটাগরি ও উপ-বিভাগ অনুযায়ী বাংলাদেশের সকল গুরুত্বপূর্ণ ওয়েবসাইট খুঁজুন।'
            : 'Browse Bangladesh websites organized by service category and specialized subcategories.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const subs = subcategories.filter((s) => s.categoryId === cat.id);
          return (
            <div
              key={cat.id}
              className="bg-white/95 border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#006A4E]/10 text-[#006A4E] flex items-center justify-center shrink-0">
                      <CategoryIcon name={cat.icon} className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display font-bold text-lg text-slate-900">
                        {lang === 'bn' ? cat.nameBn : cat.nameEn}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {lang === 'bn' ? cat.nameEn : cat.nameBn}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
                    {cat.websiteCount ?? 0}
                  </span>
                </div>

                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  {lang === 'bn' ? cat.descriptionBn : cat.descriptionEn}
                </p>

                {subs.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-x-3 gap-y-1.5">
                    {subs.map((sub) => (
                      <Link
                        key={sub.id}
                        to={`/categories/${cat.slug}?subcategory=${sub.slug}`}
                        className="text-xs font-medium text-slate-600 hover:text-[#006A4E] hover:underline"
                      >
                        {lang === 'bn' ? sub.nameBn : sub.nameEn}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100">
                <Link
                  to={`/categories/${cat.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] hover:underline"
                >
                  <span>
                    {lang === 'bn' ? 'এই বিভাগের সব সাইট দেখুন' : 'Explore Category'}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
