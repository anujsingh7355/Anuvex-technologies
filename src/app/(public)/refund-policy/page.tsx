import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Refund and Cancellation Policy',
    description: 'Refund and Cancellation Policy for Anuvex Technologies projects and services.',
    alternates: { canonical: `${getSiteUrl()}/refund-policy` },
  };
}

export default async function RefundPolicyPage() {
  const settings = await getPublicSettings();

  return (
    <div className="py-16 sm:py-20">
      <article className="container max-w-3xl space-y-8">
        <div className="space-y-3">
          <Badge>Legal</Badge>
          <h1 className="font-display text-4xl font-bold text-foreground">
            Refund and Cancellation Policy
          </h1>
          <p className="text-sm text-muted-foreground">Effective Date: December 2026</p>
        </div>

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              1. Cancellation Before Work Begins
            </h2>
            <p>
              If you cancel a confirmed service order before development or drafting has started,
              any advance deposit (minus payment gateway processing charges, if applicable) will be
              refunded within 7 business days.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              2. Milestone-Based Projects
            </h2>
            <p>
              For ongoing website, e-commerce, or web application engagements, work is billed by
              milestone. Completed and approved milestones are non-refundable. If a project is
              paused or cancelled mid-milestone, only the unworked portion of any advance payment
              is eligible for a pro-rata refund.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              3. Completed Deliverables
            </h2>
            <p>
              Once final source code, documentation, slide decks, or resume deliverables have been
              handed over as agreed, refunds are not applicable. Minor revisions covered under the
              agreed scope remain available during the handover window.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              4. Requesting a Cancellation or Refund
            </h2>
            <p>
              To request a cancellation or review, email{' '}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-blue-400 underline underline-offset-4"
              >
                {settings.contactEmail}
              </a>{' '}
              with your project reference or inquiry ID.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
