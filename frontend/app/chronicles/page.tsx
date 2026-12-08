'use client';

import { BookOpen, CheckCircle2, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { apiFetch } from '@/lib/api';

interface StoryRow {
  _id: string;
  title: string;
  slug: string;
  subtitle: string;
  storyType: string;
  epistemicClassification: string;
  eraOrCentury?: string;
  body: string;
  keyTakeaways: string[];
  heroImage: string;
  readTimeMinutes: number;
  dish?: { name: string; slug: string };
  sources?: { _id: string; title: string; authorOrOrigin: string; year?: number; epistemicCategory: string }[];
}

export default function ChroniclesPage() {
  const [stories, setStories] = useState<StoryRow[]>([]);
  const [epistemic, setEpistemic] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = epistemic === 'all' ? '' : `?epistemic=${epistemic}`;
    apiFetch<{ stories: StoryRow[] }>(`/atlas/stories${qs}`)
      .then((res) => setStories(res.stories))
      .finally(() => setLoading(false));
  }, [epistemic]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#52634A]">
          Historical Rigour &amp; Oral Heritage
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">Food Chronicles</h1>
        <p className="text-sm text-[#493329]/80">
          RAAS explicitly separates documented historical records and academic scholarship from oral traditions and popular legends.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {[
          { k: 'all', label: 'All Chronicles' },
          { k: 'documented_historical_fact', label: 'Documented Historical Fact' },
          { k: 'academic_research', label: 'Academic Research' },
          { k: 'oral_tradition', label: 'Oral Tradition' },
          { k: 'popular_legend', label: 'Popular Legend' },
        ].map((f) => (
          <button
            key={f.k}
            onClick={() => setEpistemic(f.k)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              epistemic === f.k
                ? 'bg-[#702D35] text-[#FFF9EF]'
                : 'border border-[#D5AE69] bg-[#FFFDF8] text-[#493329]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-[#702D35]">Loading Chronicles...</div>
      ) : (
        <div className="space-y-8">
          {stories.map((st) => (
            <article key={st._id} className="raas-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-4 h-64 lg:h-auto">
                <HeritageImage src={st.heroImage} alt={st.title} className="h-full w-full object-cover" />
              </div>
              <div className="lg:col-span-8 p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#52634A]/15 px-3 py-1 text-xs font-semibold text-[#52634A]">
                    {st.epistemicClassification === 'popular_legend' ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    {st.epistemicClassification.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs text-[#493329]/70">{st.eraOrCentury} · {st.readTimeMinutes} min read</span>
                </div>

                <h2 className="font-serif text-3xl font-bold text-[#702D35]">{st.title}</h2>
                <p className="font-serif italic text-base text-[#702D35]/80">{st.subtitle}</p>
                <p className="text-sm text-[#493329]/90 leading-relaxed">{st.body}</p>

                {st.keyTakeaways?.length > 0 && (
                  <ul className="rounded-xl bg-[#F3EBDD]/65 p-4 text-xs text-[#493329] space-y-1 list-disc list-inside">
                    {st.keyTakeaways.map((kt) => (
                      <li key={kt}>{kt}</li>
                    ))}
                  </ul>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {st.sources?.map((src) => (
                      <span key={src._id} className="inline-flex items-center gap-1 rounded-full border border-[#D5AE69] px-3 py-1 text-[11px] text-[#702D35]">
                        <BookOpen className="w-3 h-3" /> {src.title} ({src.authorOrOrigin})
                      </span>
                    ))}
                  </div>
                  {st.dish && (
                    <Link href={`/dishes/${st.dish.slug}`} className="text-xs font-semibold text-[#702D35] hover:underline">
                      Explore {st.dish.name} →
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
