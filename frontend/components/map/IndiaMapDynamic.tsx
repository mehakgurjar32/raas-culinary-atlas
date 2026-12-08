'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { CityItem, DishItem, RestaurantItem, StateItem } from '@/types';

const IndiaGeoMapNoSSR = dynamic(() => import('./IndiaGeoMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[540px] w-full animate-pulse rounded-2xl border border-[#D5AE69]/40 bg-[#F3EBDD]/80 flex items-center justify-center">
      <span className="font-serif text-xl text-[#702D35]">Unfolding Royal Atlas of India...</span>
    </div>
  ),
});

export function IndiaMapDynamic(props: {
  states: StateItem[];
  cities?: CityItem[];
  restaurants?: RestaurantItem[];
  dishes?: DishItem[];
  heightClass?: string;
  compact?: boolean;
}) {
  return <IndiaGeoMapNoSSR {...props} />;
}
