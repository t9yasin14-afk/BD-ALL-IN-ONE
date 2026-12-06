import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Building2,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Layers,
  LayoutGrid,
  MapPin,
  Menu,
  TrainFront,
  X,
  Zap,
  ShoppingBag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OfficialLogo } from './OfficialLogo';

export function Layout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, t, settings, bootLoading, bookmarkIds } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (bootLoading) {
    return (
      <div className="min-h-screen bg-[#F4F7F5] flex flex-col items-center justify-center p-6">
        <OfficialLogo className="h-24 w-auto mb-5" />
        <p className="font-display font-bold text-xl text-slate-900">
          {settings?.site_name || 'BD ALL IN ONE'}
        </p>
        <p className="text-sm text-[#006A4E] mt-1 font-medium text-center">
          {t.tagline}
        </p>
        <p className="text-xs text-slate-500 mt-4">{t.common.loading}</p>
      </div>
    );
  }

  const topNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 ${
      isActive
        ? 'text-[#006A4E] border-b-2 border-[#006A4E]'
        : 'text-slate-700 hover:text-slate-900'
    }`;

  const mobileNavItems = [
    { to: '/', label: t.nav.home, icon: Home, end: true },
    { to: '/websites', label: t.nav.directory, icon: Layers, end: false },
    { to: '/government', label: t.nav.government, icon: Landmark, end: false },
    { to: '/private', label: t.nav.private, icon: Building2, end: false },
    { to: '/categories/education', label: t.nav.education, icon: GraduationCap, end: false },
    { to: '/categories/finance', label: t.nav.banking, icon: Building2, end: false },
    { to: '/categories/healthcare', label: t.nav.healthcare, icon: HeartPulse, end: false },
    { to: '/categories/jobs', label: t.nav.jobs, icon: Briefcase, end: false },
    { to: '/categories/transport', label: t.nav.transport, icon: TrainFront, end: false },
    { to: '/categories/utilities', label: t.nav.utilities, icon: Zap, end: false },
    { to: '/categories/business-ecommerce', label: t.nav.business, icon: ShoppingBag, end: false },
    { to: '/categories', label: t.nav.otherServices, icon: LayoutGrid, end: true },
    { to: '/districts', label: t.nav.districts, icon: MapPin, end: false },
  ];

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900">
      {/* Real Bangladesh Photographic Background Layer */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[#EEF3EF]">
        <img
          src="/assets/photos/sylhet-tea-garden.jpg"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F4F7F5]/82 via-[#F4F7F5]/90 to-[#F4F7F5]/95" />
      </div>

      {/* 3-Zone Single-Row Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Official User-Uploaded Logo & Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006A4E] rounded-lg"
          >
            <OfficialLogo className="h-9 sm:h-10 w-auto" />
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              {settings?.site_name || t.brandName}
            </span>
          </Link>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            <NavLink to="/" end className={topNavLinkClass}>
              {t.nav.home}
            </NavLink>
            <NavLink to="/websites" className={topNavLinkClass}>
              {t.nav.directory}
            </NavLink>
            <NavLink to="/government" className={topNavLinkClass}>
              {t.nav.government}
            </NavLink>
            <NavLink to="/private" className={topNavLinkClass}>
              {t.nav.private}
            </NavLink>
            <NavLink to="/categories" className={topNavLinkClass}>
              {t.nav.categories}
            </NavLink>
          </nav>

          {/* Zone 3: Language Switcher + Saved Bookmarks Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white text-[#006A4E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  lang === 'bn'
                    ? 'bg-white text-[#006A4E] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
            </div>

            <Link
              to="/bookmarks"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#006A4E] hover:bg-[#00543E] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t.nav.bookmarks}
                {bookmarkIds.size > 0 ? ` (${bookmarkIds.size})` : ''}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 max-h-[80vh] overflow-y-auto">
            <nav className="grid grid-cols-2 gap-1.5" aria-label="Mobile navigation">
              {mobileNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
                  >
                    <Icon className="w-4 h-4 text-[#006A4E] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                to="/bookmarks"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#006A4E] hover:bg-slate-50 rounded-lg col-span-2 border border-slate-200"
              >
                <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.nav.bookmarks}
                  {bookmarkIds.size > 0 ? ` (${bookmarkIds.size})` : ''}
                </span>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 min-w-0">
        {children}
      </main>

      {/* Footer (No exposed Admin links, clean official branding) */}
      <footer className="bg-white/95 border-t border-slate-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-1">
              <Link to="/" className="inline-flex items-center gap-3">
                <OfficialLogo className="h-11 w-auto" />
                <span className="font-display font-bold text-lg text-slate-900">
                  {settings?.site_name || 'BD ALL IN ONE'}
                </span>
              </Link>
              <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                {t.footer.disclaimer}
              </p>
            </div>

            <div>
              <h3 className="font-display font-semibold text-sm text-slate-900 mb-3">
                {t.footer.directoryLinks}
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/websites" className="hover:text-[#006A4E]">
                    {t.nav.directory}
                  </Link>
                </li>
                <li>
                  <Link to="/government" className="hover:text-[#006A4E]">
                    {t.nav.government}
                  </Link>
                </li>
                <li>
                  <Link to="/private" className="hover:text-[#006A4E]">
                    {t.nav.private}
                  </Link>
                </li>
                <li>
                  <Link to="/categories" className="hover:text-[#006A4E]">
                    {t.nav.categories}
                  </Link>
                </li>
                <li>
                  <Link to="/districts" className="hover:text-[#006A4E]">
                    {t.nav.districts}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display font-semibold text-sm text-slate-900 mb-3">
                {t.footer.resourcesLinks}
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/bookmarks" className="hover:text-[#006A4E] inline-flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.nav.bookmarks}</span>
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-[#006A4E]">
                    {t.footer.about}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#006A4E]">
                    {t.footer.contact}
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-[#006A4E]">
                    {t.footer.privacy}
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-[#006A4E]">
                    {t.footer.terms}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display font-semibold text-sm text-slate-900 mb-3">
                {t.footer.contactTitle}
              </h3>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  {lang === 'bn'
                    ? settings?.contact_address_bn || 'ঢাকা, বাংলাদেশ'
                    : settings?.contact_address_en || 'Dhaka, Bangladesh'}
                </li>
                <li>
                  <a
                    href={`mailto:${settings?.contact_email || 'T9YASIN14@GMAIL.COM'}`}
                    className="font-mono text-xs text-[#006A4E] hover:underline break-all"
                  >
                    {settings?.contact_email || 'T9YASIN14@GMAIL.COM'}
                  </a>
                </li>
                <li className="pt-2 text-[11px] text-slate-500 leading-relaxed">
                  {lang === 'bn'
                    ? 'ছবি: উইকিমিডিয়া কমন্স (CC BY-SA 4.0) — পদ্মা সেতু, সিলেট চা বাগান, জাতীয় সংসদ ভবন।'
                    : 'Bangladesh photos via Wikimedia Commons (CC BY-SA 4.0): Padma Bridge, Sylhet Tea Garden, Jatiya Sangsad Bhaban.'}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {t.footer.rights}
            </p>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" className="hover:text-slate-900">
                Sitemap
              </a>
              <Link to="/privacy" className="hover:text-slate-900">
                {t.footer.privacy}
              </Link>
              <Link to="/terms" className="hover:text-slate-900">
                {t.footer.terms}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
