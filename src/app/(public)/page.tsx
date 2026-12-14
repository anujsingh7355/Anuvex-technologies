import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  GraduationCap,
  Layers,
  Lock,
  Rocket,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  getPublicFaqs,
  getPublicPortfolioProjects,
  getPublicServices,
  getPublicSettings,
} from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ServiceIcon } from '@/components/shared/ServiceIcon';
import { PortfolioCard } from '@/components/shared/PortfolioCard';
import { FaqAccordion } from '@/components/shared/FaqAccordion';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const siteUrl = getSiteUrl();
  return {
    title: settings.seo.homeTitle || settings.seo.defaultTitle,
    description: settings.seo.homeDescription || settings.seo.defaultDescription,
    alternates: { canonical: siteUrl },
    openGraph: {
      title: settings.seo.homeTitle || settings.seo.defaultTitle,
      description: settings.seo.homeDescription || settings.seo.defaultDescription,
      url: siteUrl,
    },
  };
}

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discovery & Scope',
    description:
      'We clarify your goals, target audience, required features, and technical constraints to establish a clear written scope.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Architecture & UI Design',
    description:
      'We design responsive layouts, data models, and component hierarchies focused on speed, clarity, and accessible contrast.',
    icon: Layers,
  },
  {
    step: '03',
    title: 'Full-Stack Engineering',
    description:
      'Clean TypeScript, Next.js, and MongoDB implementation with validated forms, secure APIs, and responsive breakpoints.',
    icon: Code2,
  },
  {
    step: '04',
    title: 'QA, Launch & Support',
    description:
      'End-to-end verification, SEO checks, production deployment on Vercel, and reliable ongoing maintenance options.',
    icon: Rocket,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Direct Founder Collaboration',
    description:
      'Work directly with Anuj Singh and our engineering workflow—no layers of miscommunication or agency hand-offs.',
    icon: Cpu,
  },
  {
    title: 'Custom Modern Stack',
    description:
      'Built on Next.js, TypeScript, Tailwind CSS, and MongoDB Atlas for fast loading, maintainability, and clean scaling.',
    icon: Zap,
  },
  {
    title: 'Security & Validation First',
    description:
      'Every form and admin workflow is protected with Zod validation, rate limiting, hashed passwords, and HTTP-only sessions.',
    icon: Lock,
  },
  {
    title: 'Honest Scope & Deliverables',
    description:
      'Clear milestones, realistic timelines, and documented codebases—never inflated claims or hidden template bloat.',
    icon: CheckCircle2,
  },
];

export default async function HomePage() {
  const [settings, featuredServices, featuredProjects, faqs] = await Promise.all([
    getPublicSettings(),
    getPublicServices({ featuredOnly: true }),
    getPublicPortfolioProjects({ featuredOnly: true }),
    getPublicFaqs(),
  ]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.companyName,
    url: getSiteUrl(),
    founder: {
      '@type': 'Person',
      name: settings.founderName,
    },
    email: settings.contactEmail,
    description: settings.tagline,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60 bg-grid-pattern">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-brand-glow"
        />
        <div className="container relative py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-6 px-3.5 py-1 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              {settings.hero.badge}
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.12]">
              {settings.hero.heading}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {settings.hero.subheading}
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link href="/contact">
                  {settings.hero.primaryCtaText || 'Get a Free Quote'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
                <Link href="/services">
                  {settings.hero.secondaryCtaText || 'Explore Our Services'}
                </Link>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-muted-foreground sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-blue-500" aria-hidden="true" />
                Custom Next.js &amp; TypeScript Architecture
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-violet-500" aria-hidden="true" />
                E-commerce &amp; Full-Stack Web Apps
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-cyan-500" aria-hidden="true" />
                Responsive &amp; SEO-Ready Delivery
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="py-20 sm:py-24">
        <div className="container">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Badge variant="default" className="mb-3">
                Services Overview
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {settings.homepageSections.servicesHeading}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {settings.homepageSections.servicesSubheading}
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/services">
                View All Services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.slice(0, 6).map((service) => (
              <div
                key={service.slug}
                className="group flex flex-col rounded-2xl border border-border/80 bg-card/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 text-blue-500 ring-1 ring-blue-500/25">
                    <ServiceIcon name={service.iconName} className="h-5 w-5" />
                  </div>
                  <Badge variant={service.category === 'Student' ? 'violet' : 'secondary'}>
                    {service.category}
                  </Badge>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold text-foreground">
                  {service.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {service.shortDescription}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-sm">
                  <span className="text-xs font-medium text-muted-foreground">
                    {service.startingPrice || 'Custom Quote'}
                  </span>
                  <Link
                    href={
                      service.category === 'Student'
                        ? `/student-services#${service.slug}`
                        : `/services#${service.slug}`
                    }
                    className="inline-flex items-center gap-1 font-medium text-blue-500 hover:text-blue-400"
                  >
                    Inquire
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Portfolio Projects */}
      <section className="border-y border-border/60 bg-card/30 py-20 sm:py-24">
        <div className="container">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <Badge variant="violet" className="mb-3">
                Portfolio Showcase
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {settings.homepageSections.portfolioHeading}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {settings.homepageSections.portfolioSubheading}
              </p>
            </div>
            <Button asChild variant="outline">
              <Link href="/portfolio">
                Explore Portfolio
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.slice(0, 3).map((project) => (
              <PortfolioCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Development Process */}
      <section className="py-20 sm:py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="default" className="mb-3">
              Development Process
            </Badge>
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {settings.homepageSections.processHeading}
            </h2>
            <p className="mt-3 text-muted-foreground">
              {settings.homepageSections.processSubheading}
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-border/80 bg-card/80 p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-500">
                      STEP {item.step}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Anuvex Technologies */}
      <section className="border-y border-border/60 bg-card/30 py-20 sm:py-24">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5 space-y-4">
              <Badge variant="default">Why Anuvex Technologies</Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {settings.homepageSections.whyChooseHeading}
              </h2>
              <p className="leading-relaxed text-muted-foreground">
                {settings.homepageSections.whyChooseSubheading}
              </p>
              <div className="pt-2">
                <Button asChild variant="outline">
                  <Link href="/about">
                    Meet Founder {settings.founderName}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_CHOOSE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 text-blue-500">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Student Services Section */}
      <section className="py-20 sm:py-24">
        <div className="container">
          <div className="overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-blue-950/50 via-card to-violet-950/50 p-8 sm:p-12">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-4">
                <Badge variant="violet">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  Student Services
                </Badge>
                <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {settings.homepageSections.studentHeading}
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  {settings.homepageSections.studentSubheading}
                </p>
                <ul className="grid gap-2.5 pt-2 text-sm text-foreground/90 sm:grid-cols-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0" aria-hidden="true" />
                    College mini-project assistance
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0" aria-hidden="true" />
                    Project reports &amp; documentation
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0" aria-hidden="true" />
                    PowerPoint presentations (PPT)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0" aria-hidden="true" />
                    ATS-friendly Resume &amp; CV formatting
                  </li>
                </ul>
              </div>
              <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-center gap-3">
                <Button asChild size="lg">
                  <Link href="/student-services">
                    Explore Student Services
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <p className="text-xs text-muted-foreground lg:text-right max-w-xs">
                  Legitimate learning support and original project assistance. No false academic or
                  employment guarantees.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="border-t border-border/60 bg-card/30 py-20 sm:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl">
            <div className="text-center mb-10">
              <Badge variant="default" className="mb-3">
                FAQ
              </Badge>
              <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {settings.homepageSections.faqHeading}
              </h2>
            </div>

            <FaqAccordion faqs={faqs.slice(0, 6)} />

            <div className="mt-8 text-center">
              <Button asChild variant="outline">
                <Link href="/faq">View All Questions</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-20 sm:py-24">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-r from-blue-600/15 via-indigo-600/10 to-violet-600/15 p-8 sm:p-14 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {settings.homepageSections.ctaHeading}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              {settings.homepageSections.ctaSubheading}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/contact">
                  Get a Free Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/portfolio">See Demo Showcases</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
