'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import React from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { SwaadChatPanel } from './SwaadChatPanel';

export function SwaadFloatingWidget() {
  const { swaadOpen, setSwaadOpen } = useApp();
  const pathname = usePathname();

  if (pathname === '/swaad') return null;

  return (
    <>
      <button
        onClick={() => setSwaadOpen(!swaadOpen)}
        aria-label="Open Swaad AI Companion"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full raas-gold-shimmer px-5 py-3 text-sm font-semibold shadow-2xl border border-[var(--raas-gold)]"
      >
        <Sparkles className="w-4 h-4" />
        <span>Ask Swaad AI</span>
      </button>

      <AnimatePresence>
        {swaadOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-20 right-4 sm:right-6 z-50 w-[94vw] max-w-md shadow-2xl"
          >
            <div className="relative">
              <button
                onClick={() => setSwaadOpen(false)}
                aria-label="Close Swaad drawer"
                className="absolute top-3.5 right-3.5 z-10 rounded-full bg-black/30 p-1 text-white hover:bg-black/50"
              >
                <X className="w-4 h-4" />
              </button>
              <SwaadChatPanel compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
