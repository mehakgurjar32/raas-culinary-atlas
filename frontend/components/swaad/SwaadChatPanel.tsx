'use client';

import { ArrowRight, BookOpen, Send, ShoppingBag, Sparkles, Wrench } from 'lucide-react';
import Link from 'next/link';
import React, { useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: { toolName: string; summary: string }[];
  citations?: { title: string; epistemicCategory: string }[];
  cards?: {
    type: 'dish' | 'restaurant' | 'city' | 'trail' | 'cart';
    items: Record<string, unknown>[];
  }[];
  providerMode?: string;
}

const OPENING_MESSAGE: ChatMessage = {
  role: 'assistant',
  content:
    "Namaste! I'm Swaad. Tell me where you're going, what you love to eat, or what you'd like to discover. Let's find a flavour worth remembering.",
};

export function SwaadChatPanel({ compact = false }: { compact?: boolean }) {
  const { refreshCart } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([OPENING_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [sessionKey, setSessionKey] = useState<string | undefined>();
  const [rememberConsent, setRememberConsent] = useState(true);

  const starterPrompts = [
    'Plan a 1-day food trail in Amritsar',
    'Tell me the history of Lucknowi Galouti Kebab',
    'Recommend vegetarian winter dishes in Gujarat',
    'Show forgotten flavours in our archive',
  ];

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch<{
        conversationId: string;
        sessionKey: string;
        reply: string;
        toolCalls: { toolName: string; summary: string }[];
        citations: { title: string; epistemicCategory: string }[];
        cards: { type: 'dish' | 'restaurant' | 'city' | 'trail' | 'cart'; items: Record<string, unknown>[] }[];
        providerMode: string;
      }>('/swaad/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: trimmed,
          conversationId,
          sessionKey,
          rememberPreferencesConsent: rememberConsent,
        }),
      });

      setConversationId(res.conversationId);
      setSessionKey(res.sessionKey);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.reply,
          toolCalls: res.toolCalls,
          citations: res.citations,
          cards: res.cards,
          providerMode: res.providerMode,
        },
      ]);

      if (res.toolCalls?.some((tc) => tc.toolName === 'add_to_cart')) {
        await refreshCart();
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Apologies, I could not reach the Swaad service right now (${(err as Error).message}).`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--raas-surface)] rounded-3xl border border-[var(--raas-border)] overflow-hidden shadow-2xl">
      <div
        className="px-5 py-4 flex items-center justify-between"
        style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full border border-[var(--raas-gold)] bg-black/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[var(--raas-secondary)]" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold tracking-wide text-[var(--raas-secondary)] leading-none">
              SWAAD AI
            </h3>
            <p className="text-[11px] opacity-85 mt-0.5">Personal Indian Food &amp; Travel Companion</p>
          </div>
        </div>
        <label className="hidden sm:flex items-center gap-1.5 text-[11px] opacity-90 cursor-pointer">
          <input
            type="checkbox"
            checked={rememberConsent}
            onChange={(e) => setRememberConsent(e.target.checked)}
            className="accent-[var(--raas-secondary)]"
          />
          Remember dietary preferences
        </label>
      </div>

      <div
        className={`flex-1 overflow-y-auto p-4 space-y-4 bg-[var(--raas-bg)] ${
          compact ? 'max-h-[400px]' : 'min-h-[420px] max-h-[580px]'
        }`}
      >
        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                m.role === 'user'
                  ? 'rounded-br-sm shadow-sm'
                  : 'bg-[var(--raas-surface)] border border-[var(--raas-border)] text-[var(--raas-ink)] rounded-bl-sm shadow-sm'
              }`}
              style={
                m.role === 'user'
                  ? { backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }
                  : undefined
              }
            >
              {m.content}
            </div>

            {m.toolCalls && m.toolCalls.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[88%]">
                {m.toolCalls.map((t, tIdx) => (
                  <span
                    key={tIdx}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--raas-surface-alt)] border border-[var(--raas-border)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--raas-accent)]"
                  >
                    <Wrench className="w-2.5 h-2.5" /> {t.toolName}: {t.summary}
                  </span>
                ))}
              </div>
            )}

            {m.citations && m.citations.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[88%]">
                {m.citations.map((c, cIdx) => (
                  <span
                    key={cIdx}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--raas-surface-alt)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--raas-heading)]"
                  >
                    <BookOpen className="w-2.5 h-2.5" /> {c.title} ({c.epistemicCategory.replace(/_/g, ' ')})
                  </span>
                ))}
              </div>
            )}

            {m.cards && m.cards.length > 0 && (
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-[92%]">
                {m.cards.map((group, gIdx) =>
                  group.items.slice(0, 4).map((item, iIdx) => {
                    if (group.type === 'dish') {
                      return (
                        <Link
                          key={`${gIdx}-${iIdx}`}
                          href={`/dishes/${item.slug}`}
                          className="rounded-xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-2.5 hover:border-[var(--raas-primary)] transition-colors flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-serif text-sm font-bold text-[var(--raas-heading)]">
                              {String(item.name)}
                            </p>
                            <p className="text-[11px] text-[var(--raas-ink-muted)]">
                              {String(item.cityName || item.stateName)} · {String(item.dietaryClassification)}
                            </p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--raas-heading)] shrink-0" />
                        </Link>
                      );
                    }
                    if (group.type === 'restaurant') {
                      return (
                        <Link
                          key={`${gIdx}-${iIdx}`}
                          href={`/restaurants/${item.slug}`}
                          className="rounded-xl border border-[var(--raas-border)] bg-[var(--raas-surface)] p-2.5 hover:border-[var(--raas-primary)] transition-colors flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-serif text-sm font-bold text-[var(--raas-heading)]">
                              {String(item.name)}
                            </p>
                            <p className="text-[11px] text-[var(--raas-ink-muted)]">
                              {String(item.cityName)} · {String(item.priceTier)}
                            </p>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--raas-heading)] shrink-0" />
                        </Link>
                      );
                    }
                    if (group.type === 'cart') {
                      return (
                        <Link
                          key={`${gIdx}-${iIdx}`}
                          href="/cart"
                          className="rounded-xl border border-[var(--raas-primary)] bg-[var(--raas-surface-alt)] p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <ShoppingBag className="w-4 h-4 text-[var(--raas-heading)]" />
                            <div>
                              <p className="text-xs font-bold text-[var(--raas-heading)]">View Cart Summary</p>
                              <p className="text-[11px] text-[var(--raas-ink-muted)]">
                                Subtotal ₹{String(item.subtotalInr || 0)}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[var(--raas-heading)]" />
                        </Link>
                      );
                    }
                    return null;
                  })
                )}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-xs italic text-[var(--raas-heading)] animate-pulse">
            Swaad is consulting MongoDB culinary archives...
          </div>
        )}
      </div>

      {messages.length <= 2 && (
        <div className="px-4 py-2 bg-[var(--raas-surface)] flex flex-wrap gap-1.5 border-t border-[var(--raas-border)]">
          {starterPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendMessage(p)}
              className="rounded-full border border-[var(--raas-border)] bg-[var(--raas-surface-alt)] px-3 py-1 text-[11px] font-medium text-[var(--raas-heading)] hover:border-[var(--raas-primary)] transition-colors"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="border-t border-[var(--raas-border)] bg-[var(--raas-surface)] p-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about cities, dish origins, food trails, or menus..."
          className="flex-1 rounded-full border border-[var(--raas-border)] bg-[var(--raas-bg)] px-4 py-2 text-sm text-[var(--raas-ink)] focus:outline-none focus:border-[var(--raas-primary)]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message to Swaad"
          className="rounded-full p-2.5 disabled:opacity-50 transition-transform hover:scale-105"
          style={{ backgroundColor: 'var(--raas-primary)', color: 'var(--raas-on-primary)' }}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
