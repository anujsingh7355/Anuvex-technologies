import type { Metadata } from 'next';
import { Clock, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import { getPublicServices, getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { buildWhatsAppUrl } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { InquiryForm } from '@/components/forms/InquiryForm';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const url = `${getSiteUrl()}/contact`;
  return {
    title: settings.seo.contactTitle || 'Contact Us',
    description: settings.seo.contactDescription,
    alternates: { canonical: url },
    openGraph: {
      title: settings.seo.contactTitle || 'Contact Us | Anuvex Technologies',
      description: settings.seo.contactDescription,
      url,
    },
  };
}

export default async function ContactPage() {
  const [settings, services] = await Promise.all([
    getPublicSettings(),
    getPublicServices(),
  ]);

  const serviceTitles = [
    ...services.map((s) => s.title),
    'General Inquiry / Other Digital Solution',
  ];

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I would like to discuss a project.`
  );

  return (
    <div className="py-16 sm:py-20">
      <div className="container space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <Badge>Contact Us</Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Let&rsquo;s Discuss Your Project
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Share your requirements, timeline, and budget range. We review every inquiry carefully
            and reply with clear next steps.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-border/80 bg-card/85 p-6 sm:p-10 shadow-sm">
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">
              Send a Project Inquiry
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Fields marked with * are required. Your details are stored securely and used solely to
              respond to your request.
            </p>
            <InquiryForm services={serviceTitles} source="contact" />
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-border/80 bg-card/85 p-6 sm:p-8 space-y-6">
              <h2 className="font-display text-xl font-bold text-foreground">
                Direct Contact Information
              </h2>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Email</p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="text-muted-foreground hover:text-blue-400 break-all"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Location</p>
                    <p className="text-muted-foreground">{settings.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Working Hours</p>
                    <p className="text-muted-foreground">{settings.businessHours}</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/70 pt-5 space-y-3">
                <h3 className="font-display text-base font-semibold text-foreground">
                  WhatsApp Consultation
                </h3>
                {whatsappUrl ? (
                  <>
                    <p className="text-xs text-muted-foreground">
                      Prefer a quick message? Connect directly with {settings.companyName} on
                      WhatsApp.
                    </p>
                    <Button
                      asChild
                      className="w-full bg-emerald-600 hover:bg-emerald-500 from-emerald-600 to-emerald-600"
                    >
                      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Chat on WhatsApp
                      </a>
                    </Button>
                  </>
                ) : (
                  <p className="rounded-xl border border-border bg-secondary/40 p-3.5 text-xs text-muted-foreground">
                    WhatsApp direct chat link will appear here once a business WhatsApp number is
                    configured in environment variables or Admin Settings.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card/60 p-6 flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-500" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-muted-foreground">
                <p className="font-semibold text-foreground mb-1">Privacy &amp; Confidentiality</p>
                Your project idea, contact details, and requirements are treated confidentially and
                never shared with third-party brokers.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
