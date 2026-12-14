import type { Metadata } from 'next';
import {
  CheckCircle2,
  Code2,
  FileText,
  FileUser,
  GraduationCap,
  Presentation,
  ShieldAlert,
} from 'lucide-react';
import { getPublicSettings } from '@/lib/data';
import { getSiteUrl } from '@/lib/env';
import { Badge } from '@/components/ui/badge';
import { InquiryForm } from '@/components/forms/InquiryForm';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const url = `${getSiteUrl()}/student-services`;
  return {
    title: settings.seo.studentTitle || 'Student Services',
    description: settings.seo.studentDescription,
    alternates: { canonical: url },
    openGraph: {
      title: settings.seo.studentTitle || 'Student Services | Anuvex Technologies',
      description: settings.seo.studentDescription,
      url,
    },
  };
}

const STUDENT_SECTIONS = [
  {
    id: 'college-mini-projects',
    serviceName: 'College Mini-Project Assistance',
    title: 'College Mini-Project Assistance',
    icon: GraduationCap,
    summary:
      'Original, cleanly structured mini-projects built for practical learning and live demonstration, complete with local setup steps and code walkthrough notes.',
    highlights: [
      'Original codebase tailored to your topic and tech stack',
      'Clear module structure and commented key functions',
      'Local installation and database setup guide',
      'Architecture explanation so you understand how every part works',
    ],
    placeholder:
      'Describe your project topic, preferred tech stack (e.g., React, Next.js, Python, Node.js, MongoDB), and key features...',
  },
  {
    id: 'project-reports-documentation',
    serviceName: 'Project Documentation and Reports',
    title: 'Project Documentation and Reports',
    icon: FileText,
    summary:
      'Structured engineering documentation—SRS, system design, ER/DFD diagrams, module breakdowns, and formatted project reports based on your actual build.',
    highlights: [
      'Consistent chapter structure (Abstract, SRS, Design, Testing)',
      'Clean ER, DFD, and system architecture diagrams',
      'Proper headings, table of contents, and figure labels',
      'Editable document plus print-ready PDF formatting',
    ],
    placeholder:
      'Share your project title, required sections or college format guidelines, and approximate page scope...',
  },
  {
    id: 'powerpoint-presentations-ppt',
    serviceName: 'Presentation and PPT Design',
    title: 'Presentation and PPT Design',
    icon: Presentation,
    summary:
      'Clear, modern technical slide decks designed to communicate your architecture, workflow, and live demo smoothly during project reviews.',
    highlights: [
      'Clean visual hierarchy without overcrowded text walls',
      'Architecture diagrams, flowcharts, and feature comparisons',
      'Concise speaker notes for confident walkthroughs',
      'Editable PPTX and PDF slide exports',
    ],
    placeholder:
      'Mention your presentation topic, approximate slide count, and any specific rubric or sections required...',
  },
  {
    id: 'resume-cv-design',
    serviceName: 'Resume and CV Formatting',
    title: 'Resume and CV Formatting',
    icon: FileUser,
    summary:
      'ATS-friendly, clean resume and CV layout design highlighting your genuine skills, projects, and education without visual clutter or fabricated claims.',
    highlights: [
      'Clean ATS-compatible typography and section layout',
      'Clear emphasis on technical projects and real skills',
      'Consistent spacing, margins, and clickable portfolio links',
      'Editable source document and crisp PDF output',
    ],
    placeholder:
      'Mention your target role/internship domain, current background, and whether you need a 1-page or 2-page CV...',
  },
  {
    id: 'learning-web-app-development',
    serviceName: 'Website and Application Development (Learning & Demo)',
    title: 'Website & Application Development for Learning and Demonstration',
    icon: Code2,
    summary:
      'End-to-end demo web apps and learning builds demonstrating real-world authentication, APIs, and database persistence for technical showcases and portfolios.',
    highlights: [
      'Full-stack Next.js, TypeScript, or MERN stack architecture',
      'Working authentication, CRUD workflows, and responsive UI',
      'Clean README with setup and deployment instructions',
      'Practical learning reference for full-stack workflows',
    ],
    placeholder:
      'Describe the application concept, user roles, database requirements, and what you want to demonstrate...',
  },
];

export default function StudentServicesPage() {
  const serviceOptions = STUDENT_SECTIONS.map((s) => s.serviceName);

  return (
    <div className="py-16 sm:py-20">
      <div className="container space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <Badge variant="violet">Student Services</Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Structured Learning &amp; Project Assistance
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            We support students with original learning projects, technical documentation, clean
            presentations, and professional CV formatting—built for clarity and hands-on
            understanding.
          </p>
        </div>

        <div className="mx-auto flex max-w-4xl items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-xs sm:text-sm text-muted-foreground">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
          <p>
            <strong className="text-foreground">Ethical Commitment:</strong> Anuvex Technologies
            provides legitimate learning support, original demonstration builds, and formatting
            assistance. We never promise academic grades, institutional approvals, or guaranteed
            employment.
          </p>
        </div>

        {/* Quick Jump Links */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {STUDENT_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="rounded-full border border-border bg-card px-4 py-1.5 text-xs sm:text-sm font-medium text-muted-foreground transition hover:border-violet-500/40 hover:text-foreground"
            >
              {sec.title}
            </a>
          ))}
        </div>

        <div className="space-y-10">
          {STUDENT_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-3xl border border-border/80 bg-card/85 p-6 sm:p-10 shadow-sm"
              >
                <div className="grid gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-5 space-y-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-violet-600/20 text-violet-400 ring-1 ring-violet-500/30">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                      {section.title}
                    </h2>
                    <p className="leading-relaxed text-muted-foreground">{section.summary}</p>
                    <ul className="space-y-2.5 pt-1 text-sm text-muted-foreground">
                      {section.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-violet-400"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-7 rounded-2xl border border-border/70 bg-secondary/20 p-6">
                    <h3 className="font-display text-lg font-semibold text-foreground mb-1">
                      Request {section.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mb-5">
                      Include your deadline and key requirements for an accurate quote.
                    </p>
                    <InquiryForm
                      services={serviceOptions}
                      defaultService={section.serviceName}
                      lockService
                      source="student-service"
                      showDeadline
                      budgetVariant="student"
                      submitLabel="Submit Student Request"
                      descriptionPlaceholder={section.placeholder}
                    />
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
