'use client';

import { motion } from 'framer-motion';
import React from 'react';

export function OrnamentalDivider({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-10 ${className}`}>
      <div
        className="h-[1px] flex-1 opacity-70"
        style={{ background: 'linear-gradient(to right, transparent, var(--raas-gold))' }}
      />
      <div className="flex items-center gap-2.5 text-[var(--raas-heading)]">
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
          <path
            d="M12 1C9.5 4.8 6 7 1 8C6 9 9.5 11.2 12 15C14.5 11.2 18 9 23 8C18 7 14.5 4.8 12 1Z"
            stroke="var(--raas-gold)"
            strokeWidth="1.2"
            fill="var(--raas-rose)"
            fillOpacity="0.4"
          />
          <circle cx="12" cy="8" r="2" fill="var(--raas-secondary)" />
        </svg>
        {label && (
          <span className="font-serif text-xs uppercase tracking-[0.26em] text-[var(--raas-heading)] font-semibold whitespace-nowrap">
            {label}
          </span>
        )}
        <svg width="24" height="16" viewBox="0 0 24 16" fill="none" aria-hidden="true">
          <path
            d="M12 1C9.5 4.8 6 7 1 8C6 9 9.5 11.2 12 15C14.5 11.2 18 9 23 8C18 7 14.5 4.8 12 1Z"
            stroke="var(--raas-gold)"
            strokeWidth="1.2"
            fill="var(--raas-rose)"
            fillOpacity="0.4"
          />
          <circle cx="12" cy="8" r="2" fill="var(--raas-secondary)" />
        </svg>
      </div>
      <div
        className="h-[1px] flex-1 opacity-70"
        style={{ background: 'linear-gradient(to left, transparent, var(--raas-gold))' }}
      />
    </div>
  );
}

export function JharokhaArchCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`group relative overflow-hidden rounded-t-[130px] rounded-b-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-[5px] rounded-t-[125px] rounded-b-xl border border-[var(--raas-gold)]/35 z-10" />
      {children}
    </motion.div>
  );
}

export function FloatingFloral({ className = '' }: { className?: string }) {
  return (
    <motion.svg
      animate={{ y: [0, -10, 0], rotate: [0, 3, 0] }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      width="88"
      height="88"
      viewBox="0 0 92 92"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M46 10C52 24 66 30 80 34C66 38 56 48 52 62C46 50 36 42 22 38C36 32 42 22 46 10Z"
        stroke="var(--raas-gold)"
        strokeWidth="1.2"
        fill="var(--raas-rose)"
        fillOpacity="0.22"
      />
      <path
        d="M46 22C49 31 55 37 64 40C55 43 49 49 46 58C43 49 37 43 28 40C37 37 43 31 46 22Z"
        stroke="var(--raas-primary)"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <circle cx="46" cy="40" r="3.5" fill="var(--raas-secondary)" fillOpacity="0.7" />
    </motion.svg>
  );
}

export function PassportStampBadge({
  title,
  subtitle,
  region,
  motif = 'lotus',
}: {
  title: string;
  subtitle: string;
  region: string;
  motif?: string;
}) {
  return (
    <motion.div
      initial={{ scale: 1.24, rotate: -10, opacity: 0 }}
      animate={{ scale: 1, rotate: -3, opacity: 1 }}
      whileHover={{ scale: 1.05, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="relative flex flex-col items-center justify-center rounded-full border-2 border-dashed border-[var(--raas-primary)] bg-[var(--raas-surface-alt)] p-5 text-center shadow-inner aspect-square"
    >
      <div className="absolute inset-1.5 rounded-full border border-[var(--raas-gold)] pointer-events-none" />
      <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--raas-accent)] font-semibold">
        {region}
      </span>
      <span className="font-serif text-lg font-bold text-[var(--raas-heading)] leading-tight mt-1">
        {title}
      </span>
      <span className="text-[11px] text-[var(--raas-ink-muted)] mt-1">{subtitle}</span>
      <span className="mt-2 rounded-full bg-[var(--raas-primary)]/10 px-2.5 py-0.5 text-[10px] font-medium text-[var(--raas-heading)]">
        {motif.toUpperCase()} SEAL
      </span>
    </motion.div>
  );
}

export function HeritageSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-[var(--raas-border)] bg-[var(--raas-surface)] overflow-hidden"
        >
          <div className="h-52 bg-[var(--raas-surface-alt)]" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-24 rounded bg-[var(--raas-gold)]/30" />
            <div className="h-6 w-3/4 rounded bg-[var(--raas-primary)]/20" />
            <div className="h-3 w-full rounded bg-[var(--raas-ink)]/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
