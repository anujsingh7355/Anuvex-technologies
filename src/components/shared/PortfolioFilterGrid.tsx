'use client';

import React, { useState } from 'react';
import { PortfolioItemDTO } from '@/lib/defaults';
import { PORTFOLIO_CATEGORIES } from '@/models/PortfolioProject';
import { PortfolioCard } from '@/components/shared/PortfolioCard';

export function PortfolioFilterGrid({ projects }: { projects: PortfolioItemDTO[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories = ['All', ...PORTFOLIO_CATEGORIES];

  const filtered = projects.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              selectedCategory === category
                ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-md shadow-blue-600/20'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card/60 p-12 text-center text-muted-foreground">
          No published projects found in the &ldquo;{selectedCategory}&rdquo; category yet.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <PortfolioCard key={project.slug} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
