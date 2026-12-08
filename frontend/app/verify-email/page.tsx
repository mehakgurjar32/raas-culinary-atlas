'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';

function VerifyEmailInner() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'ok' | 'err'>('loading');
  const [msg, setMsg] = useState('Verifying your email...');

  useEffect(() => {
    if (!token) {
      setStatus('err');
      setMsg('No verification token found in the URL.');
      return;
    }
    apiFetch<{ message: string }>('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then((res) => {
        setStatus('ok');
        setMsg(res.message);
      })
      .catch((err) => {
        setStatus('err');
        setMsg((err as Error).message);
      });
  }, [token]);

  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="raas-card rounded-3xl p-8 space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#702D35]">Email Verification</h1>
        <p className={`text-sm ${status === 'err' ? 'text-red-700' : 'text-[#52634A]'}`}>{msg}</p>
        <Link href="/profile" className="inline-block rounded-full bg-[#702D35] px-6 py-2.5 text-xs font-semibold text-[#FFF9EF]">
          Go to Profile
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
