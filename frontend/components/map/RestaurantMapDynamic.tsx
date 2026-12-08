'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { RestaurantItem } from '@/types';

const RestaurantGeoMapNoSSR = dynamic(() => import('./RestaurantGeoMap'), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-2xl bg-[#F3EBDD]" />,
});

export function RestaurantMapDynamic(props: {
  restaurants: RestaurantItem[];
  userCoords?: { lat: number; lng: number } | null;
}) {
  return <RestaurantGeoMapNoSSR {...props} />;
}
