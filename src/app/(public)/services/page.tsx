import type { Metadata } from 'next';
import { ShieldAlert } from 'lucide-react';
import { getPublicServices, getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { ServicesExplorer } from '@/components/shared/ServicesExplorer';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const url = `${getSiteUrl()}/services`;
  return {
    title: settings.seo.servicesTitle || 'Services',
    description: settings.seo.servicesDescription,
    alternates: { canonical: url },
    openGraph: {
      title: settings.seo.servicesTitle || 'Services | Anuvex Technologies',
      description: settings.seo.servicesDescription,
      url,
    },
  };
}

export default async function ServicesPage() {
  const services = await getPublicServices();

  return (
    <div className="py-16 sm:py-20">
      <div className="container space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <Badge>Our Services</Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Web Development, Digital Solutions &amp; Student Services
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Every engagement includes transparent deliverables, clean engineering, and direct
            communication. Select any service below to inspect deliverables or submit an inquiry.
          </p>
        </div>

        <div className="mx-auto flex max-w-3xl items-start gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 text-xs sm:text-sm text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" aria-hidden="true" />
          <p>
            <strong className="text-foreground">Scope Transparency:</strong> We deliver verified
            technical work, clean documentation, and structured design. We do not promise specific
            business revenue, search rankings, academic grades, or guaranteed employment outcomes.
          </p>
        </div>

        <ServicesExplorer services={services} />
      </div>
    </div>
  );
}
