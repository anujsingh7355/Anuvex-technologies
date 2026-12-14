import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Info } from 'lucide-react';
import { getPublicPortfolioProjects, getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PortfolioFilterGrid } from '@/components/shared/PortfolioFilterGrid';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const url = `${getSiteUrl()}/portfolio`;
  return {
    title: settings.seo.portfolioTitle || 'Portfolio',
    description: settings.seo.portfolioDescription,
    alternates: { canonical: url },
    openGraph: {
      title: settings.seo.portfolioTitle || 'Portfolio | Anuvex Technologies',
      description: settings.seo.portfolioDescription,
      url,
    },
  };
}

export default async function PortfolioPage() {
  const projects = await getPublicPortfolioProjects();
  const hasDemoProjects = projects.some((p) => p.isDemo);

  return (
    <div className="py-16 sm:py-20">
      <div className="container space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <Badge variant="violet">Portfolio</Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Projects &amp; Engineering Showcases
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Explore our web architecture patterns, storefront builds, full-stack dashboards, and
            structured student showcase systems.
          </p>
        </div>

        {hasDemoProjects && (
          <div className="mx-auto flex max-w-3xl items-start gap-3 rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4 text-xs sm:text-sm text-muted-foreground">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
            <p>
              Entries marked <strong className="text-foreground">Demo Project</strong> are
              internal architecture showcases created by Anuvex Technologies to demonstrate our
              engineering standards until live client case studies are published.
            </p>
          </div>
        )}

        <PortfolioFilterGrid projects={projects} />

        <div className="rounded-3xl border border-border/80 bg-card/60 p-8 sm:p-10 flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Have a Similar Project in Mind?
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Share your idea and requirements to receive a structured scope and quote.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/contact">
              Discuss Your Project
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
