'use client';

import { ArrowRight, KeyRound, Mail, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { apiFetch, BACKEND_ORIGIN } from '@/lib/api';
import { useApp } from '@/components/providers/AppProvider';
import { AuthUser } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const { setAuthSession } = useApp();
  const [emailOrUsername, setEmailOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);

  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');

  useEffect(() => {
    apiFetch<{ googleOAuth: boolean }>('/auth/providers')
      .then((p) => setGoogleReady(p.googleOAuth))
      .catch(() => {});
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ token: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ emailOrUsername, password }),
      });
      await setAuthSession(res.token, res.user);
      if (res.user.role === 'admin') router.push('/dashboard/admin');
      else if (res.user.role === 'restaurant_owner') router.push('/dashboard/restaurant');
      else router.push('/profile');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage('');
    try {
      const res = await apiFetch<{
        message: string;
        emailDelivery?: { previewUrl?: string };
      }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: resetEmail }),
      });
      setResetMessage(
        res.message +
          (res.emailDelivery?.previewUrl ? ` Dev Reset Link: ${res.emailDelivery.previewUrl}` : '')
      );
    } catch (err) {
      setResetMessage((err as Error).message);
    }
  };

  const fillDemo = (email: string, pass: string) => {
    setEmailOrUsername(email);
    setPassword(pass);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className="raas-card rounded-3xl p-8">
        <div className="text-center mb-7">
          <span className="font-indic text-sm text-[#702D35]">स्वागतम् · Welcome Back</span>
          <h1 className="font-serif text-4xl font-bold text-[#702D35] mt-1">Sign In to RAAS</h1>
          <p className="text-sm text-[#493329]/75 mt-1">
            Access your Food Passport, Saved Dishes, Swaad History &amp; Orders.
          </p>
        </div>

        {!forgotMode ? (
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493329]/75 mb-1">
                Email or Username
              </label>
              <div className="flex items-center rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3 py-2.5">
                <Mail className="w-4 h-4 text-[#702D35] mr-2" />
                <input
                  type="text"
                  required
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="explorer@raas.in"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#493329]/75 mb-1">
                Password
              </label>
              <div className="flex items-center rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-3 py-2.5">
                <KeyRound className="w-4 h-4 text-[#702D35] mr-2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotMode(true)}
                className="text-xs font-medium text-[#702D35] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full raas-gold-shimmer py-3 text-sm font-semibold text-[#FFF9EF] flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? 'Signing In...' : 'Enter the Atlas'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgot} className="space-y-4">
            <p className="text-xs text-[#493329]/80">
              Enter your registered email to generate a secure password reset token.
            </p>
            <input
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full rounded-xl border border-[#D5AE69]/70 bg-[#FFF9EF] px-4 py-2.5 text-sm"
            />
            {resetMessage && (
              <div className="rounded-xl bg-[#F3EBDD] p-3 text-xs text-[#493329] break-all">
                {resetMessage}
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-full bg-[#702D35] py-2.5 text-xs font-semibold text-[#FFF9EF]"
              >
                Send Reset Link
              </button>
              <button
                type="button"
                onClick={() => setForgotMode(false)}
                className="rounded-full border border-[#D5AE69] px-4 py-2.5 text-xs"
              >
                Back
              </button>
            </div>
          </form>
        )}

        {/* Google OAuth honest check */}
        <div className="mt-6 pt-5 border-t border-[#D5AE69]/35">
          {googleReady ? (
            <a
              href={`${BACKEND_ORIGIN}/api/auth/google`}
              className="w-full rounded-full border border-[#D5AE69] bg-[#FFF9EF] py-2.5 text-xs font-semibold text-[#493329] flex items-center justify-center gap-2 hover:bg-[#F3EBDD]"
            >
              Continue with Google
            </a>
          ) : (
            <p className="text-center text-[11px] text-[#493329]/65">
              Google OAuth is disabled in local env (add <code>GOOGLE_CLIENT_ID</code> &amp;{' '}
              <code>GOOGLE_CLIENT_SECRET</code> in <code>backend/.env</code> to enable).
            </p>
          )}
        </div>

        {/* Seeded Demo Role Quick-Fill */}
        <div className="mt-6 rounded-2xl bg-[#F3EBDD]/75 p-4 border border-[#D5AE69]/40">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#52634A] flex items-center gap-1 mb-2">
            <Sparkles className="w-3 h-3" /> Quick-Fill Seeded Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemo('explorer@raas.in', 'RaasVoyager123!')}
              className="rounded-lg bg-[#FFF9EF] border border-[#D5AE69]/50 px-2.5 py-1.5 text-left hover:border-[#702D35]"
            >
              <strong className="text-[#702D35] block">Explorer</strong>
              <span className="text-[10px] text-[#493329]/70">explorer@raas.in</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('owner@raas.in', 'RaasKitchen123!')}
              className="rounded-lg bg-[#FFF9EF] border border-[#D5AE69]/50 px-2.5 py-1.5 text-left hover:border-[#702D35]"
            >
              <strong className="text-[#702D35] block">Kitchen Owner</strong>
              <span className="text-[10px] text-[#493329]/70">owner@raas.in</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('contributor@raas.in', 'RaasChronicler123!')}
              className="rounded-lg bg-[#FFF9EF] border border-[#D5AE69]/50 px-2.5 py-1.5 text-left hover:border-[#702D35]"
            >
              <strong className="text-[#702D35] block">Contributor</strong>
              <span className="text-[10px] text-[#493329]/70">contributor@raas.in</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@raas.in', 'RaasAdmin123!')}
              className="rounded-lg bg-[#FFF9EF] border border-[#D5AE69]/50 px-2.5 py-1.5 text-left hover:border-[#702D35]"
            >
              <strong className="text-[#702D35] block">Admin</strong>
              <span className="text-[10px] text-[#493329]/70">admin@raas.in</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#493329]/80">
          New to RAAS?{' '}
          <Link href="/register" className="font-semibold text-[#702D35] hover:underline">
            Create your Culinary Passport
          </Link>
        </p>
      </div>
    </div>
  );
}
