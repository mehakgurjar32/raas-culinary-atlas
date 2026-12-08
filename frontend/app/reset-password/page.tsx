'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useState } from 'react';
import { apiFetch } from '@/lib/api';

function ResetPasswordInner() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setMessage(res.message);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="raas-card rounded-3xl p-8 space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#702D35]">Set New Password</h1>
        {message ? (
          <div className="space-y-3">
            <p className="text-sm text-[#52634A]">{message}</p>
            <Link href="/login" className="inline-block rounded-full bg-[#702D35] px-5 py-2 text-xs font-semibold text-[#FFF9EF]">
              Sign In Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <p className="text-xs text-red-700">{error}</p>}
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="w-full rounded-xl border border-[#D5AE69] bg-[#FFF9EF] px-4 py-2.5 text-sm"
            />
            <button type="submit" className="w-full rounded-full bg-[#702D35] py-2.5 text-sm font-semibold text-[#FFF9EF]">
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  );
}
