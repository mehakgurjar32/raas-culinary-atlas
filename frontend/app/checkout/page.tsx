'use client';

import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '@/components/providers/AppProvider';
import { apiFetch } from '@/lib/api';

interface AddressRow {
  _id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export default function CheckoutPage() {
  const { user, authLoading, cart, refreshCart } = useApp();
  const router = useRouter();

  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('pickup');
  const [manualAddr, setManualAddr] = useState({
    recipientName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [prepared, setPrepared] = useState<{
    gateway: string;
    gatewayOrderId: string;
    amountInr: number;
    pricing: { subtotalInr: number; deliveryFeeInr: number; taxesInr: number; totalInr: number };
    isSandbox: boolean;
    razorpayKeyId?: string;
  } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const idempotencyKey = useMemo(() => `idem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      apiFetch<AddressRow[]>('/users/addresses').then((list) => {
        setAddresses(list);
        if (list[0]) setSelectedAddressId(list[0]._id);
      });
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (cart?.restaurant) {
      setFulfillmentType(cart.restaurant.deliveryAvailable ? 'delivery' : 'pickup');
    }
  }, [cart]);

  const activeAddressObj = useMemo(() => {
    if (selectedAddressId) {
      const found = addresses.find((a) => a._id === selectedAddressId);
      if (found) return found;
    }
    if (manualAddr.line1 && manualAddr.recipientName) return manualAddr;
    return undefined;
  }, [selectedAddressId, addresses, manualAddr]);

  const handlePrepare = async () => {
    setError('');
    setBusy(true);
    try {
      const data = await apiFetch<typeof prepared>('/orders/checkout/prepare', {
        method: 'POST',
        body: JSON.stringify({
          fulfillmentType,
          addressId: selectedAddressId || undefined,
          deliveryAddress: fulfillmentType === 'delivery' ? activeAddressObj : undefined,
          idempotencyKey,
        }),
      });
      setPrepared(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmSandboxPayment = async () => {
    if (!prepared) return;
    setError('');
    setBusy(true);
    try {
      const order = await apiFetch<{ _id: string }>('/orders/checkout/confirm', {
        method: 'POST',
        body: JSON.stringify({
          gatewayOrderId: prepared.gatewayOrderId,
          gatewayPaymentId: `sandbox_pay_${Date.now()}`,
          fulfillmentType,
          deliveryAddress: fulfillmentType === 'delivery' ? activeAddressObj : undefined,
          idempotencyKey,
        }),
      });
      await refreshCart();
      router.push(`/orders/${order._id}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-3">
        <h1 className="font-serif text-3xl text-[#702D35]">Cart is empty</h1>
        <p className="text-sm text-[#493329]/80">Add dishes from a restaurant before checking out.</p>
      </div>
    );
  }

  const deliverySupported = Boolean(cart.restaurant?.deliveryAvailable);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#52634A]">
          Transactional Checkout &amp; Idempotency Guard
        </span>
        <h1 className="font-serif text-4xl font-bold text-[#702D35]">Complete Your Order</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          {/* Fulfillment Mode */}
          <div className="raas-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#702D35]">Fulfillment Method</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={!deliverySupported}
                onClick={() => setFulfillmentType('delivery')}
                className={`rounded-xl border p-3.5 text-left text-xs transition-colors ${
                  fulfillmentType === 'delivery'
                    ? 'border-[#702D35] bg-[#702D35]/10 text-[#702D35]'
                    : 'border-[#D5AE69]/50 bg-[#FFF9EF]'
                } disabled:opacity-45`}
              >
                <strong className="block text-sm">Delivery</strong>
                <span>{deliverySupported ? `Fee ₹${cart.restaurant?.deliveryFeeInr || 0}` : 'Not offered by this kitchen'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`rounded-xl border p-3.5 text-left text-xs transition-colors ${
                  fulfillmentType === 'pickup'
                    ? 'border-[#702D35] bg-[#702D35]/10 text-[#702D35]'
                    : 'border-[#D5AE69]/50 bg-[#FFF9EF]'
                }`}
              >
                <strong className="block text-sm">Self Pickup</strong>
                <span>Ready in ~{cart.restaurant?.estimatedPrepMinutes || 25} mins</span>
              </button>
            </div>
          </div>

          {/* Delivery Address */}
          {fulfillmentType === 'delivery' && (
            <div className="raas-card rounded-2xl p-5 space-y-3">
              <h2 className="font-serif text-2xl font-bold text-[#702D35]">Delivery Address</h2>
              {addresses.length > 0 && (
                <div className="space-y-2">
                  {addresses.map((a) => (
                    <label
                      key={a._id}
                      className={`block rounded-xl border p-3 text-xs cursor-pointer ${
                        selectedAddressId === a._id ? 'border-[#702D35] bg-[#F3EBDD]/70' : 'border-[#D5AE69]/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="addr"
                        checked={selectedAddressId === a._id}
                        onChange={() => setSelectedAddressId(a._id)}
                        className="mr-2 accent-[#702D35]"
                      />
                      <strong>{a.label}</strong> — {a.recipientName}, {a.line1}, {a.city} ({a.pincode})
                    </label>
                  ))}
                  <label className="block text-xs text-[#702D35] cursor-pointer pt-1">
                    <input
                      type="radio"
                      name="addr"
                      checked={selectedAddressId === ''}
                      onChange={() => setSelectedAddressId('')}
                      className="mr-2"
                    />
                    Or enter another address below
                  </label>
                </div>
              )}

              {selectedAddressId === '' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-2">
                  <input
                    placeholder="Recipient Name"
                    value={manualAddr.recipientName}
                    onChange={(e) => setManualAddr({ ...manualAddr, recipientName: e.target.value })}
                    className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
                  />
                  <input
                    placeholder="Phone"
                    value={manualAddr.phone}
                    onChange={(e) => setManualAddr({ ...manualAddr, phone: e.target.value })}
                    className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
                  />
                  <input
                    placeholder="Street Line"
                    value={manualAddr.line1}
                    onChange={(e) => setManualAddr({ ...manualAddr, line1: e.target.value })}
                    className="sm:col-span-2 rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
                  />
                  <input
                    placeholder="City"
                    value={manualAddr.city}
                    onChange={(e) => setManualAddr({ ...manualAddr, city: e.target.value })}
                    className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="State"
                      value={manualAddr.state}
                      onChange={(e) => setManualAddr({ ...manualAddr, state: e.target.value })}
                      className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
                    />
                    <input
                      placeholder="Pincode"
                      value={manualAddr.pincode}
                      onChange={(e) => setManualAddr({ ...manualAddr, pincode: e.target.value })}
                      className="rounded-lg border border-[#D5AE69] bg-[#FFF9EF] px-3 py-2"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Summary & Payment Step */}
        <div className="lg:col-span-5 raas-card rounded-2xl p-6 h-fit space-y-4">
          <h2 className="font-serif text-2xl font-bold text-[#702D35]">Payment &amp; Confirmation</h2>
          <div className="text-xs space-y-1.5 text-[#493329]">
            {cart.items.map((i, idx) => (
              <div key={idx} className="flex justify-between">
                <span>
                  {i.quantity}× {i.name}
                </span>
                <span>₹{i.lineTotalInr}</span>
              </div>
            ))}
          </div>

          {!prepared ? (
            <button
              type="button"
              disabled={busy}
              onClick={handlePrepare}
              className="w-full rounded-full raas-gold-shimmer py-3 text-sm font-semibold text-[#FFF9EF]"
            >
              {busy ? 'Computing Authoritative Total...' : 'Initialize Payment Session'}
            </button>
          ) : (
            <div className="space-y-4 pt-2 border-t border-[#D5AE69]/40">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{prepared.pricing.subtotalInr}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₹{prepared.pricing.deliveryFeeInr}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST / Taxes</span>
                  <span>₹{prepared.pricing.taxesInr}</span>
                </div>
                <div className="flex justify-between font-bold text-[#702D35] text-base pt-1 border-t border-[#D5AE69]/30">
                  <span>Total Payable</span>
                  <span>₹{prepared.pricing.totalInr}</span>
                </div>
              </div>

              {prepared.isSandbox ? (
                <div className="rounded-xl border border-[#D5AE69] bg-[#F3EBDD] p-3.5 text-xs space-y-2">
                  <p className="font-semibold text-[#702D35] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Development Sandbox Gateway
                  </p>
                  <p className="text-[#493329]/85">
                    <code>RAZORPAY_KEY_ID</code> is not set in <code>backend/.env</code>. This test flow validates
                    MongoDB order &amp; payment creation transparently without charging real money.
                  </p>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleConfirmSandboxPayment}
                    className="w-full rounded-full bg-[#52634A] py-2.5 text-xs font-semibold text-[#FFF9EF] flex items-center justify-center gap-2 hover:bg-[#3F4D38]"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Complete Sandbox Order (₹{prepared.amountInr})
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-[#52634A] bg-[#52634A]/10 p-3.5 text-xs space-y-2">
                  <p className="font-semibold text-[#52634A] flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4" /> Razorpay Order Ready ({prepared.gatewayOrderId})
                  </p>
                  <p>Proceed with live Razorpay checkout verification.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
