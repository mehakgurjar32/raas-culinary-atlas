'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight, Heart } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';

interface PinterestPinCardProps {
  id?: string;
  targetType?: 'dish' | 'city' | 'restaurant' | 'foodTrail' | 'communityPost' | 'ingredient';
  href: string;
  imageUrl?: string;
  title: string;
  nativeTitle?: string;
  locationLabel: string;
  badgeText?: string;
  badgeVariant?: 'wine' | 'saffron' | 'teal' | 'rose' | 'terracotta' | 'sage';
  description: string;
  heightVariant?: 'tall' | 'medium' | 'compact';
  ctaText?: string;
}

const BADGE_STYLES: Record<NonNullable<PinterestPinCardProps['badgeVariant']>, React.CSSProperties> = {
  wine: { backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' },
  saffron: { backgroundColor: 'var(--raas-secondary)', color: '#3A2414' },
  teal: { backgroundColor: 'var(--raas-accent)', color: '#FFF8EF' },
  rose: { backgroundColor: 'var(--raas-rose)', color: '#49252D' },
  terracotta: { backgroundColor: 'var(--raas-terracotta)', color: '#FFF8EF' },
  sage: { backgroundColor: 'var(--raas-sage)', color: '#243220' },
};

const HEIGHT_CLASS: Record<NonNullable<PinterestPinCardProps['heightVariant']>, string> = {
  tall: 'h-72 sm:h-80',
  medium: 'h-56 sm:h-64',
  compact: 'h-44 sm:h-48',
};

export function PinterestPinCard({
  id,
  targetType,
  href,
  imageUrl,
  title,
  nativeTitle,
  locationLabel,
  badgeText,
  badgeVariant = 'saffron',
  description,
  heightVariant = 'medium',
  ctaText = 'Explore',
}: PinterestPinCardProps) {
  const { user } = useApp();
  const router = useRouter();
  const [saved, setSaved] = useState(false);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!id || !targetType) return;
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      const res = await apiFetch<{ saved: boolean }>('/users/saved', {
        method: 'POST',
        body: JSON.stringify({ targetType, targetId: id }),
      });
      setSaved(res.saved);
    } catch {
      // ignore transient error
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="break-inside-avoid mb-5"
    >
      <Link
        href={href}
        className="group block overflow-hidden rounded-3xl border border-[var(--raas-border)] bg-[var(--raas-surface)] shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
      >
        <div className={`relative overflow-hidden ${HEIGHT_CLASS[heightVariant]}`}>
          <HeritageImage
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

          {badgeText && (
            <span
              className="absolute top-3.5 left-3.5 rounded-full px-3 py-1 text-[11px] font-semibold shadow-sm"
              style={BADGE_STYLES[badgeVariant]}
            >
              {badgeText}
            </span>
          )}

          {id && targetType && (
            <button
              type="button"
              onClick={handleFavorite}
              aria-label={`Save ${title}`}
              className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#743B46] shadow-md backdrop-blur-sm transition-transform hover:scale-110"
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-[#743B46] text-[#743B46]' : ''}`} />
            </button>
          )}

          <div className="absolute bottom-3 left-4 right-4 text-white">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFE8BD]">
              {locationLabel}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--raas-heading)] leading-snug">
              {title}
            </h3>
            {nativeTitle && (
              <span className="font-indic text-xs text-[var(--raas-ink-muted)] shrink-0">
                {nativeTitle}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[var(--raas-ink-muted)] line-clamp-3 leading-relaxed">
            {description}
          </p>
          <div className="pt-2 flex items-center justify-between text-xs font-semibold text-[var(--raas-accent)]">
            <span>{ctaText}</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
