import Link from 'next/link';
import { ArrowUpRight, Code2, ExternalLink } from 'lucide-react';
import { PortfolioItemDTO } from '@/lib/defaults';
import { Badge } from '@/components/ui/badge';

export function PortfolioCard({ project }: { project: PortfolioItemDTO }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/10">
      <Link
        href={`/portfolio/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-950"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.imageUrl || '/images/portfolio/demo-corporate.svg'}
          alt={project.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="default" className="bg-slate-950/80 text-blue-300 backdrop-blur-md">
            {project.category}
          </Badge>
          {project.isDemo && (
            <Badge variant="violet" className="bg-slate-950/80 text-violet-300 backdrop-blur-md">
              Demo Project
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link href={`/portfolio/${project.slug}`} className="group/title">
          <h3 className="font-display text-xl font-semibold text-foreground transition-colors group-hover/title:text-blue-400">
            {project.title}
          </h3>
        </Link>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
          {project.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 5).map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-sm">
          <Link
            href={`/portfolio/${project.slug}`}
            className="inline-flex items-center gap-1 font-medium text-blue-500 hover:text-blue-400"
          >
            View Details
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div className="flex items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Source code for ${project.title}`}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                Code
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Live demo for ${project.title}`}
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                Live
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
