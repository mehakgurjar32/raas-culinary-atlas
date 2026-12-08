'use client';

import { useEffect } from 'react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/providers/AppProvider';

export function VisitRecorder({
  targetType,
  targetId,
  title,
  slug,
  regionName,
}: {
  targetType: 'state' | 'city' | 'dish' | 'restaurant';
  targetId: string;
  title: string;
  slug: string;
  regionName?: string;
}) {
  const { user } = useApp();

  useEffect(() => {
    if (!user || !targetId) return;
    apiFetch('/users/explore-visit', {
      method: 'POST',
      body: JSON.stringify({ targetType, targetId, title, slug, regionName }),
    }).catch(() => {});
  }, [user, targetType, targetId, title, slug, regionName]);

  return null;
}
