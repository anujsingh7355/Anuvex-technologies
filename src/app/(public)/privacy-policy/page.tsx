import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Privacy Policy',
    description: 'Privacy Policy for Anuvex Technologies website and inquiry services.',
    alternates: { canonical: `${getSiteUrl()}/privacy-policy` },
  };
}

export default async function PrivacyPolicyPage() {
  const settings = await getPublicSettings();

  return (
    <div className="py-16 sm:py-20">
      <article className="container max-w-3xl space-y-8">
        <div className="space-y-3">
          <Badge>Legal</Badge>
          <h1 className="font-display text-4xl font-bold text-foreground">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground">Effective Date: December 2026</p>
        </div>

        <div className="space-y-6 text-sm sm:text-base leading-relaxed text-muted-foreground">
          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              1. Information We Collect
            </h2>
            <p>
              When you submit an inquiry or service request on {settings.companyName}, we collect
              only the information you voluntarily provide: your full name, email address, optional
              phone number, requested service, budget range, optional target deadline, and project
              description.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              2. How We Use Your Information
            </h2>
            <p>
              Submitted inquiry data is stored securely in our database solely to review your
              requirements, communicate regarding quotes or project milestones, and deliver
              requested services. We do not sell, rent, or distribute your contact details to third
              parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              3. Cookies &amp; Authentication
            </h2>
            <p>
              Public browsing does not require tracking cookies. Strictly necessary HTTP-only
              session cookies are used solely for authenticated administrator access on protected
              routes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-foreground">
              4. Data Security &amp; Retention
            </h2>
            <p>
              We apply input validation, rate limiting, and access controls to safeguard inquiry
              records. You may request access to, correction of, or deletion of your inquiry data at
              any time by contacting{' '}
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
