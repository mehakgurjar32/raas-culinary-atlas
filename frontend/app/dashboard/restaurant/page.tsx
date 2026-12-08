'use client';

import { ChefHat, Check, Plus, Store, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';
import { CityItem, MenuItemType, RestaurantItem } from '@/types';

interface OwnerDashboardBundle {
  restaurants: RestaurantItem[];
  menuItems: MenuItemType[];
  orders: {
    _id: string;
    orderNumber: string;
    restaurant: string;
    restaurantName: string;
    fulfillmentType: 'delivery' | 'pickup';
    status: string;
    pricing: { totalInr: number };
    items: { name: string; quantity: number }[];
    user?: { name: string; email: string };
  }[];
  stats: { totalOrders: number; totalRevenueInr: number; menuCount: number };
}

export default function RestaurantOwnerDashboard() {
  const { user, authLoading } = useApp();
  const router = useRouter();
  const [bundle, setBundle] = useState<OwnerDashboardBundle | null>(null);
  const [cities, setCities] = useState<CityItem[]>([]);
  const [selectedRestId, setSelectedRestId] = useState('');
  const [notice, setNotice] = useState('');

  const [newRest, setNewRest] = useState({
    name: '',
    description: '',
    address: '',
    cityId: '',
    cuisines: 'Regional Indian',
    category: 'Heritage Eateries',
    averageCostForTwo: 450,
    deliveryAvailable: true,
    pickupAvailable: true,
    websiteUrl: '',
  });

  const [newMenu, setNewMenu] = useState({
    name: '',
    description: '',
    category: 'Specialities',
    priceInr: 180,
    dietaryType: 'Vegetarian',
    spiceLevel: 'Medium',
  });

  const loadDashboard = useCallback(async () => {
    const [data, cityRes] = await Promise.all([
      apiFetch<OwnerDashboardBundle>('/restaurants/owner/dashboard'),
      apiFetch<{ cities: CityItem[] }>('/atlas/cities?limit=40'),
    ]);
    setBundle(data);
    setCities(cityRes.cities);
    if (data.restaurants[0] && !selectedRestId) setSelectedRestId(data.restaurants[0]._id);
    if (cityRes.cities[0] && !newRest.cityId) setNewRest((p) => ({ ...p, cityId: cityRes.cities[0]._id }));
  }, [selectedRestId, newRest.cityId]);

  useEffect(() => {
    if (!authLoading && (!user || !['restaurant_owner', 'admin'].includes(user.role))) {
      router.push('/login');
      return;
    }
    if (user) loadDashboard();
  }, [authLoading, user, router, loadDashboard]);

  // Real-time incoming orders via Socket.IO
  useEffect(() => {
    if (!bundle?.restaurants?.length) return;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', { withCredentials: true });
    bundle.restaurants.forEach((r) => socket.emit('join:restaurant', r._id));
    socket.on('order:created', () => loadDashboard());
    socket.on('order:status_updated', () => loadDashboard());
    return () => {
      socket.disconnect();
    };
  }, [bundle?.restaurants, loadDashboard]);

  const handleRegisterRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    await apiFetch('/restaurants/owner/register', {
      method: 'POST',
      body: JSON.stringify({
        name: newRest.name,
        description: newRest.description,
        address: newRest.address,
        cityId: newRest.cityId,
        cuisines: newRest.cuisines.split(',').map((s) => s.trim()),
        categories: [newRest.category],
        averageCostForTwo: Number(newRest.averageCostForTwo),
        deliveryAvailable: newRest.deliveryAvailable,
        deliveryRadiusKm: newRest.deliveryAvailable ? 6 : 0,
        deliveryFeeInr: newRest.deliveryAvailable ? 35 : 0,
        pickupAvailable: newRest.pickupAvailable,
        websiteUrl: newRest.websiteUrl,
        priceTier: '₹₹',
      }),
    });
    setNotice('Kitchen registered and submitted for verification!');
    setNewRest({ ...newRest, name: '', description: '', address: '' });
    await loadDashboard();
  };

  const handleCreateMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestId) return;
    await apiFetch(`/restaurants/owner/${selectedRestId}/menu`, {
      method: 'POST',
      body: JSON.stringify(newMenu),
    });
    setNotice('Menu item added to MongoDB!');
    setNewMenu({ ...newMenu, name: '', description: '' });
    await loadDashboard();
  };

  const handleToggleItem = async (item: MenuItemType) => {
    await apiFetch(`/restaurants/owner/menu/${item._id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    await loadDashboard();
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    await apiFetch(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setNotice(`Order transitioned to ${status.replace(/_/g, ' ')}.`);
    await loadDashboard();
  };

  if (!bundle) return <div className="p-16 text-center font-serif text-xl text-[#702D35]">Loading Kitchen Portal...</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#52634A]">
            Partner Operations · Live Socket.IO Feed
          </span>
          <h1 className="font-serif text-4xl font-bold text-[#702D35]">Restaurant Owner Dashboard</h1>
        </div>
        {notice && (
          <span className="rounded-full bg-[#52634A] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]">
            {notice}
          </span>
        )}
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="raas-card rounded-2xl p-5">
          <span className="text-xs text-[#493329]/70">Managed Kitchens</span>
          <p className="font-serif text-3xl font-bold text-[#702D35] mt-1">{bundle.restaurants.length}</p>
        </div>
        <div className="raas-card rounded-2xl p-5">
          <span className="text-xs text-[#493329]/70">Total Orders</span>
          <p className="font-serif text-3xl font-bold text-[#702D35] mt-1">{bundle.stats.totalOrders}</p>
        </div>
        <div className="raas-card rounded-2xl p-5">
          <span className="text-xs text-[#493329]/70">Gross Sales</span>
          <p className="font-serif text-3xl font-bold text-[#52634A] mt-1">₹{bundle.stats.totalRevenueInr}</p>
        </div>
      </div>

      {/* Incoming Orders */}
      <div className="raas-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#702D35]">Incoming &amp; Active Orders</h2>
        {bundle.orders.length === 0 ? (
          <p className="text-sm text-[#493329]/75">No orders placed yet for your kitchens.</p>
        ) : (
          <div className="space-y-3">
            {bundle.orders.map((o) => (
              <div key={o._id} className="rounded-xl border border-[#D5AE69]/50 bg-[#FFF9EF] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-[#702D35]">{o.orderNumber}</strong>
                    <span className="rounded-full bg-[#702D35]/10 px-2.5 py-0.5 font-semibold text-[#702D35]">
                      {o.status.replace(/_/g, ' ')}
                    </span>
                    <span className="uppercase text-[#52634A] font-semibold">{o.fulfillmentType}</span>
                  </div>
                  <p className="text-[#493329]">
                    {o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')} · <strong>₹{o.pricing.totalInr}</strong>
                  </p>
                  <p className="text-[#493329]/70">Customer: {o.user?.name || 'Voyager'}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {o.status === 'placed' && (
                    <>
                      <button
                        onClick={() => handleOrderStatus(o._id, 'confirmed')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#52634A] px-3.5 py-1.5 text-xs font-semibold text-[#FFF9EF]"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleOrderStatus(o._id, 'cancelled')}
                        className="inline-flex items-center gap-1 rounded-full border border-red-400 px-3.5 py-1.5 text-xs font-semibold text-red-700"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {o.status === 'confirmed' && (
                    <button
                      onClick={() => handleOrderStatus(o._id, 'preparing')}
                      className="rounded-full bg-[#702D35] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]"
                    >
                      Mark Preparing
                    </button>
                  )}
                  {o.status === 'preparing' && (
                    <button
                      onClick={() =>
                        handleOrderStatus(
                          o._id,
                          o.fulfillmentType === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup'
                        )
                      }
                      className="rounded-full bg-[#702D35] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]"
                    >
                      {o.fulfillmentType === 'delivery' ? 'Out for Delivery' : 'Ready for Pickup'}
                    </button>
                  )}
                  {(o.status === 'out_for_delivery' || o.status === 'ready_for_pickup') && (
                    <button
                      onClick={() => handleOrderStatus(o._id, 'delivered')}
                      className="rounded-full bg-[#52634A] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]"
                    >
                      Complete Delivery / Handover
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Menu Manager + Register New Kitchen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 raas-card rounded-2xl p-6 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <ChefHat className="w-5 h-5" /> Menu Manager
          </h2>

          {bundle.restaurants.length > 0 && (
            <form onSubmit={handleCreateMenuItem} className="space-y-3 rounded-xl bg-[#F3EBDD]/60 p-4 border border-[#D5AE69]/40">
              <p className="text-xs font-semibold text-[#52634A] flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Menu Dish
              </p>
              <select
                value={selectedRestId}
                onChange={(e) => setSelectedRestId(e.target.value)}
                className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5 text-xs"
              >
                {bundle.restaurants.map((r) => (
                  <option key={r._id} value={r._id}>{r.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="Dish name"
                  value={newMenu.name}
                  onChange={(e) => setNewMenu({ ...newMenu, name: e.target.value })}
                  className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5 text-xs"
                />
                <input
                  required
                  type="number"
                  placeholder="Price INR"
                  value={newMenu.priceInr}
                  onChange={(e) => setNewMenu({ ...newMenu, priceInr: Number(e.target.value) })}
                  className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5 text-xs"
                />
              </div>
              <input
                required
                placeholder="Description"
                value={newMenu.description}
                onChange={(e) => setNewMenu({ ...newMenu, description: e.target.value })}
                className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5 text-xs"
              />
              <button type="submit" className="rounded-full bg-[#702D35] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]">
                Save Menu Item
              </button>
            </form>
          )}

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {bundle.menuItems.map((m) => (
              <div key={m._id} className="rounded-xl border border-[#D5AE69]/40 bg-[#FFF9EF] p-3 flex items-center justify-between text-xs">
                <div>
                  <strong className="text-[#702D35]">{m.name}</strong> · ₹{m.priceInr}
                  <p className="text-[#493329]/70">{m.category}</p>
                </div>
                <button
                  onClick={() => handleToggleItem(m)}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    m.isAvailable ? 'bg-[#52634A]/15 text-[#52634A]' : 'bg-red-100 text-red-700'
                  }`}
                >
                  {m.isAvailable ? 'Available' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <Store className="w-5 h-5" /> Register a Kitchen
          </h2>
          <form onSubmit={handleRegisterRestaurant} className="space-y-3 text-xs">
            <input
              required
              placeholder="Kitchen / Restaurant Name"
              value={newRest.name}
              onChange={(e) => setNewRest({ ...newRest, name: e.target.value })}
              className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3.5 py-2"
            />
            <textarea
              required
              rows={3}
              placeholder="Heritage description & craft story..."
              value={newRest.description}
              onChange={(e) => setNewRest({ ...newRest, description: e.target.value })}
              className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] p-3"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newRest.cityId}
                onChange={(e) => setNewRest({ ...newRest, cityId: e.target.value })}
                className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
              >
                {cities.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}, {c.stateName}</option>
                ))}
              </select>
              <input
                required
                placeholder="Cuisines (comma separated)"
                value={newRest.cuisines}
                onChange={(e) => setNewRest({ ...newRest, cuisines: e.target.value })}
                className="rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
              />
            </div>
            <input
              required
              placeholder="Street Address"
              value={newRest.address}
              onChange={(e) => setNewRest({ ...newRest, address: e.target.value })}
              className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3.5 py-2"
            />
            <input
              type="url"
              placeholder="Official Kitchen Website URL (optional, e.g. https://...)"
              value={newRest.websiteUrl}
              onChange={(e) => setNewRest({ ...newRest, websiteUrl: e.target.value })}
              className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-3.5 py-2"
            />
            <div className="flex items-center gap-5 pt-1">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newRest.deliveryAvailable}
                  onChange={(e) => setNewRest({ ...newRest, deliveryAvailable: e.target.checked })}
                />
                Delivery Available
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={newRest.pickupAvailable}
                  onChange={(e) => setNewRest({ ...newRest, pickupAvailable: e.target.checked })}
                />
                Pickup Available
              </label>
            </div>
            <button type="submit" className="rounded-full bg-[#702D35] px-5 py-2 font-semibold text-[#FFF9EF]">
              Register Kitchen
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
