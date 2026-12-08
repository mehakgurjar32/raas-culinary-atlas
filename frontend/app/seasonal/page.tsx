'use client';

import { Calendar, Sparkles } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';
import { DishItem } from '@/types';

interface SeasonalResponse {
  activeSeason: string;
  inferredCurrentSeason: string;
  seasonalDishes: DishItem[];
  festivalDishes: DishItem[];
  seasonalIngredients: { _id: string; name: string; originRegion: string; seasonality: string[] }[];
}

export default function SeasonalRasoiPage() {
  const [season, setSeason] = useState<string>('');
  const [data, setData] = useState<SeasonalResponse | null>(null);

  useEffect(() => {
    const qs = season ? `?season=${season}` : '';
    apiFetch<SeasonalResponse>(`/atlas/seasonal${qs}`).then((res) => {
      setData(res);
      if (!season) setSeason(res.activeSeason);
    });
  }, [season]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
          <Calendar className="w-4 h-4" /> Ritu Culinary Calendar
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">Seasonal Rasoi</h1>
        <p className="text-sm text-[#493329]/80">
          Explore what Indian regions harvest, ferment, and celebrate across Winter, Summer, Monsoon, and Autumn.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {['Winter', 'Summer', 'Monsoon', 'Autumn'].map((s) => (
          <button
            key={s}
            onClick={() => setSeason(s)}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
              season === s ? 'bg-[#702D35] text-[#FFF9EF]' : 'border border-[#D5AE69] bg-[#FFFDF8] text-[#493329]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.seasonalDishes.map((d) => (
              <Link key={d._id} href={`/dishes/${d.slug}`} className="raas-card rounded-2xl overflow-hidden hover:border-[#702D35]">
                <div className="h-44">
                  <HeritageImage src={d.images?.[0]} alt={d.name} className="h-full w-full object-cover" />
                </div>
                <div className="p-4">
                  <span className="text-[10px] uppercase tracking-wider text-[#52634A] font-semibold">
                    {d.stateName} · {d.seasonalAvailability?.join(', ')}
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#702D35] mt-1">{d.name}</h2>
                  <p className="text-xs text-[#493329]/80 mt-1 line-clamp-2">{d.description}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="raas-card rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D5AE69]" /> Seasonal Ingredients &amp; Festival Feasts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {data.seasonalIngredients.map((ing) => (
                <div key={ing._id} className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/50 p-3.5">
                  <strong className="text-sm text-[#702D35]">{ing.name}</strong>
                  <p className="text-[#52634A]">{ing.originRegion}</p>
                  <p className="text-[#493329]/75 mt-1">Peak: {ing.seasonality.join(', ')}</p>
                </div>
              ))}
              {data.festivalDishes.slice(0, 4).map((fd) => (
                <Link key={fd._id} href={`/dishes/${fd.slug}`} className="rounded-xl bg-[#F3EBDD]/70 p-3.5 hover:bg-[#F3EBDD]">
                  <strong className="text-sm text-[#702D35]">{fd.name}</strong>
                  <p className="text-[#52634A]">Festivals: {fd.festivalAssociations.join(', ')}</p>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
