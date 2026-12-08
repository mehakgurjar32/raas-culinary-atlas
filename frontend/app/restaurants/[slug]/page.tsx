'use client';

import { Bookmark, Clock, ExternalLink, MapPin, Plus, ShieldAlert, ShoppingBag, Star } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { RestaurantMapDynamic } from '@/components/map/RestaurantMapDynamic';
import { useApp } from '@/components/providers/AppProvider';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';
import { MenuItemType, RestaurantItem } from '@/types';

interface ReviewItem {
  _id: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  user?: { name: string; username: string };
}

export default function RestaurantDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, refreshCart } = useApp();
  const router = useRouter();

  const [restaurant, setRestaurant] = useState<RestaurantItem | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  // Per-item variation & add-on selection state
  const [selectedVar, setSelectedVar] = useState<Record<string, string>>({});
  const [selectedAddOns, setSelectedAddOns] = useState<Record<string, string[]>>({});
  const [cartNotice, setCartNotice] = useState('');

  // Review form
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');

  const loadData = useCallback(async () => {
    try {
      const data = await apiFetch<{
        restaurant: RestaurantItem;
        menuItems: MenuItemType[];
        reviews: ReviewItem[];
      }>(`/restaurants/${encodeURIComponent(slug)}`);
      setRestaurant(data.restaurant);
      setMenuItems(data.menuItems);
      setReviews(data.reviews);
      const defaultVars: Record<string, string> = {};
      data.menuItems.forEach((m) => {
        if (m.variations?.length) defaultVars[m._id] = m.variations[0].name;
      });
      setSelectedVar(defaultVars);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAddOn = (itemId: string, addOnName: string) => {
    setSelectedAddOns((prev) => {
      const curr = prev[itemId] || [];
      return {
        ...prev,
        [itemId]: curr.includes(addOnName) ? curr.filter((x) => x !== addOnName) : [...curr, addOnName],
      };
    });
  };

  const handleAddToCart = async (item: MenuItemType) => {
    if (!user) return router.push('/login');
    setCartNotice('');
    try {
      await apiFetch('/orders/cart/items', {
        method: 'POST',
        body: JSON.stringify({
          menuItemId: item._id,
          quantity: 1,
          selectedVariationName: selectedVar[item._id],
          selectedAddOnNames: selectedAddOns[item._id] || [],
        }),
      });
      await refreshCart();
      setCartNotice(`Added "${item.name}" to your cart!`);
    } catch (err) {
      const msg = (err as Error).message;
      if (msg.includes('currently contains dishes')) {
        if (window.confirm(`${msg} Replace cart now?`)) {
          await apiFetch('/orders/cart/items', {
            method: 'POST',
            body: JSON.stringify({
              menuItemId: item._id,
              quantity: 1,
              selectedVariationName: selectedVar[item._id],
              selectedAddOnNames: selectedAddOns[item._id] || [],
              replaceCartIfDifferentRestaurant: true,
            }),
          });
          await refreshCart();
          setCartNotice(`Replaced cart and added "${item.name}".`);
        }
      } else {
        setCartNotice(msg);
      }
    }
  };

  const handleToggleSave = async () => {
    if (!user) return router.push('/login');
    if (!restaurant) return;
    const res = await apiFetch<{ saved: boolean }>('/users/saved', {
      method: 'POST',
      body: JSON.stringify({ targetType: 'restaurant', targetId: restaurant._id }),
    });
    setSaved(res.saved);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push('/login');
    if (!restaurant) return;
    await apiFetch('/restaurants/reviews', {
      method: 'POST',
      body: JSON.stringify({
        targetType: 'restaurant',
        targetId: restaurant._id,
        ...reviewForm,
      }),
    });
    setReviewForm({ rating: 5, title: '', comment: '' });
    setReviewMsg('Review published!');
    await loadData();
  };

  if (loading) return <div className="p-16 text-center font-serif text-xl text-[#702D35]">Loading Kitchen...</div>;
  if (!restaurant) return <div className="p-16 text-center">Restaurant not found.</div>;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <div className="raas-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 h-72 lg:h-auto relative">
          <HeritageImage src={restaurant.photos?.[0]} alt={restaurant.name} className="h-full w-full object-cover" />
          {restaurant.isSampleData && (
            <span className="absolute top-4 left-4 rounded-full bg-[#493329]/90 px-3 py-1 text-xs font-semibold text-[#D5AE69]">
              Development Sample Kitchen
            </span>
          )}
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#52634A]">
              {restaurant.categories.join(' · ')}
            </span>
            <button
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${
                saved ? 'bg-[#702D35] text-[#FFF9EF] border-[#702D35]' : 'border-[#D5AE69] text-[#702D35]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> {saved ? 'Saved' : 'Save'}
            </button>
          </div>

          <h1 className="font-serif text-4xl font-bold text-[#702D35]">{restaurant.name}</h1>
          <p className="text-sm text-[#493329]/85">{restaurant.description}</p>
          <div className="flex flex-wrap items-center gap-2.5">
            {restaurant.websiteUrl ? (
              <a
                href={restaurant.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--raas-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--raas-accent)] hover:bg-[var(--raas-accent)] hover:text-[#FFF8EF] transition-colors"
              >
                Official Kitchen Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ) : (
              <a
                href={`/restaurants/${restaurant.slug}/website`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--raas-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--raas-accent)] hover:bg-[var(--raas-accent)] hover:text-[#FFF8EF] transition-colors"
              >
                Open Kitchen Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {restaurant.location?.coordinates?.length === 2 && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${restaurant.location.coordinates[1]},${restaurant.location.coordinates[0]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-4 py-1.5 text-xs font-semibold text-[var(--raas-heading)] hover:border-[var(--raas-primary)] transition-colors"
              >
                Google Maps Directions <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          {restaurant.heritageStory && (
            <p className="text-xs italic text-[#702D35]/85 border-l-2 border-[#D5AE69] pl-3">
              {restaurant.heritageStory}
            </p>
          )}

          <div className="flex flex-wrap gap-4 text-xs text-[#493329]">
            <span className="flex items-center gap-1 font-bold text-[#702D35]">
              <Star className="w-4 h-4 fill-[#D5AE69] text-[#D5AE69]" /> {restaurant.averageRating.toFixed(1)} ({restaurant.reviewCount} reviews)
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#52634A]" /> {restaurant.address}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#52634A]" /> Est. prep ~{restaurant.estimatedPrepMinutes} mins
            </span>
          </div>

          {/* Fulfillment honesty notice */}
          <div
            className={`rounded-xl px-4 py-2.5 text-xs flex items-center gap-2 ${
              restaurant.deliveryAvailable
                ? 'bg-[#52634A]/12 text-[#52634A]'
                : 'bg-[#D5AE69]/25 text-[#493329]'
            }`}
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            {restaurant.deliveryAvailable
              ? `Delivery available (₹${restaurant.deliveryFeeInr} fee) & Pickup available.`
              : 'Heritage Pickup Only — this kitchen does not claim delivery where no delivery arrangement exists.'}
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-3xl font-bold text-[#702D35]">Live Kitchen Menu</h2>
          {cartNotice && (
            <span className="rounded-full bg-[#52634A] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF]">
              {cartNotice}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {menuItems.map((item) => (
            <div key={item._id} className="raas-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#52634A] font-semibold">
                      {item.category} · {item.dietaryType}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#702D35]">{item.name}</h3>
                    {item.regionalName && <p className="font-indic text-sm text-[#493329]/70">{item.regionalName}</p>}
                  </div>
                  <span className="font-serif text-2xl font-bold text-[#702D35]">₹{item.priceInr}</span>
                </div>
                <p className="text-xs text-[#493329]/85">{item.description}</p>

                {item.variations?.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-semibold text-[#702D35] mb-1">Portion / Variation</p>
                    <div className="flex flex-wrap gap-2">
                      {item.variations.map((v) => (
                        <button
                          key={v.name}
                          type="button"
                          onClick={() => setSelectedVar({ ...selectedVar, [item._id]: v.name })}
                          className={`rounded-full px-3 py-1 text-xs border ${
                            selectedVar[item._id] === v.name
                              ? 'bg-[#702D35] text-[#FFF9EF] border-[#702D35]'
                              : 'border-[#D5AE69] text-[#493329]'
                          }`}
                        >
                          {v.name} {v.priceDeltaInr > 0 ? `(+₹${v.priceDeltaInr})` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {item.addOns?.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-semibold text-[#52634A] mb-1">Optional Add-ons</p>
                    <div className="flex flex-wrap gap-2">
                      {item.addOns.map((a) => {
                        const active = (selectedAddOns[item._id] || []).includes(a.name);
                        return (
                          <button
                            key={a.name}
                            type="button"
                            onClick={() => toggleAddOn(item._id, a.name)}
                            className={`rounded-full px-3 py-1 text-xs border inline-flex items-center gap-1 ${
                              active ? 'bg-[#52634A] text-[#FFF9EF] border-[#52634A]' : 'border-[#D5AE69] text-[#493329]'
                            }`}
                          >
                            <Plus className="w-3 h-3" /> {a.name} (+₹{a.priceInr})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#D5AE69]/30">
                <span className="text-xs text-[#493329]/70">Spice: {item.spiceLevel}</span>
                <button
                  type="button"
                  disabled={!item.isAvailable}
                  onClick={() => handleAddToCart(item)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#702D35] px-5 py-2 text-xs font-semibold text-[#FFF9EF] hover:bg-[#531F25] disabled:opacity-50"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  {item.isAvailable ? 'Add to Cart' : 'Sold Out'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Map Location & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Location &amp; Coordinates</h2>
          <RestaurantMapDynamic restaurants={[restaurant]} />
        </div>

        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Voyager Reviews</h2>
          <form onSubmit={handleReviewSubmit} className="raas-card rounded-2xl p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52634A]">Leave a Review</p>
            <div className="flex gap-3">
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5 text-xs"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>{n} Stars</option>
                ))}
              </select>
              <input
                required
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                placeholder="Review headline"
                className="flex-1 rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-1.5 text-xs"
              />
            </div>
            <textarea
              required
              rows={2}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              placeholder="Share notes on texture, spice, and heritage authenticity..."
              className="w-full rounded-lg border border-[#D5AE69] bg-[#FFF9EF] p-2.5 text-xs"
            />
            {reviewMsg && <p className="text-xs text-[#52634A]">{reviewMsg}</p>}
            <button type="submit" className="rounded-full bg-[#702D35] px-5 py-1.5 text-xs font-semibold text-[#FFF9EF]">
              Publish Review
            </button>
          </form>

          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev._id} className="raas-card rounded-2xl p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="font-serif text-lg text-[#702D35]">{rev.title}</strong>
                  <span className="text-xs font-bold text-[#702D35]">★ {rev.rating}/5</span>
                </div>
                <p className="text-xs text-[#493329]/85">{rev.comment}</p>
                <p className="text-[11px] text-[#52634A]">
                  By {rev.user?.name || 'Voyager'} {rev.verifiedPurchase ? '· Verified Order' : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
