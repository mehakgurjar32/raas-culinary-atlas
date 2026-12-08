'use client';

import L from 'leaflet';
import { ArrowRight, MapPin, Sparkles, Store, Utensils } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { CityItem, DishItem, RestaurantItem, StateItem } from '@/types';

interface IndiaGeoMapProps {
  states: StateItem[];
  cities?: CityItem[];
  restaurants?: RestaurantItem[];
  dishes?: DishItem[];
  heightClass?: string;
  compact?: boolean;
}

export default function IndiaGeoMap({
  states,
  cities = [],
  restaurants = [],
  dishes = [],
  heightClass = 'h-[560px]',
  compact = false,
}: IndiaGeoMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const router = useRouter();
  const { resolvedMode } = useApp();

  const [selectedState, setSelectedState] = useState<StateItem | null>(
    states.find((s) => s.slug === 'rajasthan') || states[0] || null
  );

  useEffect(() => {
    if (!selectedState && states.length > 0) {
      setSelectedState(states.find((s) => s.slug === 'rajasthan') || states[0]);
    }
  }, [states, selectedState]);

  const [hoveredName, setHoveredName] = useState<string>('');
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [22.35, 79.0],
      zoom: compact ? 4.3 : 4.7,
      minZoom: 4,
      maxZoom: 11,
      scrollWheelZoom: !compact,
      attributionControl: true,
    });
    mapRef.current = map;

    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const tileUrl = mapboxToken
      ? `https://api.mapbox.com/styles/v1/mapbox/${resolvedMode === 'dark' ? 'dark-v11' : 'light-v11'}/tiles/{z}/{x}/{y}?access_token=${mapboxToken}`
      : resolvedMode === 'dark'
      ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';

    L.tileLayer(tileUrl, {
      attribution: mapboxToken
        ? '© Mapbox © OpenStreetMap'
        : 'Tiles © Esri · India Boundaries: DataMeet Community',
      maxZoom: 16,
    }).addTo(map);

    const stateMapBySlug = new Map(states.map((s) => [s.slug, s]));
    const stateMapByName = new Map(states.map((s) => [s.name.toLowerCase(), s]));

    fetch('/geo/india-states.geojson')
      .then((res) => res.json())
      .then((geoJson) => {
        if (!mapRef.current) return;

        const geoLayer = L.geoJSON(geoJson, {
          style: (feature) => {
            const slug = feature?.properties?.slug || '';
            const st = stateMapBySlug.get(slug);
            const isFeatured = st?.isFeatured;
            return {
              color: resolvedMode === 'dark' ? '#D6B16D' : '#743B46',
              weight: isFeatured ? 1.6 : 1.0,
              opacity: 0.8,
              fillColor: isFeatured ? '#E6A447' : resolvedMode === 'dark' ? '#3B282E' : '#E9B9B5',
              fillOpacity: isFeatured ? 0.44 : 0.34,
            };
          },
          onEachFeature: (feature, layer) => {
            const name: string = feature?.properties?.ST_NM || 'India Region';
            const slug: string = feature?.properties?.slug || '';
            const matchedState =
              stateMapBySlug.get(slug) || stateMapByName.get(name.toLowerCase()) || null;

            layer.bindTooltip(
              `<div style="font-family: Georgia, serif; padding: 2px 4px;">
                <strong style="color:#743B46;">${name}</strong>
                ${
                  matchedState
                    ? `<br/><span style="font-size:11px;color:#49352D;">${matchedState.tagline.slice(0, 62)}...</span>`
                    : ''
                }
              </div>`,
              { sticky: true, direction: 'top' }
            );

            layer.on({
              mouseover: (e) => {
                setHoveredName(name);
                if (matchedState) setSelectedState(matchedState);
                const target = e.target as L.Path;
                target.setStyle({
                  weight: 2.4,
                  color: '#427C78',
                  fillColor: '#743B46',
                  fillOpacity: 0.56,
                });
                if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
                  target.bringToFront();
                }
              },
              mouseout: (e) => {
                setHoveredName('');
                geoLayer.resetStyle(e.target);
              },
              click: () => {
                if (matchedState) {
                  setSelectedState(matchedState);
                  if (!compact) router.push(`/explore/${matchedState.slug}`);
                }
              },
            });
          },
        }).addTo(map);

        // Plot Cities
        cities
          .filter((c) => !c.isInternational && c.location?.coordinates?.length === 2)
          .forEach((city) => {
            const [lng, lat] = city.location.coordinates;
            const marker = L.circleMarker([lat, lng], {
              radius: city.isFeatured ? 6.5 : 4.5,
              color: '#FFF8EF',
              weight: 1.6,
              fillColor: '#743B46',
              fillOpacity: 0.95,
            }).addTo(map);

            marker.bindPopup(
              `<div style="min-width:180px">
                <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#427C78;font-weight:600;">${city.stateName} · City Guide</div>
                <div style="font-family:Georgia,serif;font-size:16px;font-weight:700;color:#743B46;margin:2px 0;">${city.name}</div>
                <div style="font-size:12px;margin-bottom:8px;">Dishes: ${city.signatureFlavours.slice(0, 3).join(' · ')}</div>
                <a href="/explore/${city.stateSlug || 'india'}/${city.slug}" style="display:inline-block;background:#743B46;color:#FFF8EF;padding:4px 10px;border-radius:999px;font-size:11px;text-decoration:none;">Explore City →</a>
              </div>`
            );
          });

        // Plot Domestic Sample & Partner Restaurants
        restaurants
          .filter((r) => !r.isInternational && r.location?.coordinates?.length === 2)
          .forEach((rest) => {
            const [lng, lat] = rest.location.coordinates;
            const marker = L.circleMarker([lat + 0.06, lng + 0.06], {
              radius: 5.5,
              color: '#FFF8EF',
              weight: 1.5,
              fillColor: '#E6A447',
              fillOpacity: 0.96,
            }).addTo(map);

            marker.bindPopup(
              `<div style="min-width:205px">
                <div style="font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#C87555;font-weight:600;">${rest.cityName} · Kitchen (${rest.priceTier})</div>
                <div style="font-family:Georgia,serif;font-size:15px;font-weight:700;color:#743B46;margin:2px 0;">${rest.name}</div>
                <div style="font-size:11px;margin-bottom:8px;">Serves: ${rest.specialityDishNames.slice(0, 2).join(', ')}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <a href="/restaurants/${rest.slug}" style="display:inline-block;background:#743B46;color:#FFF8EF;padding:4px 10px;border-radius:999px;font-size:11px;text-decoration:none;">Menu & Order →</a>
                  <a href="${rest.websiteUrl || `/restaurants/${rest.slug}/website`}" ${rest.websiteUrl ? 'target="_blank" rel="noopener noreferrer"' : ''} style="display:inline-block;background:#427C78;color:#FFF8EF;padding:4px 10px;border-radius:999px;font-size:11px;text-decoration:none;">Website ↗</a>
                </div>
              </div>`
            );
          });

        setMapReady(true);
      })
      .catch((err) => {
        console.error('GeoJSON load error:', err);
      });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [states, cities, restaurants, compact, router, resolvedMode]);

  const stateDishes = selectedState
    ? dishes.filter((d) => d.stateName?.toLowerCase() === selectedState.name.toLowerCase()).slice(0, 3)
    : [];
  const stateRestaurants = selectedState
    ? restaurants.filter((r) => r.stateName?.toLowerCase() === selectedState.name.toLowerCase()).slice(0, 2)
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] shadow-xl">
        <div ref={containerRef} className={`w-full ${heightClass} z-10`} />
        <div className="absolute top-3 left-3 z-20 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)]/95 px-3.5 py-1.5 text-xs font-semibold text-[var(--raas-heading)] shadow-sm backdrop-blur-sm">
          {hoveredName
            ? `Region: ${hoveredName}`
            : mapReady
            ? 'Hover or click any of 28 States & 8 UTs · Click pins for Cities & Kitchens'
            : 'Drawing India GeoJSON Atlas...'}
        </div>
        <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-3 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)]/92 px-3.5 py-1 text-[11px] text-[var(--raas-ink)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#743B46] inline-block" /> Cities
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E6A447] inline-block" /> Kitchens
          </span>
        </div>
      </div>

      {/* State Culinary Side Dossier */}
      <div className="lg:col-span-5 raas-card rounded-3xl p-6 flex flex-col justify-between">
        {selectedState ? (
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="rounded-full bg-[var(--raas-surface-alt)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--raas-heading)]">
                {selectedState.type === 'union_territory' ? 'Union Territory' : 'State'} · {selectedState.region} India
              </span>
              <span
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor:
                    selectedState.contentMaturity === 'curated' ? 'var(--raas-accent)' : 'var(--raas-secondary)',
                  color: selectedState.contentMaturity === 'curated' ? '#FFF8EF' : '#3E2610',
                }}
              >
                {selectedState.contentMaturity === 'curated' ? 'Curated Guide' : 'Growing Archive'}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <h3 className="font-serif text-3xl font-bold text-[var(--raas-heading)]">
                {selectedState.name}
              </h3>
              {selectedState.nativeName && (
                <span className="font-indic text-lg text-[var(--raas-ink-muted)]">
                  {selectedState.nativeName}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm italic text-[var(--raas-terracotta)] font-serif">
              &ldquo;{selectedState.tagline}&rdquo;
            </p>
            <p className="mt-3 text-sm text-[var(--raas-ink)] leading-relaxed">
              {selectedState.culinaryIdentity}
            </p>

            {stateDishes.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--raas-accent)] font-semibold mb-1.5 flex items-center gap-1">
                  <Utensils className="w-3 h-3" /> Regional Dishes
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {stateDishes.map((d) => (
                    <Link
                      key={d._id}
                      href={`/dishes/${d.slug}`}
                      className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-3 py-1 text-xs font-medium text-[var(--raas-heading)] hover:border-[var(--raas-primary)]"
                    >
                      {d.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {stateRestaurants.length > 0 && (
              <div className="mt-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--raas-terracotta)] font-semibold mb-1.5 flex items-center gap-1">
                  <Store className="w-3 h-3" /> Local Kitchens
                </p>
                <div className="space-y-1.5">
                  {stateRestaurants.map((r) => (
                    <div
                      key={r._id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[var(--raas-border)] bg-[var(--raas-bg)] px-3 py-1.5 text-xs hover:border-[var(--raas-primary)]"
                    >
                      <Link href={`/restaurants/${r.slug}`} className="truncate">
                        <strong className="text-[var(--raas-heading)]">{r.name}</strong>{' '}
                        <span className="text-[var(--raas-ink-muted)]">· {r.cityName}</span>
                      </Link>
                      {r.websiteUrl ? (
                        <a
                          href={r.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 rounded-full bg-[var(--raas-accent)]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--raas-accent)]"
                        >
                          Site ↗
                        </a>
                      ) : (
                        <Link
                          href={`/restaurants/${r.slug}/website`}
                          className="shrink-0 rounded-full bg-[var(--raas-accent)]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[var(--raas-accent)]"
                        >
                          Site ↗
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedState.featuredCities && selectedState.featuredCities.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--raas-accent)] font-semibold mb-1.5">
                  Explore Cities
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedState.featuredCities.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/explore/${selectedState.slug}/${c.slug}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface)] px-3 py-1 text-xs font-medium text-[var(--raas-heading)] hover:bg-[var(--raas-primary)] hover:text-[var(--raas-on-primary)] transition-colors"
                    >
                      <MapPin className="w-3 h-3" /> {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--raas-accent)] font-semibold mb-1">
                Key Pantry Ingredients
              </p>
              <p className="text-xs text-[var(--raas-ink-muted)]">
                {selectedState.localIngredients.slice(0, 5).join(' · ')}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <Sparkles className="w-8 h-8 text-[var(--raas-secondary)] mb-2" />
            <p className="font-serif text-xl text-[var(--raas-heading)]">Select a Region on the Atlas</p>
          </div>
        )}

        {selectedState && (
          <div className="mt-6 pt-4 border-t border-[var(--raas-border)] flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--raas-ink-muted)]">Capital: {selectedState.capital}</span>
            <Link
              href={`/explore/${selectedState.slug}`}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition-transform hover:scale-105"
              style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
            >
              Open {selectedState.name} Dossier <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
