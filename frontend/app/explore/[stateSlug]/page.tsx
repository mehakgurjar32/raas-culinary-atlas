import { ArrowRight, BookOpen, Calendar, MapPin, Sparkles, Utensils } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { VisitRecorder } from '@/components/atlas/VisitRecorder';
import { HeritageImage } from '@/components/ui/HeritageImage';
import { OrnamentalDivider } from '@/components/ui/RoyalMotifs';
import { CityItem, DishItem, RestaurantItem, StateItem } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface StateDetailBundle {
  state: StateItem;
  cities: CityItem[];
  districts: { _id: string; name: string; slug: string; description: string; specialityDishes: string[] }[];
  dishes: DishItem[];
  restaurants: RestaurantItem[];
  stories: { _id: string; title: string; slug: string; subtitle: string; epistemicClassification: string }[];
}

export default async function StateDetailPage({
  params,
}: {
  params: Promise<{ stateSlug: string }>;
}) {
  const { stateSlug } = await params;
  const res = await fetch(`${API_BASE}/atlas/states/${encodeURIComponent(stateSlug)}`, { cache: 'no-store' });

  if (!res.ok) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-4xl font-bold text-[#702D35]">Region Not Found</h1>
        <Link href="/explore" className="inline-block rounded-full bg-[#702D35] px-6 py-2.5 text-sm text-[#FFF9EF]">
          Return to India Atlas
        </Link>
      </div>
    );
  }

  const json = await res.json();
  const data = json.data as StateDetailBundle;
  const { state, cities, districts, dishes, restaurants, stories } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-10">
      <VisitRecorder
        targetType="state"
        targetId={state._id}
        title={state.name}
        slug={state.slug}
        regionName={`${state.region} India`}
      />

      {/* Breadcrumb */}
      <div className="text-xs text-[#493329]/75 flex items-center gap-2">
        <Link href="/explore" className="hover:text-[#702D35]">India Atlas</Link>
        <span>/</span>
        <span className="font-semibold text-[#702D35]">{state.name}</span>
      </div>

      {/* Hero Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center raas-card rounded-3xl p-6 sm:p-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#702D35] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FFF9EF]">
              {state.type === 'union_territory' ? 'Union Territory' : 'Indian State'} · {state.region}
            </span>
            {state.contentMaturity === 'developing' && (
              <span className="rounded-full bg-[#D5AE69]/30 px-3 py-1 text-[11px] font-medium text-[#493329]">
                Expanding Regional Archive — More Cities Coming Soon
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#702D35]">{state.name}</h1>
            {state.nativeName && <span className="font-indic text-2xl text-[#493329]/70">{state.nativeName}</span>}
          </div>
          <p className="font-serif italic text-lg text-[#702D35]/85">&ldquo;{state.tagline}&rdquo;</p>
          <p className="text-sm text-[#493329]/90 leading-relaxed">{state.introduction}</p>
          <div className="rounded-2xl bg-[#F3EBDD]/70 p-4 border border-[#D5AE69]/45">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52634A]">Culinary Identity</p>
            <p className="text-sm text-[#493329] mt-1">{state.culinaryIdentity}</p>
          </div>
        </div>
        <div className="lg:col-span-5 h-72 sm:h-80 rounded-t-[110px] rounded-b-2xl overflow-hidden border-2 border-[#D5AE69]">
          <HeritageImage src={state.heroImage} alt={state.name} className="h-full w-full object-cover" />
        </div>
      </div>

      {/* Cultural History, Ingredients, Festivals, Seasonal */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="raas-card rounded-2xl p-5 space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Cultural History</h2>
          <p className="text-sm text-[#493329]/85 leading-relaxed">{state.culturalHistory}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#52634A] pt-2">
            Lesser-Known Specialities
          </p>
          <ul className="text-xs text-[#493329] space-y-1 list-disc list-inside">
            {state.lesserKnownSpecialities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="raas-card rounded-2xl p-5 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Pantry &amp; Traditional Recipes</h2>
          <div className="flex flex-wrap gap-1.5">
            {state.localIngredients.map((ing) => (
              <span key={ing} className="rounded-full bg-[#F3EBDD] border border-[#D5AE69]/60 px-3 py-1 text-xs text-[#493329]">
                {ing}
              </span>
            ))}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#52634A] mb-2">
              Signature Recipes
            </p>
            <ul className="text-xs text-[#493329] space-y-1.5">
              {state.traditionalRecipesSummary.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <Utensils className="w-3 h-3 text-[#702D35]" /> {r}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="raas-card rounded-2xl p-5 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35] flex items-center gap-2">
            <Calendar className="w-5 h-5" /> Seasonal &amp; Festivals
          </h2>
          {state.seasonalFoods.map((sf) => (
            <div key={sf.season} className="text-xs">
              <strong className="text-[#52634A] uppercase">{sf.season}:</strong>{' '}
              <span className="text-[#493329]">{sf.highlights.join(', ')}</span>
            </div>
          ))}
          <div className="space-y-2 pt-2 border-t border-[#D5AE69]/30">
            {state.culturalFestivals.map((fest) => (
              <div key={fest.name} className="text-xs">
                <strong className="text-[#702D35]">{fest.name} ({fest.month}):</strong>{' '}
                <span className="text-[#493329]/85">{fest.foodTradition}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cities in State */}
      <section>
        <OrnamentalDivider label={`Cities & Districts of ${state.name}`} />
        {cities.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cities.map((c) => (
              <Link
                key={c._id}
                href={`/explore/${state.slug}/${c.slug}`}
                className="raas-card rounded-2xl overflow-hidden hover:border-[#702D35] transition-colors"
              >
                <div className="h-36">
                  <HeritageImage src={c.heroImage} alt={c.name} className="h-full w-full object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-xl font-bold text-[#702D35]">{c.name}</h3>
                  <p className="text-xs text-[#493329]/80 mt-1 line-clamp-2">{c.tagline}</p>
                  <p className="mt-2 text-[11px] font-semibold text-[#52634A] inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Open City Guide →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#D5AE69]/60 bg-[#F3EBDD]/60 p-6 text-center space-y-2">
            <p className="font-serif text-xl text-[#702D35]">
              Detailed city guides for {state.name} are actively being curated.
            </p>
            <p className="text-xs text-[#493329]/80">
              Ask Swaad AI or explore the regional pantry &amp; festivals above while local contributors document city-level stalls.
            </p>
            <Link href="/swaad" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#702D35] hover:underline pt-1">
              <Sparkles className="w-3.5 h-3.5" /> Ask Swaad about {state.name}
            </Link>
          </div>
        )}

        {districts.length > 0 && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {districts.map((dist) => (
              <div key={dist._id} className="rounded-xl border border-[#D5AE69]/50 bg-[#FFFDF8] p-4">
                <p className="text-[11px] uppercase tracking-wider text-[#52634A] font-semibold">District Spotlight</p>
                <h3 className="font-serif text-lg font-bold text-[#702D35]">{dist.name}</h3>
                <p className="text-xs text-[#493329]/80 mt-1">{dist.description}</p>
                <p className="text-xs text-[#702D35] mt-2 font-medium">
                  Specialities: {dist.specialityDishes.join(', ')}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Dishes & Heritage Kitchens */}
      {dishes.length > 0 && (
        <section>
          <h2 className="font-serif text-3xl font-bold text-[#702D35] mb-5">Regional Dishes of {state.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {dishes.map((d) => (
              <Link
                key={d._id}
                href={`/dishes/${d.slug}`}
                className="raas-card rounded-2xl overflow-hidden hover:border-[#702D35] transition-colors"
              >
                <div className="h-44">
                  <HeritageImage src={d.images?.[0]} alt={d.name} className="h-full w-full object-cover" />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-xl font-bold text-[#702D35]">{d.name}</h3>
                  <p className="text-xs text-[#493329]/80 mt-1 line-clamp-2">{d.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {restaurants.length > 0 && (
        <section>
          <h2 className="font-serif text-3xl font-bold text-[#702D35] mb-5">Kitchens in {state.name}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {restaurants.map((r) => (
              <Link key={r._id} href={`/restaurants/${r.slug}`} className="raas-card rounded-2xl p-4 hover:border-[#702D35]">
                <span className="text-[10px] uppercase tracking-wider text-[#52634A] font-semibold">
                  {r.cityName} {r.isSampleData ? '· Sample Listing' : ''}
                </span>
                <h3 className="font-serif text-xl font-bold text-[#702D35] mt-1">{r.name}</h3>
                <p className="text-xs text-[#493329]/80 mt-1 line-clamp-2">{r.description}</p>
                <p className="mt-3 text-xs font-semibold text-[#702D35] inline-flex items-center gap-1">
                  View Menu &amp; Order <ArrowRight className="w-3 h-3" />
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {stories.length > 0 && (
        <section>
          <h2 className="font-serif text-2xl font-bold text-[#702D35] mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Documented Chronicles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stories.map((s) => (
              <Link key={s._id} href={`/chronicles?story=${s.slug}`} className="raas-card rounded-xl p-4 hover:border-[#702D35]">
                <span className="text-[10px] uppercase text-[#52634A] font-semibold">
                  {s.epistemicClassification.replace(/_/g, ' ')}
                </span>
                <h3 className="font-serif text-lg font-bold text-[#702D35] mt-1">{s.title}</h3>
                <p className="text-xs text-[#493329]/80 mt-1">{s.subtitle}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
