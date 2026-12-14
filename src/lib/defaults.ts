export interface ServiceItemDTO {
  _id?: string;
  title: string;
  slug: string;
  category: 'Business' | 'Student';
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  startingPrice?: string;
  iconName: string;
  isEnabled: boolean;
  isFeatured: boolean;
  displayOrder: number;
}

export interface PortfolioItemDTO {
  _id?: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: 'Business Website' | 'E-Commerce' | 'Web Application' | 'Custom Design' | 'Student Project';
  techStack: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  deliverables: string[];
  isPublished: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  displayOrder: number;
}

export interface FaqItemDTO {
  _id?: string;
  question: string;
  answer: string;
  category: 'General' | 'Business Services' | 'Student Services' | 'Pricing & Process';
  isPublished: boolean;
  displayOrder: number;
}

export interface WebsiteSettingsDTO {
  companyName: string;
  tagline: string;
  founderName: string;
  contactEmail: string;
  phoneNumber: string;
  whatsappNumber: string;
  location: string;
  businessHours: string;
  socialLinks: {
    github: string;
    linkedin: string;
    instagram: string;
    twitter: string;
  };
  hero: {
    badge: string;
    heading: string;
    subheading: string;
    primaryCtaText: string;
    secondaryCtaText: string;
  };
  about: {
    intro: string;
    mission: string;
    vision: string;
    founderTitle: string;
    founderBio: string;
    approachTitle: string;
    approachDescription: string;
    values: Array<{ title: string; description: string }>;
  };
  homepageSections: {
    servicesHeading: string;
    servicesSubheading: string;
    portfolioHeading: string;
    portfolioSubheading: string;
    processHeading: string;
    processSubheading: string;
    whyChooseHeading: string;
    whyChooseSubheading: string;
    studentHeading: string;
    studentSubheading: string;
    faqHeading: string;
    ctaHeading: string;
    ctaSubheading: string;
  };
  footer: {
    description: string;
    copyrightText: string;
    disclaimerText: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    homeTitle: string;
    homeDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    servicesTitle: string;
    servicesDescription: string;
    portfolioTitle: string;
    portfolioDescription: string;
    studentTitle: string;
    studentDescription: string;
    contactTitle: string;
    contactDescription: string;
  };
}

export const DEFAULT_SERVICES: ServiceItemDTO[] = [
  {
    title: 'Business Website Development',
    slug: 'business-website-development',
    category: 'Business',
    shortDescription:
      'Custom, brand-aligned websites engineered for credibility, lead capture, and search visibility.',
    fullDescription:
      'We design and build tailored business websites from scratch using modern frameworks like Next.js and TypeScript. Every site is structured around clear user journeys, clean semantic HTML, and fast page loads so prospective customers can understand your services and reach you effortlessly.',
    deliverables: [
      'Custom responsive UI across mobile, tablet, and desktop',
      'Contact & lead inquiry forms with server-side validation',
      'Technical SEO setup (metadata, Open Graph, sitemap, robots.txt)',
      'Performance optimization & accessible component architecture',
      'Deployment setup and post-launch handover documentation',
    ],
    startingPrice: 'Custom Quote',
    iconName: 'Globe',
    isEnabled: true,
    isFeatured: true,
    displayOrder: 1,
  },
  {
    title: 'E-commerce Website Development',
    slug: 'ecommerce-website-development',
    category: 'Business',
    shortDescription:
      'Scalable online storefronts with intuitive product discovery, cart workflows, and checkout integration.',
    fullDescription:
      'Build a reliable digital storefront tailored to your catalog and operational workflow. We implement clean product filtering, variant selection, secure payment gateway integration, order tracking dashboards, and mobile-first checkout experiences.',
    deliverables: [
      'Product catalog, category filtering, and search implementation',
      'Shopping cart, order summary, and payment gateway integration',
      'Inventory and order management backend workflows',
      'Mobile-optimized product detail pages and image optimization',
      'Security best practices for checkout and customer data',
    ],
    startingPrice: 'Custom Quote',
    iconName: 'ShoppingCart',
    isEnabled: true,
    isFeatured: true,
    displayOrder: 2,
  },
  {
    title: 'Custom Web Design',
    slug: 'custom-web-design',
    category: 'Business',
    shortDescription:
      'Bespoke UI/UX design systems, wireframes, and visual identities crafted without generic templates.',
    fullDescription:
      'Stand out with an original visual system designed around your brand personality and audience expectations. We focus on typography, color hierarchy, interactive states, and accessible contrast so your digital product looks polished and remains easy to navigate.',
    deliverables: [
      'Interactive wireframes and page layout architecture',
      'Consistent color, typography, and component design system',
      'Dark and light theme specifications where applicable',
      'Accessible contrast ratios and keyboard-friendly navigation',
      'Developer-ready UI components in Tailwind CSS',
    ],
    startingPrice: 'Custom Quote',
    iconName: 'Palette',
    isEnabled: true,
    isFeatured: true,
    displayOrder: 3,
  },
  {
    title: 'Modern, Fast and Responsive Websites',
    slug: 'modern-fast-responsive-websites',
    category: 'Business',
    shortDescription:
      'High-speed frontend architecture tuned for Core Web Vitals, clean animations, and every screen size.',
    fullDescription:
      'Whether upgrading an outdated site or launching a lean marketing presence, we eliminate bloat and build responsive interfaces that load quickly on mobile networks and look sharp on high-resolution displays.',
    deliverables: [
      'Mobile-first responsive layout audit and implementation',
      'Asset, font, and image loading optimization',
      'Clean CSS transitions without heavy runtime overhead',
      'Cross-browser compatibility verification',
      'Lighthouse performance and accessibility review',
    ],
    startingPrice: 'Custom Quote',
    iconName: 'Zap',
    isEnabled: true,
    isFeatured: false,
    displayOrder: 4,
  },
  {
    title: 'Web Application Development',
    slug: 'web-application-development',
    category: 'Business',
    shortDescription:
      'Full-stack web apps with authentication, role-based dashboards, REST APIs, and MongoDB/SQL databases.',
    fullDescription:
      'From internal operations tools and client portals to SaaS MVPs, we architect full-stack TypeScript web applications backed by secure APIs, structured databases, and clean admin interfaces.',
    deliverables: [
      'Database schema modeling and indexing strategy',
      'Secure authentication with hashed credentials and HTTP-only cookies',
      'Validated REST API endpoints with rate limiting',
      'Role-based admin or user dashboard workflows',
      'Environment configuration and cloud deployment setup',
    ],
    startingPrice: 'Custom Quote',
    iconName: 'Layers',
    isEnabled: true,
    isFeatured: true,
    displayOrder: 5,
  },
  {
    title: 'Digital Solutions and Website Maintenance',
    slug: 'digital-solutions-website-maintenance',
    category: 'Business',
    shortDescription:
      'Ongoing updates, bug fixes, dependency upgrades, security hardening, and feature enhancements.',
    fullDescription:
      'Keep your existing web presence healthy, secure, and up to date. We provide structured maintenance retainers and one-off troubleshooting for Next.js, React, Node.js, and modern web deployments.',
    deliverables: [
      'Dependency updates and security patch verification',
      'Bug resolution and UI responsiveness fixes',
      'Content, landing page, and feature updates',
      'Uptime, build health, and deployment troubleshooting',
      'Database backup guidance and configuration reviews',
    ],
    startingPrice: 'Custom Quote',
    iconName: 'ShieldCheck',
    isEnabled: true,
    isFeatured: false,
    displayOrder: 6,
  },
  {
    title: 'College Mini Projects',
    slug: 'college-mini-projects',
    category: 'Student',
    shortDescription:
      'Original web and software mini-projects built for learning, technical demonstrations, and viva walkthroughs.',
    fullDescription:
      'We collaborate with students to design and build original, clean, well-commented college mini-projects with practical architecture and setup walkthroughs so you genuinely understand how every module works.',
    deliverables: [
      'Original source code structured for clarity and learning',
      'Local setup guide and environment configuration instructions',
      'Architecture explanation and code walkthrough notes',
      'Clean UI and sample seed data for live demonstration',
      'Note: Support is strictly for legitimate learning and demonstration; we do not guarantee academic grades.',
    ],
    startingPrice: 'Student-Friendly Quote',
    iconName: 'GraduationCap',
    isEnabled: true,
    isFeatured: true,
    displayOrder: 7,
  },
  {
    title: 'Project Reports and Documentation',
    slug: 'project-reports-documentation',
    category: 'Student',
    shortDescription:
      'Structured technical project reports, SRS documents, ER/DFD diagrams, and formatting assistance.',
    fullDescription:
      'Well-organized technical documentation is essential for communicating your engineering work clearly. We help prepare clean project reports covering system architecture, module descriptions, database schemas, and testing notes based on your actual project.',
    deliverables: [
      'Formatted report structure (Abstract, SRS, Design, Implementation, Testing)',
      'Clean system architecture, DFD, or ER visual diagrams',
      'Consistent typography, table of contents, and figure captions',
      'Editable DOCX / PDF formatted output',
      'Note: Documentation is tailored to support your own project presentation and understanding.',
    ],
    startingPrice: 'Student-Friendly Quote',
    iconName: 'FileText',
    isEnabled: true,
    isFeatured: false,
    displayOrder: 8,
  },
  {
    title: 'PowerPoint Presentations (PPT)',
    slug: 'powerpoint-presentations-ppt',
    category: 'Student',
    shortDescription:
      'Crisp, modern technical and project defense slide decks designed for clarity and visual impact.',
    fullDescription:
      'Present your project or business concept confidently with uncluttered, structured slides. We turn dense technical specifications into readable visual diagrams, clear bullet hierarchies, and cohesive slide layouts.',
    deliverables: [
      'Custom slide deck matching your topic or academic template',
      'Visual architecture slides, flowcharts, and comparison tables',
      'Speaker notes summarizing key talking points per slide',
      'Editable PPTX and presentation-ready PDF export',
    ],
    startingPrice: 'Student-Friendly Quote',
    iconName: 'Presentation',
    isEnabled: true,
    isFeatured: false,
    displayOrder: 9,
  },
  {
    title: 'Resume and CV Design',
    slug: 'resume-cv-design',
    category: 'Student',
    shortDescription:
      'Clean, ATS-friendly, well-structured resumes and CVs tailored for clarity and readability.',
    fullDescription:
      'Present your verified skills, projects, and education cleanly without visual clutter. We format your existing experience and technical stack into an ATS-compatible, crisp layout ready for job applications. We do not fabricate credentials or guarantee employment outcomes.',
    deliverables: [
      'ATS-readable single or two-column structured layout',
      'Clear hierarchy for technical skills, projects, and education',
      'Consistent typography, spacing, and link formatting',
      'Editable source file and crisp PDF export',
    ],
    startingPrice: 'Student-Friendly Quote',
    iconName: 'FileUser',
    isEnabled: true,
    isFeatured: false,
    displayOrder: 10,
  },
];

export const DEFAULT_PORTFOLIO_PROJECTS: PortfolioItemDTO[] = [
  {
    title: 'FinEdge Corporate Portal',
    slug: 'finedge-corporate-portal',
    shortDescription:
      'Demo concept for a modern B2B advisory website featuring interactive service explorers, resource hubs, and lead capture.',
    fullDescription:
      'FinEdge Corporate Portal is an internal demonstration project built by Anuvex Technologies to showcase our enterprise web architecture. It pairs a high-contrast dark navy design system with structured service pages, fast server-rendered routing, and a validated consultation intake workflow.',
    category: 'Business Website',
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Zod', 'MongoDB'],
    imageUrl: '/images/portfolio/demo-corporate.svg',
    liveUrl: '',
    githubUrl: '',
    deliverables: [
      'Responsive multi-page marketing architecture',
      'Interactive consultation inquiry form with validation',
      'Technical SEO metadata and Open Graph configuration',
      'Accessible navigation and dark/light theme support',
    ],
    isPublished: true,
    isFeatured: true,
    isDemo: true,
    displayOrder: 1,
  },
  {
    title: 'Veloce Storefront Engine',
    slug: 'veloce-storefront-engine',
    shortDescription:
      'Demo e-commerce storefront showcasing instant category filtering, product quick-view, and a clean cart drawer.',
    fullDescription:
      'Veloce Storefront Engine is a demonstration e-commerce platform created to illustrate how Anuvex Technologies builds fast, responsive digital retail experiences. It features clean catalog filtering, variant selection, persistent cart state, and streamlined checkout architecture.',
    category: 'E-Commerce',
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    imageUrl: '/images/portfolio/demo-ecommerce.svg',
    liveUrl: '',
    githubUrl: '',
    deliverables: [
      'Faceted catalog filtering and responsive product grid',
      'Interactive shopping cart state and summary breakdown',
      'Optimized image rendering and mobile-first navigation',
      'Modular backend API architecture ready for payment integration',
    ],
    isPublished: true,
    isFeatured: true,
    isDemo: true,
    displayOrder: 2,
  },
  {
    title: 'PulseOps Task & Lead Workspace',
    slug: 'pulseops-task-lead-workspace',
    shortDescription:
      'Demo full-stack web application featuring authenticated dashboards, status pipelines, and CSV reporting.',
    fullDescription:
      'PulseOps is a full-stack web application showcase illustrating role-protected admin workflows, real-time MongoDB aggregation summaries, search/filtering controls, and structured audit logging.',
    category: 'Web Application',
    techStack: ['Next.js', 'TypeScript', 'MongoDB Atlas', 'Mongoose', 'Lucide Icons'],
    imageUrl: '/images/portfolio/demo-webapp.svg',
    liveUrl: '',
    githubUrl: '',
    deliverables: [
      'HTTP-only cookie authentication and protected API routes',
      'Status workflow management and internal notes system',
      'Searchable, filterable data tables with CSV export',
      'Activity audit trail and validation layer',
    ],
    isPublished: true,
    isFeatured: true,
    isDemo: true,
    displayOrder: 3,
  },
  {
    title: 'CampusFlow Mini-Project Showcase',
    slug: 'campusflow-mini-project-showcase',
    shortDescription:
      'Demo student learning project demonstrating clean CRUD workflows, ER documentation, and viva-ready code structure.',
    fullDescription:
      'CampusFlow is a demonstration academic mini-project model showing how Anuvex Technologies structures student learning builds—featuring clean modular code, clear database models, and companion architectural documentation for student walkthroughs.',
    category: 'Student Project',
    techStack: ['React', 'Next.js', 'Tailwind CSS', 'MongoDB', 'Zod'],
    imageUrl: '/images/portfolio/demo-student.svg',
    liveUrl: '',
    githubUrl: '',
    deliverables: [
      'Cleanly commented full-stack source structure',
      'System architecture and ER diagram documentation sample',
      'Local setup guide and sample seed script',
      'Presentation slide outline for technical walkthrough',
    ],
    isPublished: true,
    isFeatured: false,
    isDemo: true,
    displayOrder: 4,
  },
];

export const DEFAULT_FAQS: FaqItemDTO[] = [
  {
    question: 'What types of websites and software does Anuvex Technologies build?',
    answer:
      'We build custom business websites, e-commerce storefronts, full-stack web applications, custom UI/UX systems, and ongoing website maintenance solutions. We also offer structured learning assistance for college mini-projects, technical documentation, presentations, and resume formatting.',
    category: 'General',
    isPublished: true,
    displayOrder: 1,
  },
  {
    question: 'How does the project process and pricing work?',
    answer:
      'Once you submit an inquiry, we review your requirements, timeline, and scope, then schedule a quick discussion to clarify deliverables. Afterward, we provide a transparent written quote and milestone plan before development begins.',
    category: 'Pricing & Process',
    isPublished: true,
    displayOrder: 2,
  },
  {
    question: 'Will my website work well on mobile devices and search engines?',
    answer:
      'Yes. Every website we deliver is built mobile-first using responsive layouts, semantic HTML, optimized assets, clean metadata, Open Graph tags, and XML sitemaps so it performs smoothly on phones, tablets, and desktops.',
    category: 'Business Services',
    isPublished: true,
    displayOrder: 3,
  },
  {
    question: 'Can you help update or maintain an existing website?',
    answer:
      'Yes. Through our Digital Solutions and Website Maintenance service, we assist with layout fixes, performance tuning, dependency updates, new page additions, and deployment troubleshooting.',
    category: 'Business Services',
    isPublished: true,
    displayOrder: 4,
  },
  {
    question: 'How do Student Services work? Do you guarantee grades or job placement?',
    answer:
      'Our student services focus on legitimate learning support, clean original project builds for demonstration, structured technical documentation, presentation design, and ATS-friendly resume formatting. We never guarantee academic grades, institutional approvals, or employment outcomes.',
    category: 'Student Services',
    isPublished: true,
    displayOrder: 5,
  },
  {
    question: 'How quickly do you respond to new inquiries?',
    answer:
      'We typically review and respond to all project inquiries within 1 business day via email or your preferred contact method.',
    category: 'General',
    isPublished: true,
    displayOrder: 6,
  },
];

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettingsDTO = {
  companyName: 'Anuvex Technologies',
  tagline: 'Building Digital Experiences That Grow Your Business.',
  founderName: 'Anuj Singh',
  contactEmail: 'anujs58341@gmail.com',
  phoneNumber: '',
  whatsappNumber: '',
  location: 'India — Serving Businesses & Students Worldwide',
  businessHours: 'Mon – Sat, 10:00 AM – 7:00 PM IST',
  socialLinks: {
    github: '',
    linkedin: '',
    instagram: '',
    twitter: '',
  },
  hero: {
    badge: 'Full-Stack Web Engineering & Digital Solutions',
    heading: 'We Build Modern Digital Solutions for Your Business',
    subheading:
      'Anuvex Technologies partners with growing businesses and learners to craft fast websites, custom e-commerce storefronts, full-stack web applications, and structured technical documentation.',
    primaryCtaText: 'Get a Free Quote',
    secondaryCtaText: 'Explore Our Services',
  },
  about: {
    intro:
      'Anuvex Technologies is an independent software and web engineering studio founded by Anuj Singh. We focus on building reliable, visually refined, and maintainable digital products tailored to each client’s exact goals—without bloated templates or guesswork.',
    mission:
      'To empower businesses and emerging builders with clean, high-performing web solutions, transparent engineering practices, and practical digital systems built for long-term value.',
    vision:
      'To be a trusted technology partner known for craftsmanship, honest communication, accessible design, and dependable full-stack execution.',
    founderTitle: 'Founder & Full-Stack Developer',
    founderBio:
      'Anuj Singh founded Anuvex Technologies with a straightforward philosophy: combine clean software architecture with thoughtful user experience. Working across TypeScript, Next.js, Node.js, and MongoDB, Anuj oversees architecture, interface design, and quality assurance on every engagement.',
    approachTitle: 'Built on Clarity, Speed, and Maintainability',
    approachDescription:
      'Rather than forcing your business into rigid templates, we design modular codebases with clean validation, responsive layouts, and structured databases so your platform can evolve as your needs expand.',
    values: [
      {
        title: 'Engineering Integrity',
        description:
          'Clean TypeScript codebases, validated APIs, and honest technical recommendations with zero hidden shortcuts.',
      },
      {
        title: 'Design With Purpose',
        description:
          'Modern visual hierarchy, accessible contrast, and responsive precision focused on usability across every device.',
      },
      {
        title: 'Transparent Scope',
        description:
          'Clear deliverables, realistic timelines, and straightforward communication from initial discovery to launch.',
      },
      {
        title: 'Practical Security',
        description:
          'Server-side validation, hashed credentials, protected admin routes, and clean environment hygiene by default.',
      },
    ],
  },
  homepageSections: {
    servicesHeading: 'Services Built for Modern Growth',
    servicesSubheading:
      'End-to-end web engineering, storefront development, and structured digital solutions tailored to your goals.',
    portfolioHeading: 'Featured Work & Demo Showcases',
    portfolioSubheading:
      'Explore representative builds and concept architectures. Demo projects are clearly labelled until live client deployments are published.',
    processHeading: 'How We Bring Your Project to Life',
    processSubheading:
      'A structured, collaborative workflow designed to keep scope clear, quality high, and delivery predictable.',
    whyChooseHeading: 'Why Choose Anuvex Technologies',
    whyChooseSubheading:
      'Focused execution, clean modern tech stacks, and direct collaboration with the developer building your product.',
    studentHeading: 'Dedicated Student Project & Documentation Services',
    studentSubheading:
      'Ethical, learning-focused support for college mini-projects, technical reports, presentations, and structured resume formatting.',
    faqHeading: 'Frequently Asked Questions',
    ctaHeading: 'Ready to Start Your Project?',
    ctaSubheading:
      'Share your goals, timeline, and budget range—we will respond with clear next steps and a tailored quote.',
  },
  footer: {
    description:
      'Anuvex Technologies — Building Digital Experiences That Grow Your Business. Custom web development, e-commerce, web apps, and student technical services.',
    copyrightText: 'Anuvex Technologies. All rights reserved.',
    disclaimerText:
      'Note: Student project, documentation, and resume services are provided strictly for learning, presentation, and formatting support. We do not guarantee academic grades or employment outcomes.',
  },
  seo: {
    defaultTitle: 'Anuvex Technologies | Website Development & Digital Solutions',
    defaultDescription:
      'Anuvex Technologies builds modern business websites, e-commerce storefronts, custom web applications, and student project documentation.',
    homeTitle: 'Anuvex Technologies — Building Digital Experiences That Grow Your Business',
    homeDescription:
      'Custom website development, e-commerce solutions, modern web design, full-stack web apps, and student project documentation by Anuvex Technologies.',
    aboutTitle: 'About Us | Anuvex Technologies',
    aboutDescription:
      'Learn about Anuvex Technologies, founded by Anuj Singh—our mission, engineering values, and approach to modern web development.',
    servicesTitle: 'Services | Anuvex Technologies',
    servicesDescription:
      'Explore business website development, e-commerce platforms, custom web design, web applications, maintenance, and student project services.',
    portfolioTitle: 'Portfolio | Anuvex Technologies',
    portfolioDescription:
      'Browse featured web development projects, e-commerce architectures, full-stack applications, and demonstration builds by Anuvex Technologies.',
    studentTitle: 'Student Services | Anuvex Technologies',
    studentDescription:
      'Request college mini-project assistance, technical documentation, PowerPoint presentations, and ATS-friendly resume formatting.',
    contactTitle: 'Contact Us | Anuvex Technologies',
    contactDescription:
      'Get a free quote from Anuvex Technologies for website development, e-commerce, custom web apps, or student project support.',
  },
};
