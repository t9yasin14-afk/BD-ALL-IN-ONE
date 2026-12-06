import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Suggestion {
  id: number;
  slug: string;
  nameEn: string;
  nameBn: string;
  domain: string;
  sector: string;
  verificationStatus: string;
}

interface SearchBarProps {
  initialQuery?: string;
  onSearchSubmit?: (query: string) => void;
  size?: 'lg' | 'md';
}

export function SearchBar({ initialQuery = '', onSearchSubmit, size = 'lg' }: SearchBarProps) {
  const { lang, t } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
    setUserTyping(false);
    setOpen(false);
  }, [initialQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!userTyping || trimmed.length < 2) {
      if (trimmed.length < 2) setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/websites/suggest?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        setSuggestions(data.suggestions ?? []);
        setOpen(true);
      } catch {
        // Ignore aborted requests
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, userTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    const trimmed = query.trim();
    if (onSearchSubmit) {
      onSearchSubmit(trimmed);
    } else {
      navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <label htmlFor="bd-directory-search" className="sr-only">
          {t.hero.searchButton}
        </label>
        <Search
          className={`absolute left-4 text-slate-400 pointer-events-none ${
            size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'
          }`}
          aria-hidden="true"
        />
        <input
          id="bd-directory-search"
          type="search"
          value={query}
          onChange={(e) => {
            setUserTyping(true);
            setQuery(e.target.value);
            if (e.target.value.trim().length >= 2) setOpen(true);
          }}
          onFocus={() => {
            if (userTyping && suggestions.length > 0) setOpen(true);
          }}
          placeholder={t.hero.searchPlaceholder}
          className={`w-full bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#006A4E]/30 focus:border-[#006A4E] transition-colors ${
            size === 'lg'
              ? 'h-14 pl-11 sm:pl-12 pr-24 sm:pr-32 text-xs sm:text-base'
              : 'h-11 pl-10 pr-24 text-sm'
          }`}
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              setOpen(false);
            }}
            aria-label="Clear search"
            className={`absolute text-slate-400 hover:text-slate-700 p-1.5 ${
              size === 'lg' ? 'right-22 sm:right-28' : 'right-20'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="submit"
          className={`absolute right-2 bg-[#006A4E] hover:bg-[#00543E] text-white font-semibold rounded-lg transition-colors whitespace-nowrap ${
            size === 'lg' ? 'h-10 px-3.5 sm:px-5 text-xs sm:text-sm' : 'h-8 px-4 text-xs'
          }`}
        >
          {t.hero.searchButton}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div
          role="listbox"
          aria-label="Live search suggestions"
          className="absolute left-0 right-0 top-full mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-40 overflow-hidden divide-y divide-slate-100"
        >
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(`/websites/${s.slug}`);
              }}
              className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-slate-900 truncate">
                    {lang === 'bn' ? s.nameBn : s.nameEn}
                  </span>
                  {s.verificationStatus === 'officially_verified' && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#006A4E] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <div className="text-xs text-slate-500 font-mono truncate">{s.domain}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
