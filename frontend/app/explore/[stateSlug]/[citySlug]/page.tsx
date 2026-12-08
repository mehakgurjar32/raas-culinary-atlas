import { ArrowRight, Clock, Coffee, MapPin, Star, Utensils } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { VisitRecorder } from '@/components/atlas/VisitRecorder';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { OrnamentalDivider } from '@/components/ui/RoyalMotifs';
import { CityItem, DishItem, RestaurantItem } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface CityDetailBundle {
  city: CityItem;
  districts: { _id: string; name: string; description: string; localProduce: string[] }[];
  dishes: DishItem[];
  restaurants: RestaurantItem[];
}

export default async function CityDetailPage({
  params,
}: {
  params: Promise<{ stateSlug: string; citySlug: string }>;
}) {
  const { stateSlug, citySlug } = await params;
  const res = await fetch(`${API_BASE}/atlas/cities/${encodeURIComponent(citySlug)}`, { cache: 'no-store' });

  if (!res.ok) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-4xl font-bold text-[#702D35]">City Guide Not Found</h1>
        <Link href="/explore" className="inline-block rounded-full bg-[#702D35] px-6 py-2.5 text-sm text-[#FFF9EF]">
          Explore All Cities
        </Link>
      </div>
    );
  }

  const json = await res.json();
  const { city, districts, dishes, restaurants } = json.data as CityDetailBundle;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      <VisitRecorder
        targetType="city"
        targetId={city._id}
        title={city.name}
        slug={city.slug}
        regionName={city.stateName}
      />

      <div className="text-xs text-[#493329]/75 flex items-center gap-2">
        <Link href="/explore" className="hover:text-[#702D35]">India Atlas</Link>
        <span>/</span>
        <Link href={`/explore/${city.stateSlug || stateSlug}`} className="hover:text-[#702D35]">
          {city.stateName}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#702D35]">{city.name}</span>
      </div>

      {/* Hero */}
      <div className="raas-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 h-72 lg:h-auto">
          <HeritageImage src={city.heroImage} alt={city.name} className="h-full w-full object-cover" />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-9 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#702D35] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FFF9EF]">
              {city.stateName}, {city.country}
            </span>
            {city.contentMaturity === 'developing' && (
              <span className="rounded-full bg-[#D5AE69]/30 px-3 py-1 text-[11px] font-medium text-[#493329]">
                Developing Guide — Additional local kitchens being documented
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">{city.name}</h1>
            {city.nativeName && <span className="font-indic text-2xl text-[#493329]/70">{city.nativeName}</span>}
          </div>
          <p className="font-serif italic text-lg text-[#702D35]/85">&ldquo;{city.tagline}&rdquo;</p>
          <p className="text-sm text-[#493329]/90 leading-relaxed">{city.introduction}</p>
          <p className="text-xs text-[#493329]/80 leading-relaxed">{city.culinaryHeritage}</p>
        </div>
      </div>

      {/* Morning Rituals, Hubs, Festivals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="raas-card rounded-2xl p-5 space-y-2">
          <h2 className="font-serif text-xl font-bold text-[#702D35] flex items-center gap-2">
            <Coffee className="w-4 h-4" /> Morning Rituals
          </h2>
          <p className="text-sm text-[#493329]/85">{city.morningRituals || 'Regional dawn bazaar specialties.'}</p>
        </div>

        <div className="raas-card rounded-2xl p-5 space-y-2">
          <h2 className="font-serif text-xl font-bold text-[#702D35] flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Iconic Food Hubs
          </h2>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {city.streetFoodHubs.map((hub) => (
              <span key={hub} className="rounded-full bg-[#F3EBDD] border border-[#D5AE69]/55 px-3 py-1 text-xs text-[#493329]">
                {hub}
              </span>
            ))}
          </div>
        </div>

        <div className="raas-card rounded-2xl p-5 space-y-2">
          <h2 className="font-serif text-xl font-bold text-[#702D35] flex items-center gap-2">
            <Clock className="w-4 h-4" /> Seasons &amp; Flavours
          </h2>
          <p className="text-xs text-[#52634A] font-semibold">Best Time: {city.bestTimeToVisit}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {city.signatureFlavours.map((fl) => (
              <span key={fl} className="rounded-full bg-[#702D35]/10 px-2.5 py-0.5 text-xs font-medium text-[#702D35]">
                {fl}
              </span>
            ))}
          </div>
        </div>
      </div>

      {districts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {districts.map((dist) => (
            <div key={dist._id} className="rounded-2xl border border-[#D5AE69]/50 bg-[#FFFDF8] p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#52634A] font-semibold">Associated District</p>
              <h3 className="font-serif text-xl font-bold text-[#702D35]">{dist.name}</h3>
              <p className="text-xs text-[#493329]/85 mt-1">{dist.description}</p>
            </div>
          ))}
        </div>
      )}

      <OrnamentalDivider label={`Dishes of ${city.name}`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {dishes.map((d) => (
          <Link key={d._id} href={`/dishes/${d.slug}`} className="raas-card rounded-2xl overflow-hidden hover:border-[#702D35]">
            <div className="h-44">
              <HeritageImage src={d.images?.[0]} alt={d.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-4">
              <span className="text-[10px] uppercase text-[#52634A] font-semibold">{d.categories?.[0]}</span>
              <h3 className="font-serif text-xl font-bold text-[#702D35] mt-0.5 flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5" /> {d.name}
              </h3>
              <p className="text-xs text-[#493329]/80 mt-1 line-clamp-2">{d.description}</p>
            </div>
          </Link>
        ))}
      </div>

      <section>
        <h2 className="font-serif text-3xl font-bold text-[#702D35] mb-4">
          Kitchens &amp; Eateries in {city.name}
        </h2>
        {restaurants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {restaurants.map((r) => (
              <Link key={r._id} href={`/restaurants/${r.slug}`} className="raas-card rounded-2xl p-5 hover:border-[#702D35]">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[#52634A] font-semibold">
                    {r.isSampleData ? 'Sample Curated Listing' : 'Verified Kitchen'}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-[#702D35]">
                    <Star className="w-3.5 h-3.5 fill-[#D5AE69] text-[#D5AE69]" /> {r.averageRating}
                  </span>
                </div>
                <h3 className="font-serif text-xl font-bold text-[#702D35]">{r.name}</h3>
                <p className="text-xs text-[#493329]/80 mt-1 line-clamp-2">{r.description}</p>
                <p className="mt-3 text-xs font-semibold text-[#702D35] inline-flex items-center gap-1">
                  Open Menu &amp; Order <ArrowRight className="w-3 h-3" />
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#D5AE69]/50 bg-[#F3EBDD]/60 p-6 text-sm text-[#493329]/85">
            No sample or partner kitchens are listed specifically in {city.name} yet. Check neighboring{' '}
            <Link href="/restaurants" className="font-semibold text-[#702D35] underline">
              All Heritage Restaurants
            </Link>{' '}
            or register a kitchen via the Owner Dashboard.
          </div>
        )}
      </section>
    </div>
  );
}
