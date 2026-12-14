'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Inbox,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

interface OverviewResponse {
  stats: {
    totalInquiries: number;
    newInquiries: number;
    inProgressInquiries: number;
    convertedLeads: number;
    closedInquiries: number;
    totalProjects: number;
    publishedProjects: number;
    totalServices: number;
    enabledServices: number;
  };
  recentInquiries: Array<{
    _id: string;
    inquiryId: string;
    name: string;
    email: string;
    service: string;
    budgetRange: string;
    status: string;
    createdAt: string;
  }>;
  serviceSummary: Array<{ service: string; count: number }>;
  recentLogs: Array<{
    _id: string;
    action: string;
    actorEmail: string;
    details: string;
    createdAt: string;
  }>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch('/api/admin/overview');
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error || 'Failed to load dashboard overview.');
        }
        if (active) setData(json);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to fetch dashboard data.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-6 text-sm text-red-400">
        {error || 'Failed to load dashboard overview.'}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Inquiries',
      value: data.stats.totalInquiries,
      icon: Inbox,
      accent: 'text-blue-400 bg-blue-500/10',
    },
    {
      label: 'New Inquiries',
      value: data.stats.newInquiries,
      icon: Sparkles,
      accent: 'text-amber-400 bg-amber-500/10',
    },
    {
      label: 'In Progress',
      value: data.stats.inProgressInquiries,
      icon: Clock,
      accent: 'text-violet-400 bg-violet-500/10',
    },
    {
      label: 'Converted Leads',
      value: data.stats.convertedLeads,
      icon: CheckCircle2,
      accent: 'text-emerald-400 bg-emerald-500/10',
    },
    {
      label: 'Portfolio Projects',
      value: `${data.stats.publishedProjects} / ${data.stats.totalProjects}`,
      sub: 'Published / Total',
      icon: FolderKanban,
      accent: 'text-cyan-400 bg-cyan-500/10',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Live metrics calculated directly from MongoDB Atlas collections.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/admin/inquiries">Manage Inquiries</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/portfolio">Manage Portfolio</Link>
          </Button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">{card.label}</span>
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <p className="mt-3 font-display text-2xl font-bold text-foreground">
                  {card.value}
                </p>
                {card.sub && <p className="mt-0.5 text-[11px] text-muted-foreground">{card.sub}</p>}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Inquiries */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Inquiry Activity</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/inquiries">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentInquiries.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No inquiries received yet. Submissions from Contact, Services, and Student Services
                will appear here.
              </p>
            ) : (
              <div className="space-y-3">
                {data.recentInquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-border/70 bg-secondary/20 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-blue-400">
                          {inq.inquiryId}
                        </span>
                        <Badge variant="outline">{inq.status}</Badge>
                      </div>
                      <p className="mt-1 font-medium text-sm text-foreground truncate">
                        {inq.name} &middot;{' '}
                        <span className="font-normal text-muted-foreground">{inq.email}</span>
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {inq.service} ({inq.budgetRange})
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatDate(inq.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Service Request Summary */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Service Request Summary</CardTitle>
          </CardHeader>
          <CardContent>
            {data.serviceSummary.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No service requests recorded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {data.serviceSummary.map((item) => {
                  const pct =
                    data.stats.totalInquiries > 0
                      ? Math.round((item.count / data.stats.totalInquiries) * 100)
                      : 0;
                  return (
                    <div key={item.service} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-foreground truncate pr-2">
                          {item.service}
                        </span>
                        <span className="shrink-0 font-mono text-muted-foreground">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Admin Activity */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-500" aria-hidden="true" />
            Recent Admin Activity
          </CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/settings">Full Activity Logs</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data.recentLogs.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No administrative activity logged yet.
            </p>
          ) : (
            <div className="divide-y divide-border/60">
              {data.recentLogs.map((log) => (
                <div
                  key={log._id}
                  className="flex flex-col justify-between gap-1 py-2.5 text-xs sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="font-mono font-semibold text-blue-400 mr-2">
                      {log.action}
                    </span>
                    <span className="text-foreground">{log.details}</span>
                  </div>
                  <span className="shrink-0 text-muted-foreground">
                    {formatDate(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
