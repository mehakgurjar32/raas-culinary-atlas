'use client';

import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';

export default function CartPage() {
  const { user, authLoading, cart, refreshCart } = useApp();
  const router = useRouter();

  const updateQty = async (index: number, quantity: number) => {
    await apiFetch(`/orders/cart/items/${index}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
    await refreshCart();
  };

  const clearAll = async () => {
    await apiFetch('/orders/cart', { method: 'DELETE' });
    await refreshCart();
  };

  if (authLoading) return <div className="p-16 text-center">Loading cart...</div>;
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <ShoppingBag className="w-10 h-10 text-[#702D35] mx-auto" />
        <h1 className="font-serif text-3xl font-bold text-[#702D35]">Sign in to View Your Cart</h1>
        <p className="text-sm text-[#493329]/80">
          RAAS persists your shopping cart securely in MongoDB across sessions.
        </p>
        <Link href="/login" className="inline-block rounded-full bg-[#702D35] px-6 py-2.5 text-sm font-semibold text-[#FFF9EF]">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-4xl font-bold text-[#702D35]">Your Culinary Cart</h1>
          {cart?.restaurantName && (
            <p className="text-sm text-[#52634A] mt-1">
              From <strong>{cart.restaurantName}</strong>
              {cart.restaurant?.isSampleData ? ' (Sample Kitchen)' : ''}
            </p>
          )}
        </div>
        {cart && cart.items.length > 0 && (
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear Cart
          </button>
        )}
      </div>

      {!cart || cart.items.length === 0 ? (
        <div className="raas-card rounded-3xl p-12 text-center space-y-4">
          <ShoppingBag className="w-10 h-10 text-[#D5AE69] mx-auto" />
          <h2 className="font-serif text-2xl text-[#702D35]">Your plate is empty</h2>
          <p className="text-sm text-[#493329]/75">Explore regional kitchens or ask Swaad to recommend a meal.</p>
          <Link href="/restaurants" className="inline-block rounded-full bg-[#702D35] px-6 py-2.5 text-xs font-semibold text-[#FFF9EF]">
            Browse Kitchens
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            {cart.items.map((item, idx) => (
              <div key={idx} className="raas-card rounded-2xl p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#702D35]">{item.name}</h3>
                  {item.selectedVariation && (
                    <p className="text-xs text-[#52634A]">Portion: {item.selectedVariation.name}</p>
                  )}
                  {item.selectedAddOns?.length > 0 && (
                    <p className="text-xs text-[#493329]/75">
                      Add-ons: {item.selectedAddOns.map((a) => a.name).join(', ')}
                    </p>
                  )}
                  <p className="text-xs font-semibold text-[#493329] mt-1">₹{item.unitTotalInr} each</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-full border border-[#D5AE69] bg-[#FFF9EF]">
                    <button
                      onClick={() => updateQty(idx, item.quantity - 1)}
                      className="p-2 text-[#702D35]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(idx, item.quantity + 1)}
                      className="p-2 text-[#702D35]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="font-serif text-xl font-bold text-[#702D35] w-16 text-right">
                    ₹{item.lineTotalInr}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 raas-card rounded-2xl p-6 h-fit space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#702D35]">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{cart.subtotalInr}</span>
              </div>
              <div className="flex justify-between text-[#493329]/75">
                <span>Est. Taxes (5%)</span>
                <span>₹{Math.round(cart.subtotalInr * 0.05)}</span>
              </div>
              <div className="border-t border-[#D5AE69]/40 pt-2 flex justify-between font-bold text-[#702D35] text-base">
                <span>Est. Total</span>
                <span>₹{cart.subtotalInr + Math.round(cart.subtotalInr * 0.05)}</span>
              </div>
            </div>

            <button
              onClick={() => router.push('/checkout')}
              className="w-full rounded-full raas-gold-shimmer py-3 text-sm font-semibold text-[#FFF9EF] flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
