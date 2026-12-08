'use client';

import { Globe2, MapPin } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';
import { CityItem, RestaurantItem } from '@/types';

export default function BeyondBordersPage() {
  const [cities, setCities] = useState<CityItem[]>([]);
  const [restaurants, setRestaurants] = useState<RestaurantItem[]>([]);

  useEffect(() => {
    Promise.all([
      apiFetch<{ cities: CityItem[] }>('/atlas/cities?isInternational=true'),
      apiFetch<{ restaurants: RestaurantItem[] }>('/restaurants?isInternational=true'),
    ]).then(([c, r]) => {
      setCities(c.cities);
      setRestaurants(r.restaurants);
    });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
          <Globe2 className="w-4 h-4" /> International Diaspora Atlas
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">Beyond Borders</h1>
        <p className="text-sm text-[#493329]/80">
          Tracing authentic regional Indian culinary lineages across London, Singapore, Toronto, Dubai, and global diaspora neighborhoods.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cities.map((c) => (
          <Link
            key={c._id}
            href={`/explore/beyond-borders/${c.slug}`}
            className="raas-card rounded-2xl overflow-hidden hover:border-[#702D35]"
          >
            <div className="h-44">
              <HeritageImage src={c.heroImage} alt={c.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-5 space-y-1.5">
              <span className="text-[11px] uppercase tracking-wider text-[#52634A] font-semibold">
                {c.country}
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#702D35]">{c.name}</h2>
              <p className="text-xs text-[#493329]/80 line-clamp-2">{c.tagline}</p>
            </div>
          </Link>
        ))}
      </div>

      {restaurants.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-serif text-3xl font-bold text-[#702D35]">Global Diaspora Kitchens</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {restaurants.map((r) => (
              <Link key={r._id} href={`/restaurants/${r.slug}`} className="raas-card rounded-2xl p-5 hover:border-[#702D35]">
                <span className="text-[10px] uppercase text-[#52634A] font-semibold">
                  <MapPin className="w-3 h-3 inline mr-1" /> {r.cityName}, {r.country} · Sample Listing
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#702D35] mt-1">{r.name}</h3>
                <p className="text-xs text-[#493329]/85 mt-1">{r.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
