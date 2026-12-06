import { Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function OwnerProfileCard() {
  const { lang } = useApp();

  return (
    <section
      aria-label={lang === 'bn' ? 'পরিচালক পরিচিতি' : 'Directory Owner Profile'}
      className="bg-white/95 border border-slate-200 rounded-xl p-5"
    >
      <p className="text-xs font-semibold text-[#006A4E] mb-3">
        {lang === 'bn' ? 'সাইট পরিচালক' : 'Website Owner'}
      </p>

      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-lg bg-[#006A4E] text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
        >
          MYA
        </div>
        <div className="min-w-0">
          <h2 className="font-display font-bold text-sm text-slate-900 leading-snug">
            MD YASIN AHMED
          </h2>
          <p className="text-xs text-slate-600 mt-0.5 leading-snug">
            Web &amp; Game Developer (Junior)
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        <a
          href="mailto:T9YASIN14@GMAIL.COM"
          className="inline-flex items-center gap-2 text-xs font-mono font-medium text-slate-700 hover:text-[#006A4E] break-all transition-colors"
        >
          <Mail className="w-3.5 h-3.5 text-[#006A4E] shrink-0" aria-hidden="true" />
          <span>T9YASIN14@GMAIL.COM</span>
        </a>
      </div>
    </section>
  );
}
