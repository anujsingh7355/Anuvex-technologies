'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

function ResetFormInner() {
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get('email') || 'anujs58341@gmail.com');
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, newPassword, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to reset password.');
        return;
      }
      setSuccess(data.message);
      setToken('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Network error while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="space-y-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
          <Link href="/admin/login" className="block font-semibold text-blue-400 hover:underline">
            Go to Admin Login &rarr;
          </Link>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="reset-email">Admin Email</Label>
        <Input
          id="reset-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reset-token">Reset Token or ADMIN_RECOVERY_KEY</Label>
        <Input
          id="reset-token"
          type="password"
          required
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste email token or server recovery key"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reset-new-pw">New Password</Label>
        <Input
          id="reset-new-pw"
          type="password"
          required
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Min 8 chars, upper, lower & number"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reset-confirm-pw">Confirm New Password</Label>
        <Input
          id="reset-confirm-pw"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Updating Password...
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Reset Admin Password
          </>
        )}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Logo />
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 shadow-xl">
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">
            Set New Admin Password
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            Passwords require at least 8 characters including uppercase, lowercase, and a number.
          </p>

          <Suspense fallback={<div className="text-sm text-muted-foreground">Loading...</div>}>
            <ResetFormInner />
          </Suspense>
        </div>

        <div className="text-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
