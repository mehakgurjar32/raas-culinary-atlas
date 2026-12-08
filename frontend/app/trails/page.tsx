'use client';

import { Bookmark, Clock, Plus, Route as RouteIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';
import { CityItem } from '@/types';

interface TrailRow {
  _id: string;
  title: string;
  slug: string;
  subtitle: string;
  cityName: string;
  stateName: string;
  travelMode: string;
  durationHours: number;
  distanceKm: number;
  estimatedBudgetInr: number;
  bestTimeOfDay: string;
  heroImage: string;
  savedCount: number;
  stops: { orderIndex: number; title: string; recommendedDishName: string }[];
}

export default function FoodTrailsPage() {
  const { user } = useApp();
  const router = useRouter();
  const [trails, setTrails] = useState<TrailRow[]>([]);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [travelMode, setTravelMode] = useState('all');
  const [showBuilder, setShowBuilder] = useState(false);

  const [form, setForm] = useState({
    title: '',
    cityId: '',
    description: '',
    travelMode: 'walking' as 'walking' | 'driving' | 'mixed',
    durationHours: 3,
    distanceKm: 3,
    estimatedBudgetInr: 600,
    bestTimeOfDay: 'Evening' as 'Morning' | 'Afternoon' | 'Evening' | 'Full Day',
    stop1Title: '',
    stop1Dish: '',
    stop1Notes: '',
    stop2Title: '',
    stop2Dish: '',
    stop2Notes: '',
  });

  const loadTrails = useCallback(async () => {
    const qs = travelMode === 'all' ? '' : `?travelMode=${travelMode}`;
    const [list, cityRes] = await Promise.all([
      apiFetch<TrailRow[]>(`/community/trails${qs}`),
      apiFetch<{ cities: CityItem[] }>('/atlas/cities?limit=35'),
    ]);
    setTrails(list);
    setCities(cityRes.cities);
    if (cityRes.cities[0] && !form.cityId) {
      setForm((p) => ({ ...p, cityId: cityRes.cities[0]._id }));
    }
  }, [travelMode, form.cityId]);

  useEffect(() => {
    loadTrails();
  }, [loadTrails]);

  const handleSaveTrail = async (trailId: string) => {
    if (!user) return router.push('/login');
    await apiFetch('/users/saved', {
      method: 'POST',
      body: JSON.stringify({ targetType: 'foodTrail', targetId: trailId }),
    });
    await loadTrails();
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    const created = await apiFetch<{ slug: string }>('/community/trails', {
      method: 'POST',
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        cityId: form.cityId,
        travelMode: form.travelMode,
        durationHours: Number(form.durationHours),
        distanceKm: Number(form.distanceKm),
        estimatedBudgetInr: Number(form.estimatedBudgetInr),
        bestTimeOfDay: form.bestTimeOfDay,
        stops: [
          {
            title: form.stop1Title,
            recommendedDishName: form.stop1Dish,
            notes: form.stop1Notes || 'First stop',
          },
          ...(form.stop2Title
            ? [
                {
                  title: form.stop2Title,
                  recommendedDishName: form.stop2Dish,
                  notes: form.stop2Notes || 'Second stop',
                },
              ]
            : []),
        ],
      }),
    });
    router.push(`/trails/${created.slug}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
            Walking &amp; Driving Routes
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35] mt-1">
            Curated &amp; Personal Food Trails
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'walking', 'driving'].map((m) => (
            <button
              key={m}
              onClick={() => setTravelMode(m)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                travelMode === m ? 'bg-[#702D35] text-[#FFF9EF]' : 'border border-[#D5AE69] bg-[#FFFDF8]'
              }`}
            >
              {m === 'all' ? 'All Modes' : m}
            </button>
          ))}
          <button
            onClick={() => setShowBuilder(!showBuilder)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#52634A] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]"
          >
            <Plus className="w-3.5 h-3.5" /> Build Custom Trail
          </button>
        </div>
      </div>

      {showBuilder && (
        <form onSubmit={handleCreateCustom} className="raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Create Personal Food Trail</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input
              required
              placeholder="Trail Title (e.g. Old Jaipur Morning Chai Walk)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
            <select
              value={form.cityId}
              onChange={(e) => setForm({ ...form, cityId: e.target.value })}
              className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              {cities.map((c) => (
                <option key={c._id} value={c._id}>{c.name}, {c.stateName}</option>
              ))}
            </select>
            <select
              value={form.travelMode}
              onChange={(e) => setForm({ ...form, travelMode: e.target.value as 'walking' | 'driving' | 'mixed' })}
              className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              <option value="walking">Walking Trail</option>
              <option value="driving">Driving Route</option>
              <option value="mixed">Mixed Transit</option>
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Describe the flavours and neighbourhood atmosphere..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] p-3 text-xs"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#F3EBDD]/60 p-3 space-y-2">
              <strong className="text-[#702D35]">Stop 1</strong>
              <input
                required
                placeholder="Stop Name / Stall"
                value={form.stop1Title}
                onChange={(e) => setForm({ ...form, stop1Title: e.target.value })}
                className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5"
              />
              <input
                required
                placeholder="Must-Try Dish"
                value={form.stop1Dish}
                onChange={(e) => setForm({ ...form, stop1Dish: e.target.value })}
                className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5"
              />
            </div>
            <div className="rounded-xl bg-[#F3EBDD]/60 p-3 space-y-2">
              <strong className="text-[#702D35]">Stop 2 (Optional)</strong>
              <input
                placeholder="Stop Name / Stall"
                value={form.stop2Title}
                onChange={(e) => setForm({ ...form, stop2Title: e.target.value })}
                className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5"
              />
              <input
                placeholder="Must-Try Dish"
                value={form.stop2Dish}
                onChange={(e) => setForm({ ...form, stop2Dish: e.target.value })}
                className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5"
              />
            </div>
          </div>
          <button type="submit" className="rounded-full bg-[#702D35] px-6 py-2 text-xs font-semibold text-[#FFF9EF]">
            Publish Food Trail
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {trails.map((trail) => (
          <div key={trail._id} className="raas-card rounded-2xl overflow-hidden flex flex-col">
            <div className="h-52 relative">
              <HeritageImage src={trail.heroImage} alt={trail.title} className="h-full w-full object-cover" />
              <span className="absolute top-3 left-3 rounded-full bg-[#702D35] px-3 py-1 text-[11px] font-semibold text-[#FFF9EF] uppercase">
                {trail.cityName} · {trail.travelMode}
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#702D35]">{trail.title}</h2>
                <p className="text-xs text-[#493329]/80 mt-1">{trail.subtitle}</p>
                <div className="mt-3 space-y-1 text-xs text-[#493329]">
                  {trail.stops.map((s) => (
                    <p key={s.orderIndex}>
                      <strong>{s.orderIndex}. {s.title}:</strong> {s.recommendedDishName}
                    </p>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-[#D5AE69]/35 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#52634A]">
                  <Clock className="w-3.5 h-3.5" /> {trail.durationHours}h · {trail.distanceKm} km · ~₹{trail.estimatedBudgetInr}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleSaveTrail(trail._id)}
                    className="inline-flex items-center gap-1 text-[#702D35] hover:underline"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> {trail.savedCount}
                  </button>
                  <Link href={`/trails/${trail.slug}`} className="font-semibold text-[#702D35] inline-flex items-center gap-1">
                    <RouteIcon className="w-3.5 h-3.5" /> Open Route →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
