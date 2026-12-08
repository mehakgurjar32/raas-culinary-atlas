'use client';

import L from 'leaflet';
import React, { useEffect, useRef } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { RestaurantItem } from '@/types';

export default function RestaurantGeoMap({
  restaurants,
  userCoords,
}: {
  restaurants: RestaurantItem[];
  userCoords?: { lat: number; lng: number } | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const { resolvedMode } = useApp();

  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const first = restaurants[0]?.location?.coordinates;
    const center: [number, number] = userCoords
      ? [userCoords.lat, userCoords.lng]
      : first
      ? [first[1], first[0]]
      : [23.5, 78.9];

    const map = L.map(containerRef.current, {
      center,
      zoom: userCoords ? 11 : restaurants.length === 1 ? 13 : 5,
    });
    mapRef.current = map;

    const tileUrl =
      resolvedMode === 'dark'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
        : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

    L.tileLayer(tileUrl, {
      attribution:
        resolvedMode === 'dark'
          ? 'Tiles © Esri'
          : '© OpenStreetMap contributors',
    }).addTo(map);

    if (userCoords) {
      L.circleMarker([userCoords.lat, userCoords.lng], {
        radius: 8,
        color: '#FFF9EF',
        weight: 2,
        fillColor: '#427C78',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindPopup('Your Location');
    }

    const bounds: [number, number][] = [];
    restaurants.forEach((r) => {
      if (r.location?.coordinates?.length === 2) {
        const [lng, lat] = r.location.coordinates;
        bounds.push([lat, lng]);
        L.circleMarker([lat, lng], {
          radius: 7.5,
          color: '#D6B16D',
          weight: 2,
          fillColor: '#743B46',
          fillOpacity: 0.96,
        })
          .addTo(map)
          .bindPopup(
            `<div style="min-width:195px">
              <strong style="color:#743B46;font-family:Georgia,serif;font-size:14px;">${r.name}</strong><br/>
              <span style="font-size:11px;color:#49352D;">${r.cityName} · ${r.priceTier} · ★ ${r.averageRating.toFixed(1)}</span><br/>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
                <a href="/restaurants/${r.slug}" style="display:inline-block;background:#743B46;color:#FFF8EF;padding:4px 10px;border-radius:999px;font-size:11px;text-decoration:none;">Menu →</a>
                <a href="${r.websiteUrl || `/restaurants/${r.slug}/website`}" ${r.websiteUrl ? 'target="_blank" rel="noopener noreferrer"' : ''} style="display:inline-block;background:#427C78;color:#FFF8EF;padding:4px 10px;border-radius:999px;font-size:11px;text-decoration:none;">Website ↗</a>
              </div>
            </div>`
          );
      }
    });

    if (bounds.length > 1 && !userCoords) {
      map.fitBounds(bounds, { padding: [32, 32] });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [restaurants, userCoords, resolvedMode]);

  return <div ref={containerRef} className="h-[420px] w-full rounded-2xl border border-[var(--raas-border)] z-10" />;
}
