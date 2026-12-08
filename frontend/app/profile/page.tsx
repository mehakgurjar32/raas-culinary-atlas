'use client';

import {
  Bookmark,
  Check,
  Compass,
  LogOut,
  MapPin,
  Monitor,
  Moon,
  Palette,
  Plus,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';
import { RAAS_THEMES } from '@/lib/themes';

interface ProfileBundle {
  user: {
    _id: string;
    name: string;
    username: string;
    email: string;
    role: string;
    isEmailVerified: boolean;
    bio?: string;
    favouriteCuisines: string[];
    dietaryPreferences: string[];
  };
  passport?: {
    passportNumber: string;
    culinaryRank: string;
    stamps: { stampCode: string; title: string; regionName: string }[];
  };
  addresses: {
    _id: string;
    label: string;
    recipientName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
  }[];
  saved: {
    dishes: { _id: string; name: string; slug: string; stateName: string }[];
    cities: { _id: string; name: string; slug: string; stateName: string }[];
    restaurants: { _id: string; name: string; slug: string; cityName: string }[];
  };
  recentOrders: {
    _id: string;
    orderNumber: string;
    restaurantName: string;
    status: string;
    pricing: { totalInr: number };
  }[];
  aiHistory: { id: string; title: string; messageCount: number }[];
}

export default function ProfilePage() {
  const {
    user,
    authLoading,
    logout,
    refreshUser,
    themeId,
    setThemeId,
    appearance,
    setAppearance,
  } = useApp();
  const router = useRouter();
  const [bundle, setBundle] = useState<ProfileBundle | null>(null);
  const [bio, setBio] = useState('');
  const [dietaryText, setDietaryText] = useState('');
  const [cuisinesText, setCuisinesText] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    recipientName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });

  const loadBundle = useCallback(async () => {
    try {
      const data = await apiFetch<ProfileBundle>('/users/profile');
      setBundle(data);
      setBio(data.user.bio || '');
      setDietaryText((data.user.dietaryPreferences || []).join(', '));
      setCuisinesText((data.user.favouriteCuisines || []).join(', '));
    } catch {
      // handled by redirect
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) loadBundle();
  }, [authLoading, user, router, loadBundle]);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveNotice('');
    await apiFetch('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        bio,
        dietaryPreferences: dietaryText.split(',').map((s) => s.trim()).filter(Boolean),
        favouriteCuisines: cuisinesText.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    setSaveNotice('Preferences saved to MongoDB.');
    await refreshUser();
    await loadBundle();
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/users/addresses', {
      method: 'POST',
      body: JSON.stringify({ ...newAddr, country: 'India', isDefault: true }),
    });
    setNewAddr({ label: 'Home', recipientName: '', phone: '', line1: '', city: '', state: '', pincode: '' });
    await loadBundle();
  };

  const handleDeleteAddress = async (id: string) => {
    await apiFetch(`/users/addresses/${id}`, { method: 'DELETE' });
    await loadBundle();
  };

  if (authLoading || !bundle) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center font-serif text-xl text-[var(--raas-heading)]">Loading your RAAS Dossier...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="raas-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--raas-accent)]">
            <span>@{bundle.user.username}</span>
            <span>·</span>
            <span>{bundle.user.role.replace(/_/g, ' ')}</span>
            <span>·</span>
            <span>{bundle.user.isEmailVerified ? 'Verified Email' : 'Email Pending Verification'}</span>
          </div>
          <h1 className="font-serif text-4xl font-bold text-[var(--raas-heading)] mt-1">{bundle.user.name}</h1>
          <p className="text-sm text-[var(--raas-ink-muted)] mt-1">{bundle.user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/passport"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--raas-surface-alt)] border border-[var(--raas-border)] px-4 py-2 text-xs font-semibold text-[var(--raas-heading)]"
          >
            <Compass className="w-4 h-4" /> Passport ({bundle.passport?.stamps.length || 0} Stamps)
          </Link>
          <button
            onClick={async () => {
              await logout();
              router.push('/');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-400 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-500/10"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {/* Appearance & Theme Customization inside Profile Settings */}
      <div className="raas-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[var(--raas-heading)] flex items-center gap-2">
              <Palette className="w-5 h-5" /> Atelier Appearance &amp; Theme Settings
            </h2>
            <p className="text-xs text-[var(--raas-ink-muted)] mt-0.5">
              Customize your RAAS experience across 5 regional colour palettes and Light / Dark / System mode.
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-[var(--raas-surface-alt)] p-1 text-xs font-medium border border-[var(--raas-border)]">
            <button
              type="button"
              onClick={() => setAppearance('light')}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 ${
                appearance === 'light' ? 'bg-[var(--raas-surface)] text-[var(--raas-heading)] font-semibold shadow-xs' : 'text-[var(--raas-ink-muted)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => setAppearance('dark')}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 ${
                appearance === 'dark' ? 'bg-[var(--raas-surface)] text-[var(--raas-heading)] font-semibold shadow-xs' : 'text-[var(--raas-ink-muted)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
            <button
              type="button"
              onClick={() => setAppearance('system')}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 ${
                appearance === 'system' ? 'bg-[var(--raas-surface)] text-[var(--raas-heading)] font-semibold shadow-xs' : 'text-[var(--raas-ink-muted)]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> System
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {RAAS_THEMES.map((theme) => {
            const active = theme.id === themeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => setThemeId(theme.id)}
                className={`rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? 'border-2 border-[var(--raas-primary)] bg-[var(--raas-surface-alt)] shadow-md'
                    : 'border-[var(--raas-border)] bg-[var(--raas-surface)] hover:border-[var(--raas-primary)]'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-2.5">
                  {theme.swatches.map((hex, idx) => (
                    <span
                      key={idx}
                      className="h-5 w-5 rounded-full border border-black/15 shadow-xs"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <p className="font-serif text-lg font-bold text-[var(--raas-heading)] flex items-center justify-between">
                  {theme.name}
                  {active && <Check className="w-4 h-4 text-[var(--raas-accent)]" />}
                </p>
                <p className="text-[11px] text-[var(--raas-ink-muted)] mt-0.5">{theme.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferences & Addresses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 raas-card rounded-3xl p-6">
          <h2 className="font-serif text-2xl font-bold text-[var(--raas-heading)] mb-4">Culinary Preferences</h2>
          <form onSubmit={handleSavePreferences} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--raas-ink-muted)] mb-1">Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-[var(--raas-border)] bg-[var(--raas-bg)] p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--raas-ink-muted)] mb-1">
                Dietary Preferences (comma-separated)
              </label>
              <input
                type="text"
                value={dietaryText}
                onChange={(e) => setDietaryText(e.target.value)}
                placeholder="Vegetarian, Jain-Friendly, Low Spice"
                className="w-full rounded-xl border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[var(--raas-ink-muted)] mb-1">
                Favourite Regional Cuisines
              </label>
              <input
                type="text"
                value={cuisinesText}
                onChange={(e) => setCuisinesText(e.target.value)}
                placeholder="Awadhi, Malabar, Rajasthani, Bengali"
                className="w-full rounded-xl border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3.5 py-2 text-sm"
              />
            </div>
            {saveNotice && <p className="text-xs font-medium text-[var(--raas-accent)]">{saveNotice}</p>}
            <button
              type="submit"
              className="rounded-full px-6 py-2.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
            >
              Save Profile
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 raas-card rounded-3xl p-6 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-[var(--raas-heading)]">Saved Delivery Addresses</h2>
          <div className="space-y-2.5">
            {bundle.addresses.map((a) => (
              <div
                key={a._id}
                className="rounded-xl border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] p-3.5 flex items-start justify-between gap-2"
              >
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-[var(--raas-heading)]">
                    {a.label} · {a.recipientName} ({a.phone})
                  </p>
                  <p className="text-[var(--raas-ink-muted)]">
                    {a.line1}, {a.city}, {a.state} – {a.pincode}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteAddress(a._id)}
                  className="text-red-600 hover:text-red-800 p-1"
                  aria-label="Delete address"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="space-y-2.5 pt-3 border-t border-[var(--raas-border)]">
            <p className="text-xs font-semibold text-[var(--raas-accent)] flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add New Address
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Recipient Name"
                value={newAddr.recipientName}
                onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })}
                className="rounded-lg border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs"
              />
              <input
                required
                placeholder="Phone"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="rounded-lg border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs"
              />
            </div>
            <input
              required
              placeholder="Street Address"
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              className="w-full rounded-lg border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="rounded-lg border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs"
              />
              <input
                required
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="rounded-lg border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs"
              />
              <input
                required
                placeholder="Pincode"
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                className="rounded-lg border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs"
              />
            </div>
            <button
              type="submit"
              className="rounded-full px-4 py-1.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--raas-accent)', color: '#FFF8EF' }}
            >
              Save Address
            </button>
          </form>
        </div>
      </div>

      {/* Saved Items, Orders, AI History */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="raas-card rounded-2xl p-5">
          <h3 className="font-serif text-xl font-bold text-[var(--raas-heading)] flex items-center gap-2 mb-3">
            <Bookmark className="w-4 h-4" /> Saved Atlas Bookmarks
          </h3>
          <div className="space-y-2 text-xs">
            {bundle.saved.dishes.map((d) => (
              <Link key={d._id} href={`/dishes/${d.slug}`} className="block rounded-lg bg-[var(--raas-surface-alt)] p-2">
                <strong>{d.name}</strong> · {d.stateName}
              </Link>
            ))}
            {bundle.saved.cities.map((c) => (
              <Link key={c._id} href={`/explore/india/${c.slug}`} className="block rounded-lg bg-[var(--raas-surface-alt)] p-2">
                <MapPin className="w-3 h-3 inline mr-1" /> {c.name} ({c.stateName})
              </Link>
            ))}
            {bundle.saved.restaurants.map((r) => (
              <Link key={r._id} href={`/restaurants/${r.slug}`} className="block rounded-lg bg-[var(--raas-surface-alt)] p-2">
                {r.name} · {r.cityName}
              </Link>
            ))}
          </div>
        </div>

        <div className="raas-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-xl font-bold text-[var(--raas-heading)] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" /> Recent Orders
            </h3>
            <Link href="/orders" className="text-xs text-[var(--raas-accent)] hover:underline">All Orders</Link>
          </div>
          <div className="space-y-2 text-xs">
            {bundle.recentOrders.slice(0, 5).map((o) => (
              <Link key={o._id} href={`/orders/${o._id}`} className="block rounded-lg bg-[var(--raas-surface-alt)] p-2.5">
                <div className="flex justify-between font-semibold text-[var(--raas-heading)]">
                  <span>{o.orderNumber}</span>
                  <span>₹{o.pricing.totalInr}</span>
                </div>
                <p className="text-[var(--raas-ink-muted)]">{o.restaurantName} · {o.status.replace(/_/g, ' ')}</p>
              </Link>
            ))}
          </div>
        </div>

        <div className="raas-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-xl font-bold text-[var(--raas-heading)] flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> Swaad Conversations
            </h3>
            <Link href="/swaad" className="text-xs text-[var(--raas-accent)] hover:underline">Open Swaad</Link>
          </div>
          <div className="space-y-2 text-xs">
            {bundle.aiHistory.slice(0, 5).map((c) => (
              <Link key={c.id} href={`/swaad?conversationId=${c.id}`} className="block rounded-lg bg-[var(--raas-surface-alt)] p-2.5">
                <p className="font-semibold text-[var(--raas-heading)] truncate">{c.title}</p>
                <p className="text-[var(--raas-ink-muted)]">{c.messageCount} messages</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
