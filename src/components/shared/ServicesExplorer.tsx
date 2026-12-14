'use client';

import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { ServiceItemDTO } from '@/lib/defaults';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ServiceIcon } from '@/components/shared/ServiceIcon';
import { InquiryForm } from '@/components/forms/InquiryForm';

export function ServicesExplorer({ services }: { services: ServiceItemDTO[] }) {
  const [filter, setFilter] = useState<'All' | 'Business' | 'Student'>('All');
  const [openFormSlug, setOpenFormSlug] = useState<string | null>(null);

  const visibleServices = services.filter((s) => filter === 'All' || s.category === filter);
  const serviceNames = services.map((s) => s.title);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(['All', 'Business', 'Student'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-all ${
              filter === tab
                ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab === 'All' ? `All Services (${services.length})` : `${tab} Services`}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {visibleServices.map((service) => {
          const isFormOpen = openFormSlug === service.slug;
          return (
            <section
              key={service.slug}
              id={service.slug}
              className="scroll-mt-24 rounded-2xl border border-border/80 bg-card/85 p-6 sm:p-8 shadow-sm transition-colors hover:border-blue-500/35"
            >
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 text-blue-500 ring-1 ring-blue-500/25">
                      <ServiceIcon name={service.iconName} className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={service.category === 'Student' ? 'violet' : 'default'}>
                          {service.category} Service
                        </Badge>
                        {service.startingPrice && (
                          <Badge variant="outline">{service.startingPrice}</Badge>
                        )}
                      </div>
                      <h2 className="mt-1 font-display text-2xl font-bold text-foreground">
                        {service.title}
                      </h2>
                    </div>
                  </div>

                  <p className="leading-relaxed text-muted-foreground">{service.fullDescription}</p>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-border/70 bg-secondary/30 p-5 space-y-4">
                  <div>
                    <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
                      Key Deliverables
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                      {service.deliverables.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-blue-500"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    type="button"
                    onClick={() => setOpenFormSlug(isFormOpen ? null : service.slug)}
                    variant={isFormOpen ? 'secondary' : 'default'}
                    className="w-full"
                  >
                    {isFormOpen ? (
                      <>
                        Hide Inquiry Form
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      </>
                    ) : (
                      <>
                        Inquire About {service.title}
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {isFormOpen && (
                <div className="mt-8 border-t border-border/70 pt-8">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-foreground">
                        Request a Quote: {service.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Share your requirements and timeline. We respond within 1 business day.
                      </p>
                    </div>
                    <ArrowRight className="hidden h-5 w-5 text-blue-500 sm:block" aria-hidden="true" />
                  </div>
                  <InquiryForm
                    services={serviceNames}
                    defaultService={service.title}
                    lockService
                    source="service"
                    showDeadline={service.category === 'Student'}
                    budgetVariant={service.category === 'Student' ? 'student' : 'business'}
                    submitLabel={`Request ${service.title}`}
                  />
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
