'use client';

import { MessageSquare } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { SwaadChatPanel } from '@/components/swaad/SwaadChatPanel';
import { apiFetch } from '@/lib/api';

export default function SwaadPage() {
  const { user } = useApp();
  const [history, setHistory] = useState<{ _id: string; title: string; lastActivityAt: string }[]>([]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ _id: string; title: string; lastActivityAt: string }[]>('/swaad/conversations')
      .then(setHistory)
      .catch(() => {});
  }, [user]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="raas-card rounded-2xl p-5 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#52634A]">
              Tool-Grounded Culinary AI
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#702D35]">Swaad AI Companion</h1>
            <p className="text-xs text-[#493329]/85 leading-relaxed">
              Swaad queries live MongoDB dish records, historical RAG citations, geospatial restaurants,
              food trails, seasonal calendars, and your persistent cart. It never fabricates restaurant
              prices or unverified historical claims.
            </p>
          </div>

          <div className="raas-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-xl font-bold text-[#702D35] flex items-center gap-2">
              <MessageSquare className="w-4 h-4" /> Saved Conversations
            </h2>
            {user ? (
              history.length > 0 ? (
                <div className="space-y-2 text-xs">
                  {history.map((h) => (
                    <div key={h._id} className="rounded-xl bg-[#FFF9EF] border border-[#D5AE69]/50 p-2.5">
                      <p className="font-semibold text-[#702D35] truncate">{h.title}</p>
                      <p className="text-[10px] text-[#493329]/65">
                        {new Date(h.lastActivityAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#493329]/70">Your Swaad journeys will persist here.</p>
              )
            ) : (
              <p className="text-xs text-[#493329]/70">Sign in to persist and revisit your Swaad itineraries.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <SwaadChatPanel />
        </div>
      </div>
    </div>
  );
}
