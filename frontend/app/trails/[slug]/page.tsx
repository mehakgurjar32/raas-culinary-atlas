'use client';

import { Clock, MapPin, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';

interface TrailDetail {
  _id: string;
  title: string;
  subtitle: string;
  description: string;
  cityName: string;
  stateName: string;
  travelMode: string;
  durationHours: number;
  distanceKm: number;
  estimatedBudgetInr: number;
  bestTimeOfDay: string;
  heroImage: string;
  stops: {
    orderIndex: number;
    title: string;
    stopType: string;
    recommendedDishName: string;
    notes: string;
    durationMinutes: number;
    restaurant?: { name: string; slug: string };
    recommendedDish?: { name: string; slug: string };
  }[];
}

export default function TrailDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [trail, setTrail] = useState<TrailDetail | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch<TrailDetail>(`/community/trails/${encodeURIComponent(slug)}`).then(setTrail);
  }, [slug]);

  if (!trail) return <div className="p-16 text-center font-serif text-xl text-[#702D35]">Loading Food Trail...</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="raas-card rounded-3xl overflow-hidden">
        <div className="h-64 relative">
          <HeritageImage src={trail.heroImage} alt={trail.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#493329]/90 to-transparent flex items-end p-6 text-[#FFF9EF]">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[#D5AE69]">
                {trail.cityName}, {trail.stateName} · {trail.travelMode} Trail
              </span>
              <h1 className="font-serif text-4xl font-bold mt-1">{trail.title}</h1>
            </div>
          </div>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-[#493329]/90">{trail.description}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex gap-4 text-[#52634A] font-semibold">
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {trail.durationHours} hrs ({trail.bestTimeOfDay})</span>
              <span>{trail.distanceKm} km</span>
              <span>Budget ~₹{trail.estimatedBudgetInr}</span>
            </div>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setCopied(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5AE69] px-4 py-1.5 font-semibold text-[#702D35]"
            >
              <Share2 className="w-3.5 h-3.5" /> {copied ? 'Link Copied!' : 'Share Trail'}
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-bold text-[#702D35]">Step-by-Step Stops</h2>
        {trail.stops.map((stop) => (
          <div key={stop.orderIndex} className="raas-card rounded-2xl p-5 flex gap-4">
            <div className="h-10 w-10 rounded-full bg-[#702D35] text-[#D5AE69] font-serif text-xl font-bold flex items-center justify-center shrink-0">
              {stop.orderIndex}
            </div>
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-2xl font-bold text-[#702D35]">{stop.title}</h3>
                <span className="text-xs text-[#52634A] uppercase font-semibold">{stop.stopType} · ~{stop.durationMinutes} min</span>
              </div>
              <p className="text-xs font-semibold text-[#702D35]">
                Order: {stop.recommendedDishName}
              </p>
              <p className="text-xs text-[#493329]/85">{stop.notes}</p>
              <div className="flex flex-wrap gap-3 pt-1 text-xs">
                {stop.restaurant && (
                  <Link href={`/restaurants/${stop.restaurant.slug}`} className="text-[#702D35] font-semibold hover:underline inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {stop.restaurant.name} →
                  </Link>
                )}
                {stop.recommendedDish && (
                  <Link href={`/dishes/${stop.recommendedDish.slug}`} className="text-[#52634A] font-semibold hover:underline">
                    Dish History →
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
