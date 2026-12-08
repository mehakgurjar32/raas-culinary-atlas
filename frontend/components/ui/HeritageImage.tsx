'use client';

import React, { useState } from 'react';
import { resolveMediaUrl } from '@/lib/api';

export function HeritageImage({
  src,
  alt,
  className = '',
  priority = false,
}: {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#702D35] via-[#531F25] to-[#493329] text-[#F3EBDD] p-6 text-center ${className}`}
      >
        <svg width="44" height="44" viewBox="0 0 44 44" fill="none" className="mb-2 opacity-80">
          <path
            d="M22 4C16 12 8 18 8 28H36C36 18 28 12 22 4Z"
            stroke="#D5AE69"
            strokeWidth="1.5"
          />
          <circle cx="22" cy="20" r="3" fill="#D5AE69" />
        </svg>
        <span className="font-serif text-sm tracking-wide text-[#D5AE69]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolveMediaUrl(src)}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
    />
  );
}
