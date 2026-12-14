import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Code2, Compass, Eye, ShieldCheck, Target } from 'lucide-react';
import { getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const url = `${getSiteUrl()}/about`;
  return {
    title: settings.seo.aboutTitle || 'About Us',
    description: settings.seo.aboutDescription,
    alternates: { canonical: url },
    openGraph: {
      title: settings.seo.aboutTitle || 'About Us | Anuvex Technologies',
      description: settings.seo.aboutDescription,
      url,
    },
  };
}

export default async function AboutPage() {
  const settings = await getPublicSettings();

  return (
    <div className="py-16 sm:py-20">
      <div className="container space-y-20">
        {/* Intro */}
        <section className="mx-auto max-w-4xl text-center space-y-5">
          <Badge>About {settings.companyName}</Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            {settings.tagline}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {settings.about.intro}
          </p>
        </section>

        {/* Mission & Vision */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border/80 bg-card/80 p-8 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground">Our Mission</h2>
            <p className="leading-relaxed text-muted-foreground">{settings.about.mission}</p>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/80 p-8 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-500">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-foreground">Our Vision</h2>
            <p className="leading-relaxed text-muted-foreground">{settings.about.vision}</p>
          </div>
        </section>

        {/* Founder Section */}
        <section className="rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card to-blue-950/25 p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-blue-500/30 bg-card/90 shadow-2xl shadow-blue-950/30">
                <div className="relative aspect-[3/2] w-full overflow-hidden bg-slate-950">
                  <Image
                    src="/images/founder-anuj-singh.jpg"
                    alt={`${settings.founderName} — ${settings.about.founderTitle} at ${settings.companyName}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="border-t border-border/70 px-5 py-3.5 text-center">
                  <p className="font-display text-lg font-bold text-foreground">
                    {settings.founderName}
                  </p>
                  <p className="text-xs font-medium text-blue-400">
                    {settings.about.founderTitle}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <Badge variant="violet">Leadership &amp; Engineering</Badge>
              <h2 className="font-display text-3xl font-bold text-foreground">
                Meet {settings.founderName}
              </h2>
              <p className="leading-relaxed text-muted-foreground">{settings.about.founderBio}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Badge variant="secondary">Next.js &amp; TypeScript</Badge>
                <Badge variant="secondary">Full-Stack Architecture</Badge>
                <Badge variant="secondary">MongoDB &amp; REST APIs</Badge>
                <Badge variant="secondary">UI/UX Systems</Badge>
              </div>
            </div>
          </div>
        </section>

        {/* Company Values */}
        <section className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <Badge>Core Values</Badge>
            <h2 className="font-display text-3xl font-bold text-foreground">
              Principles That Guide Every Build
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.about.values.map((val, idx) => (
              <div
                key={`${val.title}-${idx}`}
                className="rounded-2xl border border-border/80 bg-card/80 p-6 space-y-3"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                  {idx % 3 === 0 ? (
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  ) : idx % 3 === 1 ? (
                    <Compass className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Code2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">{val.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{val.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Development Approach */}
        <section className="rounded-3xl border border-border/80 bg-card/60 p-8 sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8 space-y-3">
              <Badge variant="default">Development Approach</Badge>
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                {settings.about.approachTitle}
              </h2>
              <p className="leading-relaxed text-muted-foreground">
                {settings.about.approachDescription}
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Button asChild size="lg">
                <Link href="/contact">
                  Start a Conversation
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
