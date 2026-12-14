'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Activity, KeyRound, Loader2, Save, ShieldCheck } from 'lucide-react';
import { WebsiteSettingsDTO } from '@/lib/defaults';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';

interface LogRecord {
  _id: string;
  action: string;
  actorEmail: string;
  targetType: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const { notify } = useToast();
  const [settings, setSettings] = useState<WebsiteSettingsDTO | null>(null);
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingContact, setSavingContact] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, lRes] = await Promise.all([
        fetch('/api/admin/settings'),
        fetch('/api/admin/logs?limit=40'),
      ]);
      const sJson = await sRes.json();
      const lJson = await lRes.json();
      if (!sRes.ok) throw new Error(sJson.error || 'Failed to load settings.');
      if (!lRes.ok) throw new Error(lJson.error || 'Failed to load logs.');
      setSettings(sJson.settings);
      setLogs(lJson.logs || []);
    } catch (err) {
      notify({
        title: 'Error loading settings',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingContact(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName: settings.companyName,
          tagline: settings.tagline,
          contactEmail: settings.contactEmail,
          phoneNumber: settings.phoneNumber,
          whatsappNumber: settings.whatsappNumber,
          location: settings.location,
          businessHours: settings.businessHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save contact settings.');
      setSettings(data.settings);
      notify({ title: 'Contact & WhatsApp settings saved', variant: 'success' });
      loadAll();
    } catch (err) {
      notify({
        title: 'Save failed',
        description: err instanceof Error ? err.message : 'Try again.',
        variant: 'error',
      });
    } finally {
      setSavingContact(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPw(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      notify({ title: 'Password changed successfully', variant: 'success' });
      loadAll();
    } catch (err) {
      notify({
        title: 'Password update failed',
        description: err instanceof Error ? err.message : 'Verify your current password.',
        variant: 'error',
      });
    } finally {
      setSavingPw(false);
    }
  };

  if (loading || !settings) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Admin Settings &amp; Activity Logs
        </h1>
        <p className="text-sm text-muted-foreground">
          Update public contact details, configure WhatsApp, rotate your admin password, and audit
          recent activity.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Company Contact & WhatsApp */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-500" />
              Company Contact &amp; WhatsApp Configuration
            </CardTitle>
            <CardDescription>
              Configure permitted public contact channels. Leave WhatsApp blank to hide WhatsApp
              contact buttons until ready.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveContact} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Company Name</Label>
                  <Input
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Public Contact Email</Label>
                  <Input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Tagline</Label>
                <Input
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>WhatsApp Number (Country code + digits, e.g. 91XXXXXXXXXX)</Label>
                  <Input
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                    placeholder="Digits only with country code"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Business Phone (Optional)</Label>
                  <Input
                    value={settings.phoneNumber}
                    onChange={(e) => setSettings({ ...settings, phoneNumber: e.target.value })}
                    placeholder="+91 ..."
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Location Label</Label>
                  <Input
                    value={settings.location}
                    onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Business Hours</Label>
                  <Input
                    value={settings.businessHours}
                    onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })}
                  />
                </div>
              </div>

              <Button type="submit" disabled={savingContact}>
                <Save className="h-4 w-4" />
                {savingContact ? 'Saving...' : 'Save Contact Settings'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-violet-400" />
              Change Admin Password
            </CardTitle>
            <CardDescription>
              Use at least 8 characters with uppercase, lowercase, and a numeric digit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cur-pw">Current Password</Label>
                <Input
                  id="cur-pw"
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="new-pw">New Password</Label>
                <Input
                  id="new-pw"
                  type="password"
                  required
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="conf-pw">Confirm New Password</Label>
                <Input
                  id="conf-pw"
                  type="password"
                  required
                  value={pwForm.confirmPassword}
                  onChange={(e) =>
                    setPwForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                  }
                />
              </div>

              <Button type="submit" disabled={savingPw} className="w-full">
                {savingPw ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Activity Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-500" />
            Admin Activity Logs
          </CardTitle>
          <CardDescription>Most recent 40 administrative actions recorded in MongoDB.</CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No activity logs recorded yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2.5 pr-4">Action</th>
                    <th className="py-2.5 pr-4">Actor</th>
                    <th className="py-2.5 pr-4">Details</th>
                    <th className="py-2.5 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="py-3 pr-4 font-mono text-xs font-semibold text-blue-400 whitespace-nowrap">
                        {log.action}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground whitespace-nowrap">
                        {log.actorEmail}
                      </td>
                      <td className="py-3 pr-4 text-foreground">{log.details}</td>
                      <td className="py-3 text-right text-muted-foreground whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
