'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useApp } from '@/components/providers/AppProvider';
import { AuthUser } from '@/types';

export default function RegisterPage() {
  const router = useRouter();
  const { setAuthSession } = useApp();
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    role: 'explorer' as 'explorer' | 'restaurant_owner' | 'local_contributor',
    preferredLanguage: 'en',
  });
  const [error, setError] = useState('');
  const [verifyBanner, setVerifyBanner] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        token: string;
        user: AuthUser;
        emailDelivery?: { previewUrl?: string };
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      await setAuthSession(res.token, res.user);
      if (res.emailDelivery?.previewUrl) {
        setVerifyBanner(res.emailDelivery.previewUrl);
      } else {
        router.push('/profile');
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="raas-card rounded-3xl p-8">
        <div className="text-center mb-6">
          <span className="font-indic text-sm text-[#702D35]">अतिथि देवो भव</span>
          <h1 className="font-serif text-4xl font-bold text-[#702D35] mt-1">Create RAAS Account</h1>
          <p className="text-sm text-[#493329]/75 mt-1">
            Receive your digital Food Passport and begin chronicling India&apos;s flavours.
          </p>
        </div>

        {verifyBanner ? (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl border border-[#52634A] bg-[#52634A]/10 p-4 text-sm text-[#493329]">
              <p className="font-semibold text-[#52634A]">Account Created &amp; Signed In!</p>
              <p className="text-xs mt-1">
                SMTP is not configured in local dev, so use this verification link to verify your email:
              </p>
              <a
                href={verifyBanner}
                className="mt-2 inline-block text-xs font-semibold text-[#702D35] underline break-all"
              >
                {verifyBanner}
              </a>
            </div>
            <button
              onClick={() => router.push('/profile')}
              className="rounded-full bg-[#702D35] px-6 py-2.5 text-sm font-semibold text-[#FFF9EF]"
            >
              Continue to Profile →
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#493329]/75 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Meera Sharma"
                  className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#493329]/75 mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })}
                  placeholder="meera_rasoi"
                  className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#493329]/75 mb-1">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="meera@example.com"
                className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#493329]/75 mb-1">Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3.5 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#493329]/75 mb-1">Role</label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      role: e.target.value as 'explorer' | 'restaurant_owner' | 'local_contributor',
                    })
                  }
                  className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3 py-2 text-sm"
                >
                  <option value="explorer">Culinary Explorer</option>
                  <option value="restaurant_owner">Restaurant Owner</option>
                  <option value="local_contributor">Local Contributor</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-[#493329]/75 mb-1">Language</label>
                <select
                  value={form.preferredLanguage}
                  onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                  className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3 py-2 text-sm"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full raas-gold-shimmer py-3 text-sm font-semibold text-[#FFF9EF]"
            >
              {loading ? 'Creating Passport...' : 'Register & Mint Food Passport'}
            </button>
          </form>
        )}

        <p className="mt-5 text-center text-xs text-[#493329]/80">
          Already registered?{' '}
          <Link href="/login" className="font-semibold text-[#702D35] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
