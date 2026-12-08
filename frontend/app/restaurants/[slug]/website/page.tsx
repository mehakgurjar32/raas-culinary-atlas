'use client';

import { ArrowLeft, Clock, ExternalLink, MapPin, ShoppingBag, Sparkles, Star, Utensils } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { RestaurantMapDynamic } from '@/components/map/RestaurantMapDynamic';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { OrnamentalDivider } from '@/components/ui/RoyalMotifs';
import { apiFetch } from '@/lib/api';
import { MenuItemType, RestaurantItem } from '@/types';

export default function RestaurantWebsiteMicrositePage() {
  const { slug } = useParams<{ slug: string }>();
  const [restaurant, setRestaurant] = useState<RestaurantItem | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ restaurant: RestaurantItem; menuItems: MenuItemType[] }>(
      `/restaurants/${encodeURIComponent(slug)}`
    )
      .then((res) => {
        setRestaurant(res.restaurant);
        setMenuItems(res.menuItems);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center font-serif text-2xl text-[var(--raas-heading)]">
        Opening Kitchen Showcase...
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center">
        <p className="font-serif text-2xl text-[var(--raas-heading)]">Kitchen not found.</p>
        <Link href="/restaurants" className="mt-4 inline-block underline text-sm text-[var(--raas-accent)]">
          Return to Restaurants
        </Link>
      </div>
    );
  }

  const mapsHref =
    restaurant.location?.coordinates?.length === 2
      ? `https://www.google.com/maps/search/?api=1&query=${restaurant.location.coordinates[1]},${restaurant.location.coordinates[0]}`
      : null;

  return (
    <div className="pb-16">
      {/* Standalone Kitchen Website Banner */}
      <section className="relative border-b border-[var(--raas-border)] bg-[var(--raas-surface-alt)]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/restaurants/${restaurant.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-3 py-1 text-xs text-[var(--raas-heading)] hover:border-[var(--raas-primary)]"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to RAAS Listing
              </Link>
              {restaurant.isSampleData && (
                <span className="rounded-full bg-[var(--raas-secondary)] px-3 py-1 text-[11px] font-semibold text-[#3E2610]">
                  Development Sample Kitchen Website
                </span>
              )}
            </div>

            <span className="block text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
              {restaurant.cuisines.join(' · ')}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[var(--raas-heading)] leading-tight">
              {restaurant.name}
            </h1>
            <p className="text-base text-[var(--raas-ink-muted)] leading-relaxed">
              {restaurant.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={`/restaurants/${restaurant.slug}`}
                className="inline-flex items-center gap-2 rounded-full raas-gold-shimmer px-6 py-3 text-xs font-semibold shadow-md"
              >
                <ShoppingBag className="w-4 h-4" /> Order Online via RAAS
              </Link>
              {mapsHref && (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--raas-accent)] bg-[var(--raas-surface)] px-5 py-3 text-xs font-semibold text-[var(--raas-accent)] hover:bg-[var(--raas-accent)] hover:text-[#FFF8EF] transition-colors"
                >
                  Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {restaurant.websiteUrl && (
                <a
                  href={restaurant.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--raas-primary)] px-5 py-3 text-xs font-semibold text-[var(--raas-heading)]"
                >
                  External Website <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-t-[130px] rounded-b-3xl border-2 border-[var(--raas-gold)] bg-[var(--raas-surface)] shadow-xl h-80 sm:h-96">
              <HeritageImage
                src={restaurant.photos?.[0]}
                alt={restaurant.name}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 space-y-12">
        {/* Heritage & Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="raas-card rounded-2xl p-5 space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[var(--raas-accent)] font-semibold">
              Address &amp; City
            </span>
            <p className="font-serif text-xl font-bold text-[var(--raas-heading)] flex items-start gap-2">
              <MapPin className="w-4 h-4 mt-1 shrink-0 text-[var(--raas-terracotta)]" />
              <span>{restaurant.address}</span>
            </p>
            <p className="text-xs text-[var(--raas-ink-muted)]">
              {restaurant.cityName}, {restaurant.stateName}
            </p>
          </div>
          <div className="raas-card rounded-2xl p-5 space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[var(--raas-accent)] font-semibold">
              Kitchen Craft &amp; Pricing
            </span>
            <p className="font-serif text-xl font-bold text-[var(--raas-heading)] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--raas-accent)]" />
              <span>Prep ~{restaurant.estimatedPrepMinutes} mins</span>
            </p>
            <p className="text-xs text-[var(--raas-ink-muted)]">
              Tier {restaurant.priceTier} · Avg ₹{restaurant.averageCostForTwo} for two · ★ {restaurant.averageRating.toFixed(1)}
            </p>
          </div>
          <div className="raas-card rounded-2xl p-5 space-y-1">
            <span className="text-[11px] uppercase tracking-wider text-[var(--raas-accent)] font-semibold">
              Fulfillment Mode
            </span>
            <p className="font-serif text-xl font-bold text-[var(--raas-heading)] flex items-center gap-2">
              <Star className="w-4 h-4 fill-[#E6A447] text-[#E6A447]" />
              <span>{restaurant.deliveryAvailable ? 'Delivery & Pickup' : 'Kitchen Pickup Only'}</span>
            </p>
            <p className="text-xs text-[var(--raas-ink-muted)]">
              {restaurant.deliveryAvailable
                ? `Delivers within ${restaurant.deliveryRadiusKm ?? 6} km (₹${restaurant.deliveryFeeInr} fee)`
                : 'Available for fresh counter pickup at the kitchen.'}
            </p>
          </div>
        </div>

        {restaurant.heritageStory && (
          <div className="raas-card rounded-3xl p-8 space-y-3 border-l-4 border-l-[var(--raas-secondary)]">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--raas-accent)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Kitchen Story &amp; Lineage
            </span>
            <p className="font-serif text-xl sm:text-2xl text-[var(--raas-heading)] italic leading-relaxed">
              &ldquo;{restaurant.heritageStory}&rdquo;
            </p>
          </div>
        )}

        <OrnamentalDivider />

        {/* Signature Menu Highlights */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--raas-accent)]">
                Curated Tasting Menu
              </span>
              <h2 className="font-serif text-3xl font-bold text-[var(--raas-heading)] flex items-center gap-2">
                <Utensils className="w-6 h-6" /> Kitchen Specialties
              </h2>
            </div>
            <Link
              href={`/restaurants/${restaurant.slug}`}
              className="rounded-full bg-[var(--raas-primary)] px-5 py-2 text-xs font-semibold text-[var(--raas-on-primary)]"
            >
              Order from Full Menu →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {menuItems.map((m) => (
              <div key={m._id} className="raas-card rounded-2xl p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--raas-accent)]">
                    {m.category} · {m.dietaryType} · {m.spiceLevel}
                  </span>
                  <h3 className="font-serif text-xl font-bold text-[var(--raas-heading)]">{m.name}</h3>
                  {m.regionalName && (
                    <p className="font-indic text-xs text-[var(--raas-ink-muted)]">{m.regionalName}</p>
                  )}
                  <p className="text-xs text-[var(--raas-ink-muted)]">{m.description}</p>
                </div>
                <span className="font-serif text-2xl font-bold text-[var(--raas-heading)] shrink-0">
                  ₹{m.priceInr}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Map */}
        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-bold text-[var(--raas-heading)]">Location on Map</h2>
          <RestaurantMapDynamic restaurants={[restaurant]} />
        </section>
      </div>
    </div>
  );
}
