'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FaqItemDTO } from '@/lib/defaults';
import { cn } from '@/lib/utils';

export function FaqAccordion({ faqs }: { faqs: FaqItemDTO[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={faq._id || `${faq.question}-${index}`}
            className="overflow-hidden rounded-2xl border border-border/80 bg-card/80 transition-colors hover:border-blue-500/30"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-display text-base font-semibold text-foreground sm:text-lg">
                {faq.question}
              </span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200',
                  isOpen && 'rotate-180 text-blue-400'
                )}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="border-t border-border/60 px-6 py-4 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
