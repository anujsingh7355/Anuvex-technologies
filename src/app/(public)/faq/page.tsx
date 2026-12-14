import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getPublicFaqs, getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FaqAccordion } from '@/components/shared/FaqAccordion';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const url = `${getSiteUrl()}/faq`;
  return {
    title: 'Frequently Asked Questions',
    description: `Common questions about ${settings.companyName} services, pricing, timelines, and student project support.`,
    alternates: { canonical: url },
  };
}

export default async function FaqPage() {
  const faqs = await getPublicFaqs();

  return (
    <div className="py-16 sm:py-20">
      <div className="container max-w-4xl space-y-12">
        <div className="text-center space-y-4">
          <Badge>FAQ</Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Clear answers about our development workflow, deliverables, maintenance, and student
            support policies.
          </p>
        </div>

        <FaqAccordion faqs={faqs} />

        <div className="rounded-3xl border border-border/80 bg-card/70 p-8 text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-foreground">Still Have Questions?</h2>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto">
            Reach out directly with your specific requirements and we will be glad to clarify scope
            and timelines.
          </p>
          <Button asChild>
            <Link href="/contact">
              Contact Us
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
