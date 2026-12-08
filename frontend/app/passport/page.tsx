'use client';

import { Award, Compass, MapPin, Utensils } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { OrnamentalDivider, PassportStampBadge } from '@/components/ui/RoyalMotifs';
import { apiFetch } from '@/lib/api';

interface PassportData {
  passportNumber: string;
  culinaryRank: string;
  stamps: {
    stampCode: string;
    title: string;
    subtitle: string;
    regionName: string;
    motif: string;
    earnedAt: string;
  }[];
  visitedStates: { _id: string; name: string; slug: string }[];
  visitedCities: { _id: string; name: string; slug: string; stateName: string }[];
  dishesTried: { _id: string; name: string; slug: string; stateName: string }[];
  achievements: { code: string; title: string; description: string }[];
}

export default function FoodPassportPage() {
  const { user, authLoading } = useApp();
  const router = useRouter();
  const [passport, setPassport] = useState<PassportData | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      apiFetch<PassportData>('/community/passport').then(setPassport);
    }
  }, [authLoading, user, router]);

  if (!passport) {
    return <div className="p-16 text-center font-serif text-xl text-[#702D35]">Opening Royal Food Passport...</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      {/* Passport Cover Book */}
      <div className="rounded-3xl border-2 border-[#D5AE69] bg-gradient-to-br from-[#702D35] via-[#531F25] to-[#493329] p-8 sm:p-10 text-[#FFF9EF] shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D5AE69]/60 px-3.5 py-1 text-xs font-semibold text-[#D5AE69]">
            <Compass className="w-4 h-4" /> REPUBLIC OF FLAVOURS · PASSPORT
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#D5AE69]">
            My Culinary Food Passport
          </h1>
          <p className="text-sm text-[#F3EBDD]/85">
            Holder: <strong>{user?.name}</strong> · Rank: <strong>{passport.culinaryRank}</strong>
          </p>
          <p className="font-mono text-xs tracking-[0.22em] text-[#D5AE69]">
            PASSPORT NO: {passport.passportNumber}
          </p>
        </div>

        <div className="md:col-span-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-[#FFF9EF]/10 border border-[#D5AE69]/40 p-3">
            <p className="font-serif text-3xl font-bold text-[#D5AE69]">{passport.stamps.length}</p>
            <p className="text-[11px] text-[#F3EBDD]/80">Stamps</p>
          </div>
          <div className="rounded-2xl bg-[#FFF9EF]/10 border border-[#D5AE69]/40 p-3">
            <p className="font-serif text-3xl font-bold text-[#D5AE69]">{passport.visitedCities.length}</p>
            <p className="text-[11px] text-[#F3EBDD]/80">Cities</p>
          </div>
          <div className="rounded-2xl bg-[#FFF9EF]/10 border border-[#D5AE69]/40 p-3">
            <p className="font-serif text-3xl font-bold text-[#D5AE69]">{passport.dishesTried.length}</p>
            <p className="text-[11px] text-[#F3EBDD]/80">Dishes</p>
          </div>
        </div>
      </div>

      {/* Animated Stamps Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-3xl font-bold text-[#702D35]">Collected Heritage Stamps</h2>
          <Link href="/explore" className="text-xs font-semibold text-[#702D35] hover:underline">
            Explore more regions to earn stamps →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
          {passport.stamps.map((stamp) => (
            <PassportStampBadge
              key={stamp.stampCode}
              title={stamp.title}
              subtitle={stamp.subtitle}
              region={stamp.regionName}
              motif={stamp.motif}
            />
          ))}
        </div>
      </section>

      <OrnamentalDivider label="Exploration Ledger" />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="raas-card rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Visited Cities
          </h3>
          <div className="space-y-2 text-xs">
            {passport.visitedCities.map((c) => (
              <Link key={c._id} href={`/explore/india/${c.slug}`} className="block rounded-lg bg-[#FFF9EF] p-2.5 hover:bg-[#F3EBDD]">
                <strong>{c.name}</strong> · {c.stateName}
              </Link>
            ))}
            {passport.visitedCities.length === 0 && <p className="text-[#493329]/70">Open any city guide to stamp it.</p>}
          </div>
        </div>

        <div className="raas-card rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <Utensils className="w-4 h-4" /> Chronicled Dishes
          </h3>
          <div className="space-y-2 text-xs">
            {passport.dishesTried.map((d) => (
              <Link key={d._id} href={`/dishes/${d.slug}`} className="block rounded-lg bg-[#FFF9EF] p-2.5 hover:bg-[#F3EBDD]">
                <strong>{d.name}</strong> · {d.stateName}
              </Link>
            ))}
            {passport.dishesTried.length === 0 && <p className="text-[#493329]/70">Explore dish dossiers to unlock stamps.</p>}
          </div>
        </div>

        <div className="raas-card rounded-2xl p-5 space-y-3">
          <h3 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <Award className="w-4 h-4" /> Achievements
          </h3>
          <div className="space-y-2 text-xs">
            {passport.achievements.map((a) => (
              <div key={a.code} className="rounded-lg bg-[#F3EBDD]/75 p-3">
                <strong className="text-[#702D35] block">{a.title}</strong>
                <span className="text-[#493329]/80">{a.description}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
