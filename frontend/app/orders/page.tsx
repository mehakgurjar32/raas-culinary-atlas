'use client';

import { ArrowRight, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';

interface OrderSummary {
  _id: string;
  orderNumber: string;
  restaurantName: string;
  fulfillmentType: string;
  status: string;
  paymentStatus: string;
  pricing: { totalInr: number };
  createdAt: string;
}

export default function OrdersPage() {
  const { user, authLoading } = useApp();
  const router = useRouter();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      apiFetch<OrderSummary[]>('/orders')
        .then(setOrders)
        .finally(() => setLoading(false));
    }
  }, [authLoading, user, router]);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-serif text-4xl font-bold text-[#702D35]">Order History &amp; Live Tracking</h1>

      {loading ? (
        <div className="py-12 text-center">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="raas-card rounded-2xl p-12 text-center space-y-3">
          <ShoppingBag className="w-10 h-10 text-[#D5AE69] mx-auto" />
          <p className="font-serif text-2xl text-[#702D35]">No orders yet</p>
          <Link href="/restaurants" className="inline-block rounded-full bg-[#702D35] px-5 py-2 text-xs font-semibold text-[#FFF9EF]">
            Discover Kitchens
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <Link
              key={o._id}
              href={`/orders/${o._id}`}
              className="raas-card rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-[#702D35] transition-colors"
            >
              <div>
                <div className="flex items-center gap-2">
                  <strong className="font-serif text-xl text-[#702D35]">{o.orderNumber}</strong>
                  <span className="rounded-full bg-[#F3EBDD] px-2.5 py-0.5 text-[11px] font-semibold text-[#702D35] uppercase">
                    {o.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-xs text-[#493329]/80 mt-1">
                  {o.restaurantName} · {o.fulfillmentType} · Payment: {o.paymentStatus}
                </p>
              </div>
              <div className="text-right">
                <p className="font-serif text-xl font-bold text-[#702D35]">₹{o.pricing.totalInr}</p>
                <span className="text-xs text-[#52634A] inline-flex items-center gap-1">
                  Track <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
