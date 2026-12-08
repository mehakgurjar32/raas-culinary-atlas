'use client';

import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { apiFetch } from '@/lib/api';

interface OrderDetail {
  _id: string;
  orderNumber: string;
  restaurantName: string;
  fulfillmentType: 'delivery' | 'pickup';
  status: string;
  paymentStatus: string;
  cancellationPolicyNote: string;
  items: { name: string; quantity: number; lineTotalInr: number; selectedVariation?: string }[];
  pricing: { subtotalInr: number; deliveryFeeInr: number; taxesInr: number; totalInr: number };
  statusTimeline: { status: string; note: string; timestamp: string }[];
  payment?: { gateway: string; gatewayOrderId: string; status: string };
}

export default function OrderTrackerPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async () => {
    try {
      const data = await apiFetch<OrderDetail>(`/orders/${id}`);
      setOrder(data);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  useEffect(() => {
    if (!id) return;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', { withCredentials: true });
    socket.emit('join:order', id);
    socket.on('order:status_updated', (payload: { status: string; statusTimeline: OrderDetail['statusTimeline'] }) => {
      setOrder((prev) =>
        prev ? { ...prev, status: payload.status, statusTimeline: payload.statusTimeline } : prev
      );
    });
    return () => {
      socket.disconnect();
    };
  }, [id]);

  const handleCancel = async () => {
    if (!order) return;
    try {
      const updated = await apiFetch<OrderDetail>(`/orders/${order._id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Cancelled by customer before preparation' }),
      });
      setOrder(updated);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  if (error && !order) return <div className="p-16 text-center text-red-700">{error}</div>;
  if (!order) return <div className="p-16 text-center">Loading live order tracker...</div>;

  const canCancel = ['placed', 'confirmed'].includes(order.status);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <div className="raas-card rounded-3xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#52634A]">
            Live Socket.IO Order Tracker
          </span>
          <h1 className="font-serif text-4xl font-bold text-[#702D35] mt-1">{order.orderNumber}</h1>
          <p className="text-sm text-[#493329]/80">
            {order.restaurantName} · <strong className="uppercase">{order.fulfillmentType}</strong>
          </p>
        </div>

        <div className="text-right space-y-2">
          <span className="inline-block rounded-full bg-[#702D35] px-4 py-1.5 text-xs font-semibold uppercase text-[#FFF9EF]">
            {order.status.replace(/_/g, ' ')}
          </span>
          {canCancel && (
            <div>
              <button
                onClick={handleCancel}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 hover:underline"
              >
                <XCircle className="w-3.5 h-3.5" /> Cancel Order
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Real-Time Status Timeline</h2>
          <div className="space-y-4">
            {order.statusTimeline.map((step, i) => (
              <div key={i} className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#52634A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-[#702D35] uppercase">
                    {step.status.replace(/_/g, ' ')}
                  </p>
                  <p className="text-xs text-[#493329]/85">{step.note}</p>
                  <p className="text-[10px] text-[#493329]/60 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" /> {new Date(step.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#493329]/65 pt-2 border-t border-[#D5AE69]/30">
            Policy: {order.cancellationPolicyNote}
          </p>
        </div>

        <div className="md:col-span-5 raas-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Receipt Summary</h2>
          <div className="space-y-2 text-xs">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {item.quantity}× {item.name} {item.selectedVariation ? `(${item.selectedVariation})` : ''}
                </span>
                <span>₹{item.lineTotalInr}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-[#D5AE69]/40 pt-3 text-xs space-y-1">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{order.pricing.subtotalInr}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>₹{order.pricing.deliveryFeeInr}</span></div>
            <div className="flex justify-between"><span>Taxes</span><span>₹{order.pricing.taxesInr}</span></div>
            <div className="flex justify-between font-bold text-sm text-[#702D35] pt-1">
              <span>Total Paid</span>
              <span>₹{order.pricing.totalInr}</span>
            </div>
          </div>
          {order.payment && (
            <p className="text-[11px] text-[#52634A]">
              Gateway: {order.payment.gateway} ({order.payment.status})
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
