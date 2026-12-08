'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Search, Sparkles, Store, Utensils } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface SearchSuggestions {
  states: { name: string; slug: string; region: string }[];
  cities: { name: string; slug: string; stateSlug?: string; stateName: string }[];
  dishes: { name: string; slug: string; stateName: string; cityName?: string }[];
  restaurants: { name: string; slug: string; cityName: string; priceTier: string }[];
}

export function GlobalSearchBar({ placeholder }: { placeholder?: string }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<SearchSuggestions | null>(null);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch<SearchSuggestions>(`/atlas/search?q=${encodeURIComponent(trimmed)}`);
        setResults(data);
        setOpen(true);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/dishes?search=${encodeURIComponent(query.trim())}`);
  };

  const quickChips = ['Amritsar', 'Lucknow', 'Malaiyyo', 'Undhiyu', 'Madurai', 'Dal Baati'];

  return (
    <div ref={boxRef} className="relative w-full max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="flex items-center rounded-full border-2 border-[var(--raas-gold)] bg-[var(--raas-surface)] px-3 sm:px-4 py-1.5 sm:py-2 shadow-lg transition-shadow focus-within:shadow-xl"
      >
        <Search className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--raas-heading)] shrink-0 mr-2 sm:mr-3" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder || 'Search cities, dishes, states, or heritage kitchens...'}
          className="min-w-0 flex-1 bg-transparent text-xs sm:text-base text-[var(--raas-ink)] placeholder:text-[var(--raas-ink-muted)] focus:outline-none"
        />
        <button
          type="submit"
          className="ml-2 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold transition-transform hover:scale-[1.02] shrink-0"
          style={{
            backgroundColor: 'var(--raas-primary)',
            color: 'var(--raas-on-primary)',
          }}
        >
          Discover
        </button>
      </form>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 right-0 mt-2 rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-4 shadow-2xl z-50 text-left max-h-[380px] overflow-y-auto"
          >
            {query.trim().length < 2 ? (
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--raas-accent)] font-semibold mb-2">
                  Popular Culinary Queries
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setQuery(chip)}
                      className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-3 py-1 text-xs font-medium text-[var(--raas-heading)] hover:border-[var(--raas-primary)]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : loading ? (
              <p className="text-xs text-[var(--raas-ink-muted)] py-2">Searching the Culinary Atlas...</p>
            ) : results ? (
              <div className="space-y-4">
                {results.cities.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--raas-accent)] font-semibold mb-1.5">
                      Cities
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {results.cities.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/explore/${c.stateSlug || 'india'}/${c.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 hover:bg-[var(--raas-surface-alt)] text-sm text-[var(--raas-ink)]"
                        >
                          <MapPin className="w-3.5 h-3.5 text-[var(--raas-heading)]" />
                          <span className="font-medium">{c.name}</span>
                          <span className="text-xs text-[var(--raas-ink-muted)]">({c.stateName})</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {results.dishes.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--raas-accent)] font-semibold mb-1.5">
                      Dishes
                    </p>
                    <div className="space-y-1">
                      {results.dishes.map((d) => (
                        <Link
                          key={d.slug}
                          href={`/dishes/${d.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-[var(--raas-surface-alt)] text-sm text-[var(--raas-ink)]"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <Utensils className="w-3.5 h-3.5 text-[var(--raas-heading)]" /> {d.name}
                          </span>
                          <span className="text-xs text-[var(--raas-ink-muted)]">{d.cityName || d.stateName}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {results.states.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--raas-accent)] font-semibold mb-1.5">
                      States &amp; UTs
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {results.states.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/explore/${s.slug}`}
                          onClick={() => setOpen(false)}
                          className="rounded-full border border-[var(--raas-border)] px-3 py-1 text-xs font-medium text-[var(--raas-heading)] hover:bg-[var(--raas-surface-alt)]"
                        >
                          {s.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {results.restaurants.length > 0 && (
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--raas-accent)] font-semibold mb-1.5">
                      Kitchens
                    </p>
                    <div className="space-y-1">
                      {results.restaurants.map((r) => (
                        <Link
                          key={r.slug}
                          href={`/restaurants/${r.slug}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-[var(--raas-surface-alt)] text-sm text-[var(--raas-ink)]"
                        >
                          <span className="flex items-center gap-2 font-medium">
                            <Store className="w-3.5 h-3.5 text-[var(--raas-heading)]" /> {r.name}
                          </span>
                          <span className="text-xs text-[var(--raas-ink-muted)]">{r.cityName}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {results.cities.length === 0 &&
                  results.dishes.length === 0 &&
                  results.states.length === 0 &&
                  results.restaurants.length === 0 && (
                    <div className="py-2 text-xs text-[var(--raas-ink-muted)] flex items-center justify-between">
                      <span>No direct catalog match found.</span>
                      <Link
                        href="/swaad"
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--raas-heading)] hover:underline"
                      >
                        <Sparkles className="w-3.5 h-3.5" /> Ask Swaad AI
                      </Link>
                    </div>
                  )}
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
