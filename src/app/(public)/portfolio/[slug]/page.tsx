import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, Code2, ExternalLink } from 'lucide-react';
import { getPublicProjectBySlug } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  const url = `${getSiteUrl()}/portfolio/${project.slug}`;
  return {
    title: project.title,
    description: project.shortDescription,
    alternates: { canonical: url },
    openGraph: {
      title: `${project.title} | Anuvex Technologies`,
      description: project.shortDescription,
      url,
    },
  };
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="py-14 sm:py-20">
      <div className="container max-w-5xl space-y-10">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Portfolio
        </Link>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{project.category}</Badge>
            {project.isDemo && <Badge variant="violet">Demo Project</Badge>}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            {project.title}
          </h1>
          <p className="text-lg text-muted-foreground">{project.shortDescription}</p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-border/80 bg-slate-950 shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.imageUrl || '/images/portfolio/demo-corporate.svg'}
            alt={project.title}
            className="w-full object-cover max-h-[520px]"
          />
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-bold text-foreground">
                Project Overview
              </h2>
              <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                {project.fullDescription}
              </p>
            </div>

            {project.deliverables && project.deliverables.length > 0 && (
              <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-bold text-foreground">
                  Key Deliverables &amp; Highlights
                </h2>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  {project.deliverables.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-blue-500"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-5">
              <div>
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Technology Stack
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <Badge key={tech} variant="secondary" className="px-3 py-1">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>

              {(project.liveUrl || project.githubUrl) && (
                <div className="space-y-2.5 border-t border-border/60 pt-5">
                  {project.liveUrl && (
                    <Button asChild className="w-full">
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        Open Live Website
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                  {project.githubUrl && (
                    <Button asChild variant="outline" className="w-full">
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        View Source Code
                        <Code2 className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                </div>
              )}

              <div className="border-t border-border/60 pt-5 space-y-3">
                <p className="text-sm text-muted-foreground">
                  Want Anuvex Technologies to build something tailored to your requirements?
                </p>
                <Button asChild variant="default" className="w-full">
                  <Link href="/contact">
                    Request a Similar Build
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
