'use client';

import {
  AlertTriangle,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChefHat,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { VisitRecorder } from '@/components/atlas/VisitRecorder';
import { useApp } from '@/components/providers/AppProvider';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';
import { DishItem, RestaurantItem } from '@/types';

interface DishDetailResponse {
  dish: DishItem;
  stories: {
    _id: string;
    title: string;
    subtitle: string;
    epistemicClassification: string;
    eraOrCentury?: string;
    body: string;
  }[];
  servingRestaurants: {
    menuItemId: string;
    menuItemName: string;
    priceInr: number;
    restaurant: RestaurantItem;
  }[];
  additionalRestaurants: RestaurantItem[];
}

export default function DishDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, refreshCart } = useApp();
  const router = useRouter();
  const [data, setData] = useState<DishDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<DishDetailResponse>(`/atlas/dishes/${encodeURIComponent(slug)}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleSave = async () => {
    if (!user) return router.push('/login');
    if (!data) return;
    const res = await apiFetch<{ saved: boolean }>('/users/saved', {
      method: 'POST',
      body: JSON.stringify({ targetType: 'dish', targetId: data.dish._id }),
    });
    setSaved(res.saved);
  };

  const handleAddToCart = async (menuItemId: string) => {
    if (!user) return router.push('/login');
    setFeedback('');
    try {
      await apiFetch('/orders/cart/items', {
        method: 'POST',
        body: JSON.stringify({ menuItemId, quantity: 1 }),
      });
      await refreshCart();
      setFeedback('Added dish to your RAAS cart!');
    } catch (err) {
      const msg = (err as Error).message;
      if (msg.includes('currently contains dishes')) {
        if (window.confirm(`${msg} Replace your cart?`)) {
          await apiFetch('/orders/cart/items', {
            method: 'POST',
            body: JSON.stringify({ menuItemId, quantity: 1, replaceCartIfDifferentRestaurant: true }),
          });
          await refreshCart();
          setFeedback('Cart updated with this kitchen.');
        }
      } else {
        setFeedback(msg);
      }
    }
  };

  if (loading) return <div className="p-16 text-center font-serif text-xl text-[#702D35]">Loading Dish Dossier...</div>;
  if (!data) return <div className="p-16 text-center">Dish not found.</div>;

  const { dish, stories, servingRestaurants, additionalRestaurants } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      <VisitRecorder
        targetType="dish"
        targetId={dish._id}
        title={dish.name}
        slug={dish.slug}
        regionName={dish.stateName}
      />

      {/* Header */}
      <div className="raas-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 h-72 lg:h-auto relative">
          <HeritageImage src={dish.images?.[0]} alt={dish.name} className="h-full w-full object-cover" />
          {dish.isEndangeredTradition && (
            <span className="absolute top-4 left-4 rounded-full bg-[#702D35] px-3 py-1 text-xs font-semibold text-[#D5AE69]">
              Endangered Culinary Tradition
            </span>
          )}
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2 text-xs">
              <Link href={`/explore/${dish.state?.slug || 'india'}`} className="rounded-full bg-[#F3EBDD] px-3 py-1 font-semibold text-[#702D35]">
                {dish.stateName}
              </Link>
              {dish.city && (
                <Link
                  href={`/explore/${dish.state?.slug || 'india'}/${dish.city.slug}`}
                  className="rounded-full bg-[#F3EBDD] px-3 py-1 font-semibold text-[#52634A]"
                >
                  {dish.city.name}
                </Link>
              )}
              <span className="rounded-full border border-[#D5AE69] px-3 py-1 text-[#493329]">
                {dish.dietaryClassification} · {dish.spiceLevel}
              </span>
            </div>
            <button
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold border ${
                saved ? 'bg-[#702D35] text-[#FFF9EF] border-[#702D35]' : 'border-[#D5AE69] text-[#702D35]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> {saved ? 'Saved' : 'Save Dish'}
            </button>
          </div>

          <div>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">{dish.name}</h1>
            {dish.regionalName && (
              <p className="font-indic text-xl text-[#493329]/75 mt-1">{dish.regionalName}</p>
            )}
            {dish.alternateSpellings?.length > 0 && (
              <p className="text-xs text-[#493329]/65 mt-1">
                Also known as: {dish.alternateSpellings.join(' · ')}
              </p>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#493329]/90 leading-relaxed">{dish.description}</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/40 p-3">
              <span className="text-[#493329]/65 block">Typical Local Price</span>
              <strong className="text-[#702D35]">
                ₹{dish.typicalPriceRangeInr.min} – ₹{dish.typicalPriceRangeInr.max}
              </strong>
            </div>
            <div className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/40 p-3">
              <span className="text-[#493329]/65 block">Seasonality</span>
              <strong className="text-[#702D35]">{dish.seasonalAvailability?.join(', ') || 'Year-round'}</strong>
            </div>
            <div className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/40 p-3">
              <span className="text-[#493329]/65 block">Allergens</span>
              <strong className="text-[#702D35]">{dish.allergens?.length ? dish.allergens.join(', ') : 'None noted'}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Provenance & Historical Verification */}
      <div className="raas-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#52634A]" /> Historical Provenance &amp; Cultural Significance
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#52634A]/15 px-3 py-1 text-xs font-semibold text-[#52634A]">
            <CheckCircle2 className="w-3.5 h-3.5" /> Status: {dish.historicalVerificationStatus.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
          <div>
            <h3 className="font-semibold text-[#702D35] mb-1">Historical Background</h3>
            <p className="text-[#493329]/85 leading-relaxed">{dish.historicalBackground}</p>
          </div>
          <div>
            <h3 className="font-semibold text-[#702D35] mb-1">Cultural Significance</h3>
            <p className="text-[#493329]/85 leading-relaxed">{dish.culturalSignificance}</p>
          </div>
          <div>
            <h3 className="font-semibold text-[#702D35] mb-1">Origin &amp; Traditions</h3>
            <p className="text-[#493329]/85 leading-relaxed">{dish.originAndTraditions}</p>
          </div>
        </div>

        {dish.sources && dish.sources.length > 0 && (
          <div className="pt-4 border-t border-[#D5AE69]/35 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52634A] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Cited References (Facts vs Oral Tradition vs Legend)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {dish.sources.map((src) => (
                <div key={src._id} className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/50 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#702D35]">{src.title}</span>
                    <span className="rounded-full bg-[#702D35]/10 px-2 py-0.5 text-[10px] font-semibold text-[#702D35] shrink-0">
                      {src.epistemicCategory.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[#493329]/75">
                    {src.authorOrOrigin} · {src.publicationOrArchive} {src.year ? `(${src.year})` : ''}
                  </p>
                  <p className="text-[#493329]/85">{src.excerpt}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Ingredients & Preparation */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-5 raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Key Ingredients</h2>
          <ul className="space-y-2 text-sm text-[#493329]">
            {dish.ingredients.map((ing) => (
              <li key={ing} className="flex items-center gap-2 border-b border-[#D5AE69]/20 pb-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D5AE69]" /> {ing}
              </li>
            ))}
          </ul>
          {dish.cookingTechniques?.length > 0 && (
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#52634A] mb-2">
                Cooking Techniques
              </p>
              <div className="flex flex-wrap gap-1.5">
                {dish.cookingTechniques.map((tech) => (
                  <span key={tech} className="rounded-full bg-[#F3EBDD] px-2.5 py-1 text-xs text-[#702D35]">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-7 raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <ChefHat className="w-5 h-5" /> Traditional Preparation Method
          </h2>
          <ol className="space-y-3">
            {dish.preparationMethod.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm text-[#493329]/90 leading-relaxed">
                <span className="h-6 w-6 rounded-full bg-[#702D35] text-[#FFF9EF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Restaurants Serving This Dish + Direct Add to Cart */}
      <div className="raas-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#702D35]">
              Where to Taste {dish.name}
            </h2>
            <p className="text-xs text-[#493329]/75">
              Live menu prices from RAAS database (sample development kitchens are clearly labeled).
            </p>
          </div>
          {feedback && (
            <div className="rounded-full bg-[#52634A] text-[#FFF9EF] px-4 py-1.5 text-xs font-semibold">
              {feedback}
            </div>
          )}
        </div>

        {servingRestaurants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {servingRestaurants.map((sr) => (
              <div
                key={sr.menuItemId}
                className="rounded-2xl border border-[#D5AE69]/60 bg-[#FFF9EF] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Link href={`/restaurants/${sr.restaurant.slug}`} className="font-serif text-xl font-bold text-[#702D35] hover:underline">
                      {sr.restaurant.name}
                    </Link>
                    <span className="font-bold text-[#702D35]">₹{sr.priceInr}</span>
                  </div>
                  <p className="text-xs text-[#52634A]">{sr.restaurant.cityName} · {sr.menuItemName}</p>
                  {sr.restaurant.isSampleData && (
                    <span className="inline-block mt-1 text-[10px] rounded bg-[#493329]/10 px-2 py-0.5 text-[#493329]">
                      Development Sample Listing
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Link href={`/restaurants/${sr.restaurant.slug}`} className="text-xs text-[#702D35] hover:underline">
                    Full Menu →
                  </Link>
                  <button
                    onClick={() => handleAddToCart(sr.menuItemId)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#702D35] px-4 py-1.5 text-xs font-semibold text-[#FFF9EF] hover:bg-[#531F25]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#493329]/75 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D5AE69]" /> No active orderable menu currently lists this heritage dish; explore{' '}
            <Link href="/restaurants" className="text-[#702D35] font-semibold underline">all kitchens</Link> or ask{' '}
            <Link href="/swaad" className="text-[#702D35] font-semibold underline inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Swaad AI
            </Link>.
          </p>
        )}

        {additionalRestaurants.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {additionalRestaurants.map((ar) => (
              <Link key={ar._id} href={`/restaurants/${ar.slug}`} className="rounded-full border border-[#D5AE69] px-3 py-1 text-xs text-[#702D35]">
                {ar.name} ({ar.cityName})
              </Link>
            ))}
          </div>
        )}
      </div>

      {stories.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Related Culinary Chronicles</h2>
          {stories.map((st) => (
            <div key={st._id} className="raas-card rounded-2xl p-6 space-y-2">
              <span className="text-[11px] uppercase font-semibold text-[#52634A]">
                {st.epistemicClassification.replace(/_/g, ' ')} · {st.eraOrCentury}
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#702D35]">{st.title}</h3>
              <p className="text-sm text-[#493329]/85 leading-relaxed">{st.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
