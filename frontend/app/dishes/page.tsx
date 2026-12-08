'use client';

import { Flame, Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { PinterestPinCard } from '@/components/ui/PinterestPinCard';
import { HeritageSkeleton } from '@/components/ui/RoyalMotifs';
import { apiFetch } from '@/lib/api';
import { DishItem } from '@/types';

const CATEGORIES = [
  'All',
  'Famous Indian Dishes',
  'Hidden Regional Gems',
  'Forgotten Flavours',
  'Traditional Sweets',
  'Street Food',
  'Royal Cuisine',
  'Village Cuisine',
  'Festival Specialities',
  'Seasonal Foods',
  'Traditional Breakfast',
  'Heritage Recipes',
];

const BADGE_VARIANTS = ['saffron', 'rose', 'teal', 'terracotta', 'sage', 'wine'] as const;
const HEIGHT_VARIANTS = ['tall', 'compact', 'medium', 'tall', 'medium', 'compact'] as const;

function DishesInner() {
  const params = useSearchParams();
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [dietary, setDietary] = useState('All');
  const [endangeredOnly, setEndangeredOnly] = useState(params.get('endangered') === 'true');
  const [search, setSearch] = useState(params.get('search') || '');
  const [dishes, setDishes] = useState<DishItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (category !== 'All') qs.set('category', category);
    if (dietary !== 'All') qs.set('dietary', dietary);
    if (endangeredOnly) qs.set('endangered', 'true');
    if (search.trim()) qs.set('search', search.trim());
    qs.set('limit', '36');

    apiFetch<{ dishes: DishItem[] }>(`/atlas/dishes?${qs.toString()}`)
      .then((res) => setDishes(res.dishes))
      .finally(() => setLoading(false));
  }, [category, dietary, endangeredOnly, search]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
          Pinterest Editorial Feed · Verified Provenance
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[var(--raas-heading)]">
          Discover Indian Regional Dishes
        </h1>
        <p className="text-sm text-[var(--raas-ink-muted)]">
          Save recipes to your profile, inspect regional names and techniques, and find local kitchens serving each dish.
        </p>
      </div>

      {/* Filters */}
      <div className="raas-card rounded-3xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="flex items-center rounded-full border border-[var(--raas-border)] bg-[var(--raas-bg)] px-4 py-2 flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--raas-heading)] mr-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dish, regional name, city, or ingredient..."
              className="w-full bg-transparent text-sm text-[var(--raas-ink)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
              className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3.5 py-2 text-xs font-medium text-[var(--raas-ink)]"
            >
              <option value="All">All Dietary</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Non-Vegetarian">Non-Vegetarian</option>
              <option value="Pescatarian">Pescatarian</option>
            </select>

            <button
              type="button"
              onClick={() => setEndangeredOnly(!endangeredOnly)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors border border-[var(--raas-border)]"
              style={
                endangeredOnly
                  ? { backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }
                  : { backgroundColor: 'var(--raas-bg)', color: 'var(--raas-heading)' }
              }
            >
              <Flame className="w-3.5 h-3.5" /> Endangered Traditions Only
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className="rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors"
              style={
                category === c
                  ? { backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }
                  : { backgroundColor: 'var(--raas-surface-alt)', color: 'var(--raas-ink)' }
              }
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <HeritageSkeleton count={6} />
      ) : dishes.length === 0 ? (
        <div className="raas-card rounded-3xl p-12 text-center space-y-3">
          <p className="font-serif text-2xl text-[var(--raas-heading)]">No dishes matched these filters.</p>
          <button
            onClick={() => {
              setCategory('All');
              setDietary('All');
              setEndangeredOnly(false);
              setSearch('');
            }}
            className="rounded-full px-5 py-2 text-xs font-semibold"
            style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5">
          {dishes.map((dish, idx) => (
            <PinterestPinCard
              key={dish._id}
              id={dish._id}
              targetType="dish"
              href={`/dishes/${dish.slug}`}
              imageUrl={dish.images?.[0]}
              title={dish.name}
              nativeTitle={dish.regionalName}
              locationLabel={`${dish.cityName ? `${dish.cityName}, ` : ''}${dish.stateName}`}
              badgeText={dish.isEndangeredTradition ? 'Endangered Heritage' : dish.categories?.[0]}
              badgeVariant={dish.isEndangeredTradition ? 'terracotta' : BADGE_VARIANTS[idx % BADGE_VARIANTS.length]}
              description={dish.description}
              heightVariant={HEIGHT_VARIANTS[idx % HEIGHT_VARIANTS.length]}
              ctaText={`${dish.dietaryClassification} · View Dish`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DishesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading Dishes...</div>}>
      <DishesInner />
    </Suspense>
  );
}
