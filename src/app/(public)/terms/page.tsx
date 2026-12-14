import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Terms and Conditions',
    description: 'Terms and Conditions governing website usage and service engagements with Anuvex Technologies.',
    alternates: { canonical: `${getSiteUrl()}/terms` },
  };
}

export default async function TermsPage() {
  const settings = await getPublicSettings();

  return (
    <div className="py-16 sm:py-20">
      <article className="container max-w-3xl space-y-8">
        <div className="space-y-3">
          <Badge>Legal</Badge>
          <h1 className="font-display text-4xl font-bold text-foreground">
            Terms and Conditions
          </h1>
          <p className="text-sm text-muted-foreground">Effective Date: December 2026</p>
        </div>

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              1. Scope of Services
            </h2>
            <p>
              {settings.companyName} provides custom website development, e-commerce engineering,
              web application development, maintenance, and structured student learning/documentation
              services. Specific deliverables, timelines, and pricing are confirmed in writing for
              each engagement before work starts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              2. No Guaranteed Outcomes
            </h2>
            <p>
              While we engineer software to high technical standards, we do not guarantee specific
              business revenue, search engine rankings, academic grades, institutional approvals, or
              employment outcomes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              3. Student Services Usage
            </h2>
            <p>
              College mini-projects, documentation, presentation decks, and CV formatting services
              are intended for legitimate educational support, technical demonstrations, and
              formatting assistance. Clients remain responsible for adhering to their institution&rsquo;s
              academic guidelines.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              4. Intellectual Property
            </h2>
            <p>
              Upon full payment of agreed project fees, ownership of custom client deliverables
              transfers as specified in the project agreement, excluding open-source libraries or
              reusable internal tooling.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">5. Contact</h2>
            <p>
              Questions regarding these terms may be sent to{' '}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="text-blue-400 underline underline-offset-4"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
