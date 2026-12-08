'use client';

import { ExternalLink, Map as MapIcon, MapPin, Navigation, Search, Star } from 'lucide-react';
import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { RestaurantMapDynamic } from '@/components/map/RestaurantMapDynamic';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { HeritageSkeleton } from '@/components/ui/RoyalMotifs';
import { apiFetch } from '@/lib/api';
import { RestaurantItem } from '@/types';

const CATEGORIES = [
  'All',
  'Heritage Eateries',
  'Street Food',
  'Traditional Sweet Shops',
  'Family-Owned Kitchens',
  'Regional Thali Houses',
  'Village-Style Food',
  'Royal Cuisine',
  'Local Hidden Gems',
  'Traditional Recipe Specialists',
];

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<RestaurantItem[]>([]);
  const [category, setCategory] = useState('All');
  const [priceTier, setPriceTier] = useState('All');
  const [sortBy, setSortBy] = useState('rating');
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadRestaurants = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (category !== 'All') qs.set('category', category);
    if (priceTier !== 'All') qs.set('priceTier', priceTier);
    if (deliveryOnly) qs.set('deliveryOnly', 'true');
    if (search.trim()) qs.set('search', search.trim());
    qs.set('sortBy', sortBy);
    if (userCoords) {
      qs.set('lat', String(userCoords.lat));
      qs.set('lng', String(userCoords.lng));
      qs.set('radiusKm', '300');
    }
    qs.set('limit', '30');

    try {
      const data = await apiFetch<{ restaurants: RestaurantItem[] }>(`/restaurants?${qs.toString()}`);
      setRestaurants(data.restaurants);
    } finally {
      setLoading(false);
    }
  }, [category, priceTier, deliveryOnly, search, sortBy, userCoords]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setShowMap(true);
      },
      () => {
        // Fallback center to Amritsar/Delhi if user declines geolocation
        setUserCoords({ lat: 28.6139, lng: 77.209 });
        setShowMap(true);
      }
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
          Heritage Eateries · Street Carts · Sample Curated Kitchens
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[var(--raas-heading)]">
          Discover Indian Kitchens &amp; Order
        </h1>
        <p className="text-sm text-[var(--raas-ink-muted)]">
          Development sample restaurants are clearly flagged. Verified partner kitchens carry verified badges.
        </p>
      </div>

      {/* Filters & Geospatial Toolbar */}
      <div className="raas-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-4 py-2 flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[var(--raas-heading)] mr-2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurant, city, cuisine, or speciality dish..."
              className="w-full bg-transparent text-sm text-[var(--raas-ink)] placeholder:text-[var(--raas-ink-muted)] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value)}
              className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-3 py-2 text-xs text-[var(--raas-ink)]"
            >
              <option value="All">Any Price</option>
              <option value="₹">₹ Budget</option>
              <option value="₹₹">₹₹ Moderate</option>
              <option value="₹₹₹">₹₹₹ Heritage</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-3 py-2 text-xs text-[var(--raas-ink)]"
            >
              <option value="rating">Top Rated</option>
              <option value="price_asc">Cost: Low to High</option>
              <option value="price_desc">Cost: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setDeliveryOnly(!deliveryOnly)}
              className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                deliveryOnly
                  ? 'bg-[var(--raas-primary)] text-[var(--raas-on-primary)]'
                  : 'border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] text-[var(--raas-ink)]'
              }`}
            >
              Delivery Available
            </button>

            <button
              type="button"
              onClick={handleLocateMe}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--raas-accent)] px-3.5 py-2 text-xs font-semibold text-[#FFF8EF] hover:opacity-90"
            >
              <Navigation className="w-3.5 h-3.5" /> Near Me (2dsphere)
            </button>

            <button
              type="button"
              onClick={() => setShowMap(!showMap)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--raas-primary)] px-3.5 py-2 text-xs font-semibold text-[var(--raas-heading)]"
            >
              <MapIcon className="w-3.5 h-3.5" /> {showMap ? 'Hide Map' : 'Map View'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                category === c
                  ? 'bg-[var(--raas-primary)] text-[var(--raas-on-primary)]'
                  : 'bg-[var(--raas-surface-alt)] text-[var(--raas-ink)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {showMap && (
        <div className="space-y-2">
          <RestaurantMapDynamic restaurants={restaurants} userCoords={userCoords} />
          {userCoords && (
            <div className="flex items-center justify-between text-xs text-[var(--raas-accent)]">
              <span>Showing MongoDB $geoNear results within 300 km of your coordinates.</span>
              <button onClick={() => setUserCoords(null)} className="underline text-[var(--raas-heading)]">
                Clear Location Filter
              </button>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <HeritageSkeleton count={6} />
      ) : restaurants.length === 0 ? (
        <div className="raas-card rounded-2xl p-12 text-center space-y-2">
          <p className="font-serif text-2xl text-[var(--raas-heading)]">No kitchens matched these criteria.</p>
          <p className="text-xs text-[var(--raas-ink-muted)]">Try clearing filters or widening your search radius.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((r) => (
            <article
              key={r._id}
              className="raas-card rounded-3xl overflow-hidden hover:-translate-y-1 transition-transform flex flex-col"
            >
              <Link href={`/restaurants/${r.slug}`} className="block h-48 relative group">
                <HeritageImage
                  src={r.photos?.[0]}
                  alt={r.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-3 left-3 rounded-full bg-black/75 backdrop-blur-sm px-2.5 py-0.5 text-[10px] font-medium text-[#E6A447]">
                  {r.isSampleData ? 'Sample Curated Data' : r.verificationStatus}
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-[#743B46] flex items-center gap-1 shadow-sm">
                  <Star className="w-3 h-3 fill-[#E6A447] text-[#E6A447]" /> {r.averageRating.toFixed(1)}
                </span>
              </Link>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--raas-accent)] font-semibold">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {r.cityName}, {r.stateName}
                    </span>
                    <span>
                      {r.priceTier} · ₹{r.averageCostForTwo} for two
                    </span>
                  </div>
                  <Link href={`/restaurants/${r.slug}`} className="block group">
                    <h2 className="font-serif text-2xl font-bold text-[var(--raas-heading)] mt-1 group-hover:underline">
                      {r.name}
                    </h2>
                  </Link>
                  <p className="text-xs text-[var(--raas-ink-muted)] mt-1 line-clamp-2">{r.description}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.specialityDishNames.slice(0, 3).map((d) => (
                      <span
                        key={d}
                        className="rounded-full bg-[var(--raas-surface-alt)] px-2.5 py-0.5 text-[10px] text-[var(--raas-ink)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--raas-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    {r.websiteUrl ? (
                      <a
                        href={r.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--raas-accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--raas-accent)] hover:bg-[var(--raas-accent)] hover:text-[#FFF8EF] transition-colors"
                      >
                        Website <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <Link
                        href={`/restaurants/${r.slug}/website`}
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--raas-accent)] px-2.5 py-1 text-[11px] font-semibold text-[var(--raas-accent)] hover:bg-[var(--raas-accent)] hover:text-[#FFF8EF] transition-colors"
                      >
                        Website <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                    {r.location?.coordinates?.length === 2 && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${r.location.coordinates[1]},${r.location.coordinates[0]}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[var(--raas-border)] px-2.5 py-1 text-[11px] text-[var(--raas-ink-muted)] hover:border-[var(--raas-primary)]"
                      >
                        Map <MapPin className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <Link
                    href={`/restaurants/${r.slug}`}
                    className="font-semibold text-[var(--raas-heading)] hover:underline"
                  >
                    Menu &amp; Order →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
