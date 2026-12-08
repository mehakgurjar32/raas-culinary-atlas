'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Compass,
  Flame,
  Globe2,
  Heart,
  MapPin,
  Route as RouteIcon,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import React, { useRef } from 'react';
import { GlobalSearchBar } from '@/components/atlas/GlobalSearchBar';
import { IndiaMapDynamic } from '@/components/map/IndiaMapDynamic';
import { useApp } from '@/components/providers/AppProvider';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { PinterestPinCard } from '@/components/ui/PinterestPinCard';
import { FloatingFloral, OrnamentalDivider } from '@/components/ui/RoyalMotifs';
import { CityItem, DishItem, RestaurantItem, StateItem } from '@/types';

interface HomeData {
  states: StateItem[];
  cities: CityItem[];
  internationalCities: CityItem[];
  dishes: DishItem[];
  stories: {
    _id: string;
    title: string;
    slug: string;
    subtitle: string;
    epistemicClassification: string;
    eraOrCentury?: string;
    heroImage: string;
    readTimeMinutes: number;
  }[];
  restaurants: RestaurantItem[];
  trails: {
    _id: string;
    title: string;
    slug: string;
    subtitle: string;
    cityName: string;
    travelMode: string;
    durationHours: number;
    distanceKm: number;
    estimatedBudgetInr: number;
    heroImage: string;
  }[];
  seasonal: {
    activeSeason: string;
    seasonalDishes: DishItem[];
  };
  posts: {
    _id: string;
    title: string;
    postType: string;
    body: string;
    regionName?: string;
    familyAttribution?: string;
    photos: string[];
    author?: { name: string; username: string };
  }[];
}

const REGIONS_SHOWCASE = [
  { name: 'North', subtitle: 'Tandoors, Awadhi dum & Himalayan grains', bg: 'var(--raas-rose)', text: '#4A252D' },
  { name: 'South', subtitle: 'Sangam kitchens, Chettinad spice & coastal appam', bg: 'var(--raas-accent)', text: '#FFF8EF' },
  { name: 'East', subtitle: 'Mustard hilsa, nolen gur & Puri temple bhog', bg: 'var(--raas-secondary)', text: '#3E2610' },
  { name: 'West', subtitle: 'Surti farsan, Konkan kokum & desert baati', bg: 'var(--raas-terracotta)', text: '#FFF8EF' },
  { name: 'Central', subtitle: 'Indori poha, Bhopali stews & Bastar forests', bg: 'var(--raas-sage)', text: '#243220' },
  { name: 'Northeast', subtitle: 'Fermented bamboo, black sesame & Chak-hao', bg: 'var(--raas-primary)', text: '#FFF8EF' },
  { name: 'Islands', subtitle: 'Smoked tuna masmin & coconut reef curries', bg: 'var(--raas-gold)', text: '#3E2610' },
];

const BADGE_CYCLE = ['saffron', 'rose', 'teal', 'terracotta', 'sage', 'wine'] as const;
const HEIGHT_CYCLE = ['tall', 'compact', 'medium', 'tall', 'medium', 'compact'] as const;

export function HomeClient({ data }: { data: HomeData }) {
  const { setSwaadOpen } = useApp();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const collageY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const heroDishes = data.dishes.slice(0, 4);
  const masonryDishes = data.dishes.slice(0, 12);
  const forgottenFlavours = data.dishes.filter(
    (d) => d.isEndangeredTradition || d.categories.includes('Forgotten Flavours')
  );
  const dadiNaniPosts = data.posts.filter((p) => p.postType === 'dadi_nani_kitchen');
  const communityDiaries = data.posts;

  const regionCounts = REGIONS_SHOWCASE.map((reg) => ({
    ...reg,
    count: data.states.filter((s) => s.region === reg.name).length,
  }));

  return (
    <div className="overflow-x-hidden">
      {/* 1. HERO & SEARCH */}
      <section
        ref={heroRef}
        className="relative raas-parchment border-b border-[var(--raas-border)] py-12 sm:py-16 lg:py-20"
      >
        <FloatingFloral className="hidden lg:block absolute top-6 left-8 opacity-75" />
        <FloatingFloral className="hidden lg:block absolute bottom-8 right-10 opacity-70" />

        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--raas-heading)] shadow-xs">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: 'var(--raas-secondary)' }}
              />
              <span>Explore the flavours of India</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl xl:text-6xl font-bold text-[var(--raas-heading)] leading-[1.06] tracking-tight">
              Every Flavour Has a Homeland.
            </h1>

            <p className="text-base sm:text-lg text-[var(--raas-ink-muted)] max-w-xl leading-relaxed">
              Discover India&apos;s forgotten recipes, heritage kitchens, regional delicacies and the stories
              that make every flavour unforgettable.
            </p>

            <GlobalSearchBar placeholder="Search Amritsar, Galouti Kebab, Madurai, Undhiyu..." />

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full raas-gold-shimmer px-7 py-3.5 text-sm font-semibold shadow-lg hover:scale-[1.02] transition-transform"
              >
                <Compass className="w-4 h-4" />
                <span>Explore India</span>
              </Link>
              <button
                type="button"
                onClick={() => setSwaadOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border-2 border-[var(--raas-accent)] bg-[var(--raas-surface)] px-6 py-3 text-sm font-semibold text-[var(--raas-accent)] hover:bg-[var(--raas-accent)] hover:text-[#FFF8EF] transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask Swaad AI</span>
              </button>
            </div>

            {/* Quick Metric Strip */}
            <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg">
              <div className="rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-3 text-center">
                <p className="font-serif text-2xl font-bold text-[var(--raas-heading)]">36</p>
                <p className="text-[11px] text-[var(--raas-ink-muted)]">States &amp; UTs</p>
              </div>
              <div className="rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-3 text-center">
                <p className="font-serif text-2xl font-bold text-[var(--raas-terracotta)]">
                  {data.cities.length + data.internationalCities.length}
                </p>
                <p className="text-[11px] text-[var(--raas-ink-muted)]">Curated Cities</p>
              </div>
              <div className="rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-3 text-center">
                <p className="font-serif text-2xl font-bold text-[var(--raas-accent)]">
                  {data.dishes.length}+
                </p>
                <p className="text-[11px] text-[var(--raas-ink-muted)]">Heritage Dishes</p>
              </div>
            </div>
          </motion.div>

          {/* Right Pinterest Floating Food Collage */}
          <motion.div
            style={{ y: collageY }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="lg:col-span-6 grid grid-cols-2 gap-4 items-start"
          >
            <div className="space-y-4">
              {heroDishes[0] && (
                <Link
                  href={`/dishes/${heroDishes[0].slug}`}
                  className="group block overflow-hidden rounded-t-[110px] rounded-b-3xl border-2 border-[var(--raas-gold)] bg-[var(--raas-surface)] shadow-xl"
                >
                  <div className="h-60 sm:h-72 relative overflow-hidden">
                    <HeritageImage
                      src={heroDishes[0].images?.[0]}
                      alt={heroDishes[0].name}
                      priority
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span
                      className="absolute bottom-3 left-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider shadow"
                      style={{ backgroundColor: 'var(--raas-secondary)', color: '#3E2610' }}
                    >
                      {heroDishes[0].cityName || heroDishes[0].stateName}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="font-serif text-xl font-bold text-[var(--raas-heading)]">
                      {heroDishes[0].name}
                    </p>
                    <p className="text-xs text-[var(--raas-ink-muted)] mt-0.5 line-clamp-1">
                      {heroDishes[0].categories?.[0]}
                    </p>
                  </div>
                </Link>
              )}

              {heroDishes[2] && (
                <Link
                  href={`/dishes/${heroDishes[2].slug}`}
                  className="group block overflow-hidden rounded-3xl border border-[var(--raas-border)] bg-[var(--raas-surface)] shadow-lg"
                >
                  <div className="h-44 relative overflow-hidden">
                    <HeritageImage
                      src={heroDishes[2].images?.[0]}
                      alt={heroDishes[2].name}
                      priority
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span
                      className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: 'var(--raas-rose)', color: '#4A252D' }}
                    >
                      {heroDishes[2].stateName}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="font-serif text-lg font-bold text-[var(--raas-heading)]">
                      {heroDishes[2].name}
                    </p>
                  </div>
                </Link>
              )}
            </div>

            <div className="space-y-4 pt-6 sm:pt-10">
              {heroDishes[1] && (
                <Link
                  href={`/dishes/${heroDishes[1].slug}`}
                  className="group block overflow-hidden rounded-3xl border border-[var(--raas-border)] bg-[var(--raas-surface)] shadow-lg"
                >
                  <div className="h-44 sm:h-48 relative overflow-hidden">
                    <HeritageImage
                      src={heroDishes[1].images?.[0]}
                      alt={heroDishes[1].name}
                      priority
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span
                      className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: 'var(--raas-accent)', color: '#FFF8EF' }}
                    >
                      {heroDishes[1].isEndangeredTradition ? 'Forgotten Flavour' : heroDishes[1].stateName}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <p className="font-serif text-lg font-bold text-[var(--raas-heading)]">
                      {heroDishes[1].name}
                    </p>
                  </div>
                </Link>
              )}

              {heroDishes[3] && (
                <Link
                  href={`/dishes/${heroDishes[3].slug}`}
                  className="group block overflow-hidden rounded-t-[90px] rounded-b-3xl border border-[var(--raas-border)] bg-[var(--raas-surface)] shadow-xl"
                >
                  <div className="h-56 sm:h-64 relative overflow-hidden">
                    <HeritageImage
                      src={heroDishes[3].images?.[0]}
                      alt={heroDishes[3].name}
                      priority
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span
                      className="absolute bottom-3 left-3 rounded-full px-3 py-1 text-[10px] font-semibold shadow"
                      style={{ backgroundColor: 'var(--raas-terracotta)', color: '#FFF8EF' }}
                    >
                      {heroDishes[3].cityName || heroDishes[3].stateName}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="font-serif text-xl font-bold text-[var(--raas-heading)]">
                      {heroDishes[3].name}
                    </p>
                    <p className="text-xs text-[var(--raas-ink-muted)] mt-0.5 line-clamp-1">
                      {heroDishes[3].categories?.[0]}
                    </p>
                  </div>
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. EXPLORE INDIA — INTERACTIVE MAP AND STATE DISCOVERY */}
      <section
        className="py-16 border-b border-[var(--raas-border)]"
        style={{ backgroundColor: 'color-mix(in srgb, var(--raas-sage) 15%, var(--raas-bg))' }}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
                Interactive GeoJSON Cartography
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
                Explore India — State by State, City by City
              </h2>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-5 py-2 text-xs font-semibold text-[var(--raas-heading)] hover:border-[var(--raas-primary)]"
            >
              Open Full Atlas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <IndiaMapDynamic
            states={data.states}
            cities={data.cities}
            restaurants={data.restaurants}
            dishes={data.dishes}
            heightClass="h-[490px]"
            compact
          />
        </div>
      </section>

      {/* 3. DISCOVER REGIONAL DISHES — PINTEREST MASONRY EDITORIAL FEED */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-terracotta)]">
              Pinterest Editorial Feed · Save Your Favourites
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
              Discover Regional Dishes
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Street Food', 'Royal Cuisine', 'Traditional Sweets', 'Traditional Breakfast', 'Hidden Regional Gems'].map(
              (cat) => (
                <Link
                  key={cat}
                  href={`/dishes?category=${encodeURIComponent(cat)}`}
                  className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--raas-ink)] hover:border-[var(--raas-primary)]"
                >
                  {cat}
                </Link>
              )
            )}
          </div>
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5">
          {masonryDishes.map((dish, idx) => (
            <PinterestPinCard
              key={dish._id}
              id={dish._id}
              targetType="dish"
              href={`/dishes/${dish.slug}`}
              imageUrl={dish.images?.[0]}
              title={dish.name}
              nativeTitle={dish.regionalName}
              locationLabel={`${dish.cityName ? `${dish.cityName}, ` : ''}${dish.stateName}`}
              badgeText={dish.categories?.[0] || dish.dietaryClassification}
              badgeVariant={BADGE_CYCLE[idx % BADGE_CYCLE.length]}
              description={dish.description}
              heightVariant={HEIGHT_CYCLE[idx % HEIGHT_CYCLE.length]}
              ctaText="Read Dish Story"
            />
          ))}
        </div>
      </section>

      {/* 4. FORGOTTEN FLAVOURS */}
      <section
        className="py-16 border-y border-[var(--raas-gold)]/50"
        style={{
          background:
            'linear-gradient(135deg, var(--raas-primary) 0%, var(--raas-terracotta) 100%)',
          color: '#FFF8EF',
        }}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#FFE2A8]">
                <Flame className="w-4 h-4" /> Endangered Culinary Heritage
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-1 text-[#FFF8EF]">
                Forgotten Flavours of the Subcontinent
              </h2>
            </div>
            <Link
              href="/dishes?endangered=true"
              className="rounded-full border border-[#FFE2A8] px-5 py-2 text-xs font-semibold text-[#FFE2A8] hover:bg-[#FFE2A8] hover:text-[#49352D] transition-colors"
            >
              Explore Endangered Dishes →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {forgottenFlavours.slice(0, 3).map((dish) => (
              <Link
                key={dish._id}
                href={`/dishes/${dish.slug}`}
                className="group rounded-3xl border border-white/25 bg-black/20 backdrop-blur-sm overflow-hidden hover:-translate-y-1 transition-all flex flex-col"
              >
                <div className="h-52 overflow-hidden">
                  <HeritageImage
                    src={dish.images?.[0]}
                    alt={dish.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#FFE2A8]">
                      {dish.cityName ? `${dish.cityName}, ` : ''}{dish.stateName}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[#FFF8EF] mt-1">{dish.name}</h3>
                    <p className="text-xs text-[#FFF8EF]/85 mt-1.5 line-clamp-3">{dish.description}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#FFE2A8]">Read Historical Provenance →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. FOOD CHRONICLES — STORIES BEHIND INDIAN DISHES */}
      <section
        className="py-16"
        style={{ backgroundColor: 'color-mix(in srgb, var(--raas-rose) 22%, var(--raas-bg))' }}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-heading)]">
                Fact vs Oral Tradition vs Folklore
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
                Food Chronicles — Stories Behind Indian Dishes
              </h2>
            </div>
            <Link href="/chronicles" className="text-sm font-semibold text-[var(--raas-heading)] hover:underline">
              Open Full Archive →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {data.stories.slice(0, 4).map((story) => (
              <Link
                key={story._id}
                href={`/chronicles?story=${story.slug}`}
                className="group raas-card rounded-3xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
              >
                <div className="sm:col-span-5 h-52 sm:h-auto overflow-hidden">
                  <HeritageImage
                    src={story.heroImage}
                    alt={story.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--raas-surface-alt)] border border-[var(--raas-border)] px-3 py-1 text-[10px] font-semibold text-[var(--raas-accent)] uppercase tracking-wider">
                      <BookOpen className="w-3 h-3" /> {story.epistemicClassification.replace(/_/g, ' ')}
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-[var(--raas-heading)] mt-2.5 leading-snug">
                      {story.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--raas-ink-muted)] mt-2 line-clamp-3">
                      {story.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--raas-ink-muted)] pt-2 border-t border-[var(--raas-border)]">
                    <span>{story.eraOrCentury}</span>
                    <span className="font-semibold text-[var(--raas-heading)]">{story.readTimeMinutes} min read →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. EXPLORE BY REGION */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
            Seven Cultural Zones
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
            Explore by Region
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {regionCounts.map((reg) => (
            <Link
              key={reg.name}
              href={`/explore?region=${reg.name}`}
              className="rounded-3xl p-6 shadow-md hover:-translate-y-1 transition-transform flex flex-col justify-between min-h-[155px]"
              style={{ backgroundColor: reg.bg, color: reg.text }}
            >
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] opacity-80 font-semibold">
                  {reg.count} States &amp; UTs
                </span>
                <h3 className="font-serif text-2xl font-bold mt-1">{reg.name} India</h3>
                <p className="text-xs opacity-90 mt-1.5 leading-relaxed">{reg.subtitle}</p>
              </div>
              <span className="mt-4 text-xs font-semibold inline-flex items-center gap-1">
                Explore Zone <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <OrnamentalDivider label="Kitchens, Seasons & Trails" className="mx-auto max-w-[1440px] px-4" />

      {/* 7. HERITAGE RESTAURANTS AND LOCAL FOOD SPOTS */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
              Order &amp; Taste · Sample Kitchens Clearly Labeled
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
              Heritage Restaurants &amp; Local Food Spots
            </h2>
          </div>
          <Link href="/restaurants" className="text-sm font-semibold text-[var(--raas-heading)] hover:underline">
            Browse All Kitchens →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.restaurants.slice(0, 6).map((r) => (
            <Link
              key={r._id}
              href={`/restaurants/${r.slug}`}
              className="group raas-card rounded-3xl overflow-hidden flex flex-col"
            >
              <div className="h-52 relative overflow-hidden">
                <HeritageImage
                  src={r.photos?.[0]}
                  alt={r.name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {r.isSampleData && (
                  <span className="absolute top-3.5 left-3.5 rounded-full bg-black/70 px-3 py-1 text-[10px] font-semibold text-[#FFE2A8] backdrop-blur-sm">
                    Sample Curated Kitchen
                  </span>
                )}
                <span className="absolute top-3.5 right-3.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#743B46] flex items-center gap-1 shadow">
                  <Star className="w-3.5 h-3.5 fill-[#E6A447] text-[#E6A447]" /> {r.averageRating.toFixed(1)}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--raas-accent)] font-semibold">
                    {r.cityName}, {r.stateName} · {r.priceTier}
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-[var(--raas-heading)] mt-1">
                    {r.name}
                  </h3>
                  <p className="text-xs text-[var(--raas-ink-muted)] mt-1.5 line-clamp-2">{r.description}</p>
                </div>
                <div className="pt-3 border-t border-[var(--raas-border)] flex items-center justify-between text-xs">
                  <span className="text-[var(--raas-ink-muted)]">
                    {r.deliveryAvailable ? 'Delivery & Pickup' : 'Pickup Only'}
                  </span>
                  <span className="font-semibold text-[var(--raas-heading)]">View Menu →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8 & 9. SEASONAL RASOI + FOOD TRAILS */}
      <section
        className="py-16 border-y border-[var(--raas-border)]"
        style={{ backgroundColor: 'color-mix(in srgb, var(--raas-secondary) 14%, var(--raas-bg))' }}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 raas-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--raas-terracotta)]">
                <Calendar className="w-4 h-4" /> Seasonal Rasoi · {data.seasonal.activeSeason}
              </span>
              <h2 className="font-serif text-3xl font-bold text-[var(--raas-heading)] mt-1">
                What India Cooks This Season
              </h2>
              <p className="text-sm text-[var(--raas-ink-muted)] mt-2">
                Follow the monsoon, winter frost, and harvest festivals across regional kitchens.
              </p>

              <div className="mt-5 space-y-3">
                {data.seasonal.seasonalDishes.slice(0, 4).map((d) => (
                  <Link
                    key={d._id}
                    href={`/dishes/${d.slug}`}
                    className="flex items-center gap-3 rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] p-3 hover:border-[var(--raas-primary)] transition-colors"
                  >
                    <div className="h-14 w-14 rounded-xl overflow-hidden shrink-0">
                      <HeritageImage src={d.images?.[0]} alt={d.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-lg font-bold text-[var(--raas-heading)] truncate">
                        {d.name}
                      </p>
                      <p className="text-xs text-[var(--raas-ink-muted)]">{d.stateName}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--raas-heading)] shrink-0" />
                  </Link>
                ))}
              </div>
            </div>

            <Link
              href="/seasonal"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-full py-3 px-6 text-xs font-semibold"
              style={{ backgroundColor: 'var(--raas-accent)', color: '#FFF8EF' }}
            >
              Open Seasonal Calendar <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--raas-accent)]">
                  <RouteIcon className="w-4 h-4" /> Curated Walking &amp; Driving Routes
                </span>
                <h2 className="font-serif text-3xl font-bold text-[var(--raas-heading)] mt-1">
                  Food Trails
                </h2>
              </div>
              <Link href="/trails" className="text-xs font-semibold text-[var(--raas-heading)] hover:underline">
                All Trails →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {data.trails.slice(0, 4).map((trail) => (
                <Link
                  key={trail._id}
                  href={`/trails/${trail.slug}`}
                  className="group raas-card rounded-3xl overflow-hidden flex flex-col"
                >
                  <div className="h-44 overflow-hidden relative">
                    <HeritageImage
                      src={trail.heroImage}
                      alt={trail.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <span
                      className="absolute top-3 left-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase"
                      style={{ backgroundColor: 'var(--raas-accent)', color: '#FFF8EF' }}
                    >
                      {trail.cityName} · {trail.travelMode}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <h3 className="font-serif text-xl font-bold text-[var(--raas-heading)]">{trail.title}</h3>
                    <div className="mt-3 pt-2 border-t border-[var(--raas-border)] flex items-center justify-between text-xs text-[var(--raas-ink-muted)]">
                      <span>{trail.durationHours}h · {trail.distanceKm} km</span>
                      <span className="font-semibold text-[var(--raas-heading)]">~₹{trail.estimatedBudgetInr}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. DADI NANI'S KITCHEN */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 py-16">
        <div
          className="rounded-3xl border border-[var(--raas-border)] p-6 sm:p-10"
          style={{ backgroundColor: 'color-mix(in srgb, var(--raas-rose) 18%, var(--raas-surface))' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-heading)]">
                <Heart className="w-4 h-4 text-[var(--raas-terracotta)]" /> Family Heirlooms
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
                Dadi Nani&apos;s Kitchen
              </h2>
              <p className="text-sm text-[var(--raas-ink-muted)] mt-1">
                Sun-dried terrace pickles, handwritten recipe notebooks, and multi-generational kitchen wisdom.
              </p>
            </div>
            <Link
              href="/community"
              className="rounded-full px-5 py-2.5 text-xs font-semibold"
              style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
            >
              Submit a Family Recipe
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(dadiNaniPosts.length > 0 ? dadiNaniPosts : communityDiaries.slice(0, 2)).map((post) => (
              <Link
                key={post._id}
                href="/community"
                className="raas-card rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
              >
                {post.photos?.[0] && (
                  <div className="sm:col-span-5 h-48 sm:h-auto">
                    <HeritageImage src={post.photos[0]} alt={post.title} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="sm:col-span-7 p-5 space-y-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--raas-accent)]">
                    {post.regionName || 'Family Kitchen'}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-[var(--raas-heading)]">{post.title}</h3>
                  {post.familyAttribution && (
                    <p className="text-xs italic text-[var(--raas-terracotta)]">{post.familyAttribution}</p>
                  )}
                  <p className="text-xs text-[var(--raas-ink-muted)] line-clamp-3">{post.body}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. SWAAD AI INTRODUCTION */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 pb-16">
        <div
          className="rounded-3xl border-2 border-[var(--raas-gold)] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-2xl"
          style={{
            background:
              'linear-gradient(125deg, var(--raas-primary) 0%, #3E2228 55%, var(--raas-accent) 125%)',
            color: '#FFF8EF',
          }}
        >
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 border border-[#FFE2A8]/50 px-3.5 py-1 text-xs font-semibold text-[#FFE2A8]">
              <Sparkles className="w-3.5 h-3.5" /> Meet Swaad AI
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FFF8EF]">
              Your Personal Indian Food &amp; Travel Companion
            </h2>
            <p className="text-sm sm:text-base text-[#FFF8EF]/85 leading-relaxed">
              &ldquo;Namaste! I&apos;m Swaad. Tell me where you&apos;re going, what you love to eat, or what you&apos;d
              like to discover. Let&apos;s find a flavour worth remembering.&rdquo;
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs text-[#FFE2A8]">
              <span className="rounded-full border border-[#FFE2A8]/40 px-3 py-1">11 MongoDB Tools</span>
              <span className="rounded-full border border-[#FFE2A8]/40 px-3 py-1">RAG Verified History</span>
              <span className="rounded-full border border-[#FFE2A8]/40 px-3 py-1">Itineraries &amp; Cart Assist</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3">
            <Link
              href="/swaad"
              className="rounded-2xl bg-[#FFF8EF] p-5 text-[#49352D] hover:scale-[1.01] transition-transform flex items-center justify-between shadow-lg"
            >
              <div>
                <p className="font-serif text-2xl font-bold text-[#743B46]">Open Swaad Studio</p>
                <p className="text-xs text-[#6E554A] mt-0.5">
                  Plan city trails, inspect dish origins &amp; compare menus
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-[#743B46]" />
            </Link>
            <button
              type="button"
              onClick={() => setSwaadOpen(true)}
              className="rounded-2xl border border-[#FFE2A8]/60 bg-black/25 px-5 py-4 text-left hover:bg-black/40 transition-colors flex items-center justify-between"
            >
              <div>
                <p className="font-serif text-lg font-semibold text-[#FFE2A8]">Launch Quick Drawer</p>
                <p className="text-xs text-[#FFF8EF]/80">Chat with Swaad right from the homepage</p>
              </div>
              <Sparkles className="w-5 h-5 text-[#FFE2A8]" />
            </button>
          </div>
        </div>
      </section>

      {/* 12. COMMUNITY STORIES */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 pb-16">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--raas-accent)]">
              <Users className="w-3.5 h-3.5" /> Field Notes
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
              Community Food Diaries
            </h2>
          </div>
          <Link href="/community" className="text-xs font-semibold text-[var(--raas-heading)] hover:underline">
            All Diaries →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {communityDiaries.slice(0, 3).map((post, idx) => (
            <PinterestPinCard
              key={post._id}
              href="/community"
              imageUrl={post.photos?.[0]}
              title={post.title}
              locationLabel={`${post.author?.name || 'Voyager'} · ${post.regionName || 'India'}`}
              badgeText={post.postType.replace(/_/g, ' ')}
              badgeVariant={BADGE_CYCLE[(idx + 2) % BADGE_CYCLE.length]}
              description={post.body}
              heightVariant="compact"
              ctaText="Read Diary"
            />
          ))}
        </div>
      </section>

      {/* 13. BEYOND BORDERS */}
      <section
        className="py-16 border-t border-[var(--raas-border)]"
        style={{ backgroundColor: 'color-mix(in srgb, var(--raas-accent) 10%, var(--raas-bg))' }}
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--raas-accent)]">
                <Globe2 className="w-4 h-4" /> Indian Diaspora Kitchens
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--raas-heading)] mt-1">
                Beyond Borders
              </h2>
            </div>
            <Link href="/beyond-borders" className="text-sm font-semibold text-[var(--raas-heading)] hover:underline">
              Explore Diaspora Cities →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.internationalCities.slice(0, 4).map((city) => (
              <Link
                key={city._id}
                href={`/explore/beyond-borders/${city.slug}`}
                className="group raas-card rounded-3xl overflow-hidden flex flex-col"
              >
                <div className="h-44 overflow-hidden relative">
                  <HeritageImage
                    src={city.heroImage}
                    alt={city.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-semibold text-[#FFE2A8]">
                    {city.country}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-[var(--raas-heading)]">{city.name}</h3>
                    <p className="text-xs text-[var(--raas-ink-muted)] mt-1 line-clamp-2">{city.tagline}</p>
                  </div>
                  <span className="mt-3 text-xs font-semibold text-[var(--raas-accent)] inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Open Diaspora Guide →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
