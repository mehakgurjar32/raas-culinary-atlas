'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Check, Monitor, Moon, Palette, Sun } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { RAAS_THEMES } from '@/lib/themes';

export function ThemeSelector({ compact = false }: { compact?: boolean }) {
  const { themeId, setThemeId, appearance, setAppearance, resolvedMode } = useApp();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOut = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onOut);
    return () => document.removeEventListener('mousedown', onOut);
  }, []);

  const activeTheme = RAAS_THEMES.find((t) => t.id === themeId) || RAAS_THEMES[0];

  return (
    <div ref={panelRef} className="relative flex items-center gap-1.5">
      {/* Quick Sun / Moon Light-Dark Toggle */}
      <button
        type="button"
        onClick={() => setAppearance(resolvedMode === 'dark' ? 'light' : 'dark')}
        aria-label={resolvedMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        title={resolvedMode === 'dark' ? 'Light Mode' : 'Dark Mode'}
        className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] text-[var(--raas-heading)] shadow-xs transition-transform hover:scale-105"
      >
        {resolvedMode === 'dark' ? (
          <Sun className="h-4 w-4 text-[var(--raas-secondary)]" />
        ) : (
          <Moon className="h-4 w-4 text-[var(--raas-primary)]" />
        )}
      </button>

      {/* Theme Palette Studio Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Choose RAAS Theme"
        className="flex items-center gap-1.5 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[var(--raas-ink)] shadow-xs hover:border-[var(--raas-primary)] transition-colors"
      >
        <Palette className="h-3.5 w-3.5 text-[var(--raas-primary)] shrink-0" />
        {!compact && <span className="hidden 2xl:inline whitespace-nowrap">{activeTheme.name}</span>}
        <span className="hidden sm:flex items-center gap-0.5">
          {activeTheme.swatches.slice(1, 4).map((hex, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full border border-black/15"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 z-50 w-72 rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-serif text-base font-bold text-[var(--raas-heading)]">
                RAAS Atelier Themes
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[var(--raas-ink-muted)]">
                5 Palettes
              </span>
            </div>

            {/* Light / Dark / System Segmented Switch */}
            <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-[var(--raas-surface-alt)] p-1 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setAppearance('light')}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  appearance === 'light'
                    ? 'bg-[var(--raas-surface)] text-[var(--raas-heading)] shadow-xs font-semibold'
                    : 'text-[var(--raas-ink-muted)]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" /> Light
              </button>
              <button
                type="button"
                onClick={() => setAppearance('dark')}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  appearance === 'dark'
                    ? 'bg-[var(--raas-surface)] text-[var(--raas-heading)] shadow-xs font-semibold'
                    : 'text-[var(--raas-ink-muted)]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" /> Dark
              </button>
              <button
                type="button"
                onClick={() => setAppearance('system')}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 transition-colors ${
                  appearance === 'system'
                    ? 'bg-[var(--raas-surface)] text-[var(--raas-heading)] shadow-xs font-semibold'
                    : 'text-[var(--raas-ink-muted)]'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" /> Auto
              </button>
            </div>

            {/* 5 Theme Cards */}
            <div className="space-y-1.5">
              {RAAS_THEMES.map((theme) => {
                const selected = theme.id === themeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setThemeId(theme.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition-all ${
                      selected
                        ? 'border-[var(--raas-primary)] bg-[var(--raas-surface-alt)]'
                        : 'border-transparent hover:bg-[var(--raas-surface-alt)]/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--raas-heading)] flex items-center gap-1.5">
                        {theme.name}
                        {selected && <Check className="h-3.5 w-3.5 text-[var(--raas-accent)]" />}
                      </p>
                      <p className="text-[10px] text-[var(--raas-ink-muted)] truncate">{theme.subtitle}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {theme.swatches.map((hex, i) => (
                        <span
                          key={i}
                          className="h-4 w-4 rounded-full border border-black/15 shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
