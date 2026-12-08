'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Globe2,
  Menu,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { ThemeSelector } from '@/components/ui/ThemeSelector';

export function Navbar() {
  const pathname = usePathname();
  const { user, cart, language, setLanguage, t, setSwaadOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart?.items?.reduce((sum, i) => sum + i.quantity, 0) || 0;

  const navLinks = [
    { href: '/', label: t('navHome') },
    { href: '/explore', label: t('navExplore') },
    { href: '/dishes', label: t('navDishes') },
    { href: '/chronicles', label: t('navChronicles') },
    { href: '/restaurants', label: t('navRestaurants') },
    { href: '/trails', label: t('navTrails') },
    { href: '/community', label: t('navCommunity') },
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--raas-border)] backdrop-blur-lg transition-colors duration-300"
      style={{ backgroundColor: 'var(--raas-nav-bg)' }}
    >
      {/* Top Heritage Micro-Ribbon */}
      <div
        className="border-b border-white/10 px-4 sm:px-6 py-1.5 text-[11px] flex items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-indic text-[var(--raas-secondary)] font-semibold shrink-0">
            रास · RAAS
          </span>
          <span className="opacity-85 hidden sm:inline truncate">{t('tagline')}</span>
        </div>

        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          <Link href="/seasonal" className="hover:text-[var(--raas-secondary)] transition-colors hidden md:inline whitespace-nowrap">
            Seasonal Rasoi
          </Link>
          <Link href="/ingredients" className="hover:text-[var(--raas-secondary)] transition-colors hidden lg:inline whitespace-nowrap">
            Ingredients
          </Link>
          <Link href="/beyond-borders" className="hover:text-[var(--raas-secondary)] transition-colors hidden md:inline whitespace-nowrap">
            Beyond Borders
          </Link>
          {user && (
            <Link href="/passport" className="hover:text-[var(--raas-secondary)] transition-colors inline-flex items-center gap-1 whitespace-nowrap">
              <Compass className="w-3 h-3" /> Passport
            </Link>
          )}
          {(user?.role === 'restaurant_owner' || user?.role === 'admin') && (
            <Link href="/dashboard/restaurant" className="text-[var(--raas-secondary)] font-semibold hover:underline whitespace-nowrap">
              Kitchen Portal
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link href="/dashboard/admin" className="text-[var(--raas-secondary)] font-semibold hover:underline whitespace-nowrap">
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium hover:bg-white/20 transition-colors"
            title="Switch Language (English / हिन्दी)"
          >
            <Globe2 className="w-3 h-3 text-[var(--raas-secondary)]" />
            <span>{language === 'hi' ? 'हिन्दी' : 'EN'}</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 h-[68px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-3">
        {/* Left Brand Emblem */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-t-full rounded-b-xl border-2 border-[var(--raas-gold)] flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105"
            style={{ backgroundColor: 'var(--raas-primary)' }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3C9.5 7 6 9.5 3 11C6.5 12.2 9.5 14.5 12 20C14.5 14.5 17.5 12.2 21 11C18 9.5 14.5 7 12 3Z"
                stroke="#E6A447"
                strokeWidth="1.6"
                fill="#E6A447"
                fillOpacity="0.22"
              />
              <circle cx="12" cy="11.5" r="2.2" fill="#FFF8EF" />
            </svg>
          </div>
          <div className="leading-none">
            <span className="font-serif text-xl sm:text-[26px] font-bold tracking-[0.14em] text-[var(--raas-heading)] block">
              RAAS
            </span>
            <span className="hidden sm:block text-[9px] 2xl:text-[10px] uppercase tracking-[0.14em] text-[var(--raas-ink-muted)] mt-1 whitespace-nowrap">
              The Culinary Atlas of India
            </span>
          </div>
        </Link>

        {/* Center Links */}
        <nav className="hidden xl:flex items-center gap-1 2xl:gap-1.5" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-2.5 2xl:px-3.5 py-2 rounded-full text-[13px] 2xl:text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'text-[var(--raas-on-primary)]'
                    : 'text-[var(--raas-ink)] hover:text-[var(--raas-heading)] hover:bg-[var(--raas-surface-alt)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="raas-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full -z-10 shadow-sm"
                    style={{ backgroundColor: 'var(--raas-primary)' }}
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSwaadOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-xs transition-transform hover:scale-105 whitespace-nowrap border border-[var(--raas-border)]"
            style={{
              backgroundColor: 'var(--raas-surface-alt)',
              color: 'var(--raas-heading)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--raas-secondary)]" />
            <span>Swaad AI</span>
          </button>

          <ThemeSelector />

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] text-[var(--raas-heading)] shadow-xs hover:border-[var(--raas-primary)] transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 h-4.5 min-w-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center shadow"
                style={{
                  backgroundColor: 'var(--raas-terracotta)',
                  color: '#FFF8EF',
                }}
              >
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 sm:py-2 text-xs font-semibold shadow-xs transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--raas-primary)',
                color: 'var(--raas-on-primary)',
              }}
            >
              <UserIcon className="w-3.5 h-3.5 text-[var(--raas-secondary)]" />
              <span className="max-w-[80px] truncate hidden sm:inline">
                {user.name.split(' ')[0]}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold shadow-xs transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--raas-primary)',
                color: 'var(--raas-on-primary)',
              }}
            >
              {t('navLogin')}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className="xl:hidden flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] text-[var(--raas-heading)]"
          >
            {mobileOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Tablet & Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="xl:hidden overflow-hidden border-t border-[var(--raas-border)] bg-[var(--raas-surface)]"
          >
            <div className="px-4 py-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {navLinks.map((link) => {
                const active =
                  link.href === '/' ? pathname === '/' : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border-[var(--raas-primary)] bg-[var(--raas-surface-alt)] text-[var(--raas-heading)] font-semibold'
                        : 'border-[var(--raas-border)] text-[var(--raas-ink)] hover:bg-[var(--raas-surface-alt)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/swaad"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--raas-border)] px-3 py-2.5 text-sm font-semibold text-[var(--raas-accent)]"
              >
                Swaad AI
              </Link>
              <Link
                href="/seasonal"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--raas-border)] px-3 py-2.5 text-sm font-medium text-[var(--raas-ink)]"
              >
                Seasonal Rasoi
              </Link>
              <Link
                href="/ingredients"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--raas-border)] px-3 py-2.5 text-sm font-medium text-[var(--raas-ink)]"
              >
                Ingredients
              </Link>
              <Link
                href="/beyond-borders"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--raas-border)] px-3 py-2.5 text-sm font-medium text-[var(--raas-ink)]"
              >
                Beyond Borders
              </Link>
              <Link
                href="/passport"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--raas-border)] px-3 py-2.5 text-sm font-medium text-[var(--raas-heading)]"
              >
                Food Passport
              </Link>
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[var(--raas-border)] px-3 py-2.5 text-sm font-medium text-[var(--raas-heading)]"
              >
                My Orders
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
