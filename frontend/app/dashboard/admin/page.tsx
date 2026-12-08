'use client';

import { CheckCircle2, Plus, ShieldCheck, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';
import { StateItem } from '@/types';

interface AdminStats {
  usersCount: number;
  statesCount: number;
  citiesCount: number;
  dishesCount: number;
  restaurantsCount: number;
  pendingRestaurantsCount: number;
  storiesCount: number;
  ordersCount: number;
  grossOrderVolumeInr: number;
}

interface AdminQueues {
  restaurants: { _id: string; name: string; cityName: string; verificationStatus: string; isSampleData: boolean }[];
  stories: { _id: string; title: string; epistemicClassification: string; verificationStatus: string }[];
  posts: { _id: string; title: string; postType: string; moderationStatus: string }[];
  orders: { _id: string; orderNumber: string; restaurantName: string; status: string; pricing: { totalInr: number } }[];
}

export default function AdminDashboardPage() {
  const { user, authLoading } = useApp();
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [queues, setQueues] = useState<AdminQueues | null>(null);
  const [states, setStates] = useState<StateItem[]>([]);
  const [notice, setNotice] = useState('');

  const [newCity, setNewCity] = useState({
    name: '',
    stateId: '',
    tagline: '',
    introduction: '',
    culinaryHeritage: '',
    signatureFlavours: '',
    heroImage: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80',
  });

  const [newDish, setNewDish] = useState({
    name: '',
    stateId: '',
    categories: 'Hidden Regional Gems',
    description: '',
    ingredients: '',
    preparationMethod: '',
    culturalSignificance: '',
    historicalBackground: '',
    originAndTraditions: '',
    dietaryClassification: 'Vegetarian',
    images: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
  });

  const loadAll = useCallback(async () => {
    const [st, q, stateList] = await Promise.all([
      apiFetch<AdminStats>('/admin/stats'),
      apiFetch<AdminQueues>('/admin/queues'),
      apiFetch<StateItem[]>('/atlas/states'),
    ]);
    setStats(st);
    setQueues(q);
    setStates(stateList);
    if (stateList[0]) {
      setNewCity((p) => ({ ...p, stateId: p.stateId || stateList[0]._id }));
      setNewDish((p) => ({ ...p, stateId: p.stateId || stateList[0]._id }));
    }
  }, []);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
      return;
    }
    if (user?.role === 'admin') loadAll();
  }, [authLoading, user, router, loadAll]);

  const handleAddCity = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/cities', {
      method: 'POST',
      body: JSON.stringify({
        ...newCity,
        signatureFlavours: newCity.signatureFlavours.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    setNotice(`City "${newCity.name}" created in MongoDB!`);
    setNewCity({ ...newCity, name: '', tagline: '', introduction: '', culinaryHeritage: '', signatureFlavours: '' });
    await loadAll();
  };

  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/dishes', {
      method: 'POST',
      body: JSON.stringify({
        ...newDish,
        categories: [newDish.categories],
        ingredients: newDish.ingredients.split(',').map((s) => s.trim()).filter(Boolean),
        preparationMethod: newDish.preparationMethod.split('\n').filter(Boolean),
        images: [newDish.images],
      }),
    });
    setNotice(`Dish "${newDish.name}" published to Atlas!`);
    setNewDish({
      ...newDish,
      name: '',
      description: '',
      ingredients: '',
      preparationMethod: '',
      culturalSignificance: '',
      historicalBackground: '',
      originAndTraditions: '',
    });
    await loadAll();
  };

  const verifyRest = async (id: string, verificationStatus: string) => {
    await apiFetch(`/admin/restaurants/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verificationStatus }),
    });
    setNotice(`Restaurant updated to ${verificationStatus}`);
    await loadAll();
  };

  const reviewStory = async (id: string, verificationStatus: string) => {
    await apiFetch(`/admin/stories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ verificationStatus }),
    });
    setNotice(`Story updated to ${verificationStatus}`);
    await loadAll();
  };

  const moderatePost = async (id: string, moderationStatus: string) => {
    await apiFetch(`/admin/posts/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ moderationStatus }),
    });
    setNotice(`Post moderation set to ${moderationStatus}`);
    await loadAll();
  };

  if (!stats || !queues) return <div className="p-16 text-center font-serif text-xl text-[#702D35]">Loading Archivist Portal...</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
            Content Verification · Moderation · Dynamic Atlas CRUD
          </span>
          <h1 className="font-serif text-4xl font-bold text-[#702D35]">RAAS Admin Portal</h1>
        </div>
        {notice && (
          <span className="rounded-full bg-[#52634A] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]">
            {notice}
          </span>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'States & UTs', val: stats.statesCount },
          { label: 'Cities', val: stats.citiesCount },
          { label: 'Dishes', val: stats.dishesCount },
          { label: 'Kitchens', val: stats.restaurantsCount },
          { label: 'Users', val: stats.usersCount },
          { label: 'Chronicles', val: stats.storiesCount },
          { label: 'Orders', val: stats.ordersCount },
          { label: 'GMV (INR)', val: `₹${stats.grossOrderVolumeInr}` },
        ].map((s) => (
          <div key={s.label} className="raas-card rounded-2xl p-4">
            <span className="text-xs text-[#493329]/70">{s.label}</span>
            <p className="font-serif text-3xl font-bold text-[#702D35] mt-1">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Add City & Add Dish directly to MongoDB without touching source code */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAddCity} className="raas-card rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add New City to Atlas
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="City Name"
              value={newCity.name}
              onChange={(e) => setNewCity({ ...newCity, name: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
            <select
              value={newCity.stateId}
              onChange={(e) => setNewCity({ ...newCity, stateId: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              {states.map((st) => (
                <option key={st._id} value={st._id}>{st.name}</option>
              ))}
            </select>
          </div>
          <input
            required
            placeholder="Editorial Tagline"
            value={newCity.tagline}
            onChange={(e) => setNewCity({ ...newCity, tagline: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <input
            required
            placeholder="Introduction"
            value={newCity.introduction}
            onChange={(e) => setNewCity({ ...newCity, introduction: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <input
            required
            placeholder="Culinary Heritage Summary"
            value={newCity.culinaryHeritage}
            onChange={(e) => setNewCity({ ...newCity, culinaryHeritage: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <input
            required
            placeholder="Signature Flavours (comma separated)"
            value={newCity.signatureFlavours}
            onChange={(e) => setNewCity({ ...newCity, signatureFlavours: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <button type="submit" className="rounded-full bg-[#702D35] px-5 py-2 font-semibold text-[#FFF9EF]">
            Create City
          </button>
        </form>

        <form onSubmit={handleAddDish} className="raas-card rounded-2xl p-6 space-y-3 text-xs">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add New Heritage Dish
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Dish Name"
              value={newDish.name}
              onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
            <select
              value={newDish.stateId}
              onChange={(e) => setNewDish({ ...newDish, stateId: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              {states.map((st) => (
                <option key={st._id} value={st._id}>{st.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={newDish.categories}
              onChange={(e) => setNewDish({ ...newDish, categories: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              <option>Hidden Regional Gems</option>
              <option>Famous Indian Dishes</option>
              <option>Forgotten Flavours</option>
              <option>Traditional Sweets</option>
              <option>Royal Cuisine</option>
            </select>
            <select
              value={newDish.dietaryClassification}
              onChange={(e) => setNewDish({ ...newDish, dietaryClassification: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            >
              <option>Vegetarian</option>
              <option>Vegan</option>
              <option>Non-Vegetarian</option>
              <option>Pescatarian</option>
            </select>
          </div>
          <input
            required
            placeholder="Dish Description"
            value={newDish.description}
            onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <input
            required
            placeholder="Ingredients (comma-separated)"
            value={newDish.ingredients}
            onChange={(e) => setNewDish({ ...newDish, ingredients: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <input
            required
            placeholder="Preparation steps (one per line or sentence)"
            value={newDish.preparationMethod}
            onChange={(e) => setNewDish({ ...newDish, preparationMethod: e.target.value })}
            className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Cultural Significance"
              value={newDish.culturalSignificance}
              onChange={(e) => setNewDish({ ...newDish, culturalSignificance: e.target.value })}
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
            <input
              required
              placeholder="Historical Background & Origin"
              value={newDish.historicalBackground}
              onChange={(e) =>
                setNewDish({
                  ...newDish,
                  historicalBackground: e.target.value,
                  originAndTraditions: e.target.value,
                })
              }
              className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
            />
          </div>
          <button type="submit" className="rounded-full bg-[#702D35] px-5 py-2 font-semibold text-[#FFF9EF]">
            Publish Dish
          </button>
        </form>
      </div>

      {/* Verification & Moderation Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="raas-card rounded-2xl p-6 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5" /> Restaurant Verification
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {queues.restaurants.map((r) => (
              <div key={r._id} className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/40 p-3 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-[#702D35]">{r.name}</strong>
                  <p className="text-[#493329]/75">{r.cityName} · Status: {r.verificationStatus}</p>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => verifyRest(r._id, 'verified')} className="text-[#52634A] hover:underline font-semibold">
                    Verify
                  </button>
                  <button onClick={() => verifyRest(r._id, 'rejected')} className="text-red-700 hover:underline font-semibold">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="raas-card rounded-2xl p-6 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Historical Story &amp; Community Moderation</h2>
          <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
            {queues.stories.map((s) => (
              <div key={s._id} className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/40 p-3 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-[#702D35]">{s.title}</strong>
                  <p className="text-[#52634A]">{s.epistemicClassification.replace(/_/g, ' ')} · {s.verificationStatus}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => reviewStory(s._id, 'approved')} aria-label="Approve story"><CheckCircle2 className="w-4 h-4 text-[#52634A]" /></button>
                  <button onClick={() => reviewStory(s._id, 'rejected')} aria-label="Reject story"><XCircle className="w-4 h-4 text-red-700" /></button>
                </div>
              </div>
            ))}
            {queues.posts.map((p) => (
              <div key={p._id} className="rounded-xl bg-[#F3EBDD]/70 p-3 flex items-center justify-between gap-2">
                <div>
                  <strong className="text-[#702D35]">{p.title}</strong>
                  <p className="text-[#493329]/70">{p.postType} · {p.moderationStatus}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => moderatePost(p._id, 'approved')} className="text-[#52634A] font-semibold">Approve</button>
                  <button onClick={() => moderatePost(p._id, 'removed')} className="text-red-700 font-semibold">Remove</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
