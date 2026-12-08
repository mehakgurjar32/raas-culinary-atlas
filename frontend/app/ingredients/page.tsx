'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';

interface IngredientRow {
  _id: string;
  name: string;
  slug: string;
  category: string;
  originRegion: string;
  botanicalName?: string;
  description: string;
  culinaryRole: string;
  seasonality: string[];
  regionalNames: { language: string; name: string }[];
  regionalUses: { region: string; usage: string }[];
  imageUrl: string;
  states?: { name: string; slug: string }[];
}

export default function IngredientsPage() {
  const [ingredients, setIngredients] = useState<IngredientRow[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const qs = new URLSearchParams();
    if (category !== 'All') qs.set('category', category);
    if (search.trim()) qs.set('search', search.trim());
    apiFetch<IngredientRow[]>(`/atlas/ingredients?${qs.toString()}`).then(setIngredients);
  }, [category, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
          Pantry of the Subcontinent
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">Ingredient Explorer</h1>
        <p className="text-sm text-[#493329]/80">
          Trace heirloom spices, sweeteners, wild berries, and ferments across Indian regions.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {['All', 'Spice', 'Sweetener', 'Fruit & Vegetable', 'Grain'].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                category === c ? 'bg-[#702D35] text-[#FFF9EF]' : 'border border-[#D5AE69] bg-[#FFFDF8] text-[#493329]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center rounded-full border border-[#D5AE69] bg-[#FFFDF8] px-3.5 py-1.5">
          <Search className="w-3.5 h-3.5 text-[#702D35] mr-2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ingredient or region..."
            className="bg-transparent text-xs focus:outline-none w-48"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ingredients.map((ing) => (
          <div key={ing._id} className="raas-card rounded-2xl overflow-hidden flex flex-col">
            <div className="h-44 relative">
              <HeritageImage src={ing.imageUrl} alt={ing.name} className="h-full w-full object-cover" />
              <span className="absolute top-3 left-3 rounded-full bg-[#FFF9EF]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#702D35]">
                {ing.category}
              </span>
            </div>
            <div className="p-5 space-y-2.5 flex-1">
              <h2 className="font-serif text-2xl font-bold text-[#702D35]">{ing.name}</h2>
              {ing.botanicalName && <p className="text-[11px] italic text-[#52634A]">{ing.botanicalName}</p>}
              <p className="text-xs text-[#493329]/85">{ing.description}</p>
              <div className="rounded-xl bg-[#F3EBDD]/70 p-3 text-xs space-y-1">
                <strong className="text-[#702D35]">Regional Uses:</strong>
                {ing.regionalUses.map((u, idx) => (
                  <p key={idx} className="text-[#493329]">
                    • <strong>{u.region}:</strong> {u.usage}
                  </p>
                ))}
              </div>
              {ing.states && ing.states.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {ing.states.map((st) => (
                    <Link key={st.slug} href={`/explore/${st.slug}`} className="rounded-full border border-[#D5AE69] px-2.5 py-0.5 text-[10px] text-[#702D35] hover:bg-[#702D35] hover:text-[#FFF9EF]">
                      {st.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
