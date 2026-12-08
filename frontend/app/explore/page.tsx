'use client';

import { ArrowRight, MapPin, Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { IndiaMapDynamic } from '@/components/map/IndiaMapDynamic';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { HeritageSkeleton, OrnamentalDivider } from '@/components/ui/RoyalMotifs';
import { apiFetch } from '@/lib/api';
import { CityItem, DishItem, RestaurantItem, StateItem } from '@/types';

const REGIONS = ['All', 'North', 'South', 'East', 'West', 'Central', 'Northeast', 'Islands'];

function ExploreInner() {
  const params = useSearchParams();
  const [states, setStates] = useState<StateItem[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [restaurants, setRestaurants] = useState<RestaurantItem[]>([]);
  const [dishes, setDishes] = useState<DishItem[]>([]);
  const [region, setRegion] = useState(params.get('region') || 'All');
  const [typeFilter, setTypeFilter] = useState<'all' | 'state' | 'union_territory'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<StateItem[]>('/atlas/states'),
      apiFetch<{ cities: CityItem[] }>('/atlas/cities?isInternational=false&limit=40'),
      apiFetch<{ restaurants: RestaurantItem[] }>('/restaurants?limit=30'),
      apiFetch<{ dishes: DishItem[] }>('/atlas/dishes?limit=40'),
    ])
      .then(([st, ct, rt, ds]) => {
        setStates(st);
        setCities(ct.cities);
        setRestaurants(rt.restaurants);
        setDishes(ds.dishes);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredStates = states.filter((s) => {
    if (region !== 'All' && s.region !== region) return false;
    if (typeFilter !== 'all' && s.type !== typeFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.localIngredients.some((i) => i.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--raas-accent)]">
          India → State → City → District → Dish → Kitchen
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[var(--raas-heading)]">
          Interactive Culinary Atlas of India
        </h1>
        <p className="text-sm sm:text-base text-[var(--raas-ink-muted)]">
          Explore all 28 Indian States and 8 Union Territories with genuine GeoJSON boundaries, regional
          ingredients, festival calendars, and curated city guides.
        </p>
      </div>

      {loading ? (
        <HeritageSkeleton count={3} />
      ) : (
        <IndiaMapDynamic
          states={states}
          cities={cities}
          restaurants={restaurants}
          dishes={dishes}
          heightClass="h-[580px]"
        />
      )}

      <OrnamentalDivider label="All 28 States & 8 Union Territories" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors border border-[var(--raas-border)]"
              style={
                region === r
                  ? { backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }
                  : { backgroundColor: 'var(--raas-surface)', color: 'var(--raas-ink)' }
              }
            >
              {r}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | 'state' | 'union_territory')}
            className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-3 py-1.5 text-xs text-[var(--raas-ink)]"
          >
            <option value="all">All 36 Units</option>
            <option value="state">28 States</option>
            <option value="union_territory">8 Union Territories</option>
          </select>
          <div className="flex items-center rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-3 py-1.5">
            <Search className="w-3.5 h-3.5 text-[var(--raas-heading)] mr-1.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter state or ingredient..."
              className="bg-transparent text-xs text-[var(--raas-ink)] focus:outline-none w-44"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStates.map((st) => (
          <Link
            key={st._id}
            href={`/explore/${st.slug}`}
            className="raas-card rounded-3xl overflow-hidden hover:-translate-y-1 transition-transform flex flex-col"
          >
            <div className="h-44 relative">
              <HeritageImage src={st.heroImage} alt={st.name} className="h-full w-full object-cover" />
              <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#743B46]">
                {st.type === 'union_territory' ? 'UT' : 'State'} · {st.region}
              </span>
              <span
                className="absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: st.contentMaturity === 'curated' ? 'var(--raas-accent)' : 'var(--raas-secondary)',
                  color: st.contentMaturity === 'curated' ? '#FFF8EF' : '#3E2610',
                }}
              >
                {st.contentMaturity === 'curated' ? 'Curated' : 'Developing'}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-serif text-2xl font-bold text-[var(--raas-heading)]">{st.name}</h2>
                  {st.nativeName && <span className="font-indic text-sm text-[var(--raas-ink-muted)]">{st.nativeName}</span>}
                </div>
                <p className="text-xs text-[var(--raas-ink-muted)] mt-1.5 line-clamp-2">{st.tagline}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {st.localIngredients.slice(0, 3).map((ing) => (
                    <span key={ing} className="rounded-full bg-[var(--raas-surface-alt)] px-2.5 py-0.5 text-[10px] text-[var(--raas-ink)]">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--raas-border)] flex items-center justify-between text-xs">
                <span className="text-[var(--raas-accent)] flex items-center gap-1 font-medium">
                  <MapPin className="w-3 h-3" /> {st.cityCount || 0} cities · {st.dishCount || 0} dishes
                </span>
                <span className="font-semibold text-[var(--raas-heading)] inline-flex items-center gap-1">
                  Explore <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function ExploreIndiaPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading India Atlas...</div>}>
      <ExploreInner />
    </Suspense>
  );
}
