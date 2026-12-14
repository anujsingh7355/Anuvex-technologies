import { connectDB } from './db';
import { isDatabaseConfigured, getEnvWhatsAppNumber } from './env';
import {
  DEFAULT_FAQS,
  DEFAULT_PORTFOLIO_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_WEBSITE_SETTINGS,
  FaqItemDTO,
  PortfolioItemDTO,
  ServiceItemDTO,
  WebsiteSettingsDTO,
} from './defaults';
import { Service } from '@/models/Service';
import { PortfolioProject } from '@/models/PortfolioProject';
import { Faq } from '@/models/Faq';
import { WebsiteSettings } from '@/models/WebsiteSettings';

/**
 * Ensures initial public content collections are seeded once when the database is connected.
 * Uses idempotent count checks so existing admin edits are never overwritten.
 */
export async function ensureDefaultContentSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  await connectDB();

  const [serviceCount, projectCount, faqCount, settingsDoc] = await Promise.all([
    Service.countDocuments(),
    PortfolioProject.countDocuments(),
    Faq.countDocuments(),
    WebsiteSettings.findOne({ key: 'primary' }).select('_id').lean(),
  ]);

  const tasks: Promise<unknown>[] = [];

  if (serviceCount === 0) {
    tasks.push(Service.insertMany(DEFAULT_SERVICES));
  }
  if (projectCount === 0) {
    tasks.push(PortfolioProject.insertMany(DEFAULT_PORTFOLIO_PROJECTS));
  }
  if (faqCount === 0) {
    tasks.push(Faq.insertMany(DEFAULT_FAQS));
  }
  if (!settingsDoc) {
    tasks.push(WebsiteSettings.create({ key: 'primary', ...DEFAULT_WEBSITE_SETTINGS }));
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export async function getPublicSettings(): Promise<WebsiteSettingsDTO> {
  const envWa = getEnvWhatsAppNumber();

  if (!isDatabaseConfigured()) {
    return {
      ...DEFAULT_WEBSITE_SETTINGS,
      whatsappNumber: DEFAULT_WEBSITE_SETTINGS.whatsappNumber || envWa,
    };
  }

  try {
    await ensureDefaultContentSeeded();
    const doc = await WebsiteSettings.findOne({ key: 'primary' }).lean();
    if (!doc) {
      return {
        ...DEFAULT_WEBSITE_SETTINGS,
        whatsappNumber: envWa,
      };
    }

    const merged: WebsiteSettingsDTO = {
      ...DEFAULT_WEBSITE_SETTINGS,
      ...serialize<WebsiteSettingsDTO>(doc),
      socialLinks: {
        ...DEFAULT_WEBSITE_SETTINGS.socialLinks,
        ...(doc.socialLinks || {}),
      },
      hero: {
        ...DEFAULT_WEBSITE_SETTINGS.hero,
        ...(doc.hero || {}),
      },
      about: {
        ...DEFAULT_WEBSITE_SETTINGS.about,
        ...(doc.about || {}),
        values:
          doc.about?.values && doc.about.values.length > 0
            ? serialize(doc.about.values)
            : DEFAULT_WEBSITE_SETTINGS.about.values,
      },
      homepageSections: {
        ...DEFAULT_WEBSITE_SETTINGS.homepageSections,
        ...(doc.homepageSections || {}),
      },
      footer: {
        ...DEFAULT_WEBSITE_SETTINGS.footer,
        ...(doc.footer || {}),
      },
      seo: {
        ...DEFAULT_WEBSITE_SETTINGS.seo,
        ...(doc.seo || {}),
      },
    };

    if (!merged.whatsappNumber && envWa) {
      merged.whatsappNumber = envWa;
    }

    return merged;
  } catch (err) {
    console.error('Error loading WebsiteSettings (falling back to defaults):', err);
    return {
      ...DEFAULT_WEBSITE_SETTINGS,
      whatsappNumber: envWa,
    };
  }
}

export async function getPublicServices(options?: {
  featuredOnly?: boolean;
  category?: 'Business' | 'Student';
}): Promise<ServiceItemDTO[]> {
  const filterDefaults = () =>
    DEFAULT_SERVICES.filter((s) => {
      if (!s.isEnabled) return false;
      if (options?.featuredOnly && !s.isFeatured) return false;
      if (options?.category && s.category !== options.category) return false;
      return true;
    }).sort((a, b) => a.displayOrder - b.displayOrder);

  if (!isDatabaseConfigured()) {
    return filterDefaults();
  }

  try {
    await ensureDefaultContentSeeded();
    const query: Record<string, unknown> = { isEnabled: true };
    if (options?.featuredOnly) query.isFeatured = true;
    if (options?.category) query.category = options.category;

    const docs = await Service.find(query).sort({ displayOrder: 1, createdAt: 1 }).lean();
    return serialize<ServiceItemDTO[]>(docs);
  } catch (err) {
    console.error('Error loading services (falling back to defaults):', err);
    return filterDefaults();
  }
}

export async function getPublicPortfolioProjects(options?: {
  featuredOnly?: boolean;
  category?: string;
}): Promise<PortfolioItemDTO[]> {
  const filterDefaults = () =>
    DEFAULT_PORTFOLIO_PROJECTS.filter((p) => {
      if (!p.isPublished) return false;
      if (options?.featuredOnly && !p.isFeatured) return false;
      if (options?.category && options.category !== 'All' && p.category !== options.category) {
        return false;
      }
      return true;
    }).sort((a, b) => a.displayOrder - b.displayOrder);

  if (!isDatabaseConfigured()) {
    return filterDefaults();
  }

  try {
    await ensureDefaultContentSeeded();
    const query: Record<string, unknown> = { isPublished: true };
    if (options?.featuredOnly) query.isFeatured = true;
    if (options?.category && options.category !== 'All') query.category = options.category;

    const docs = await PortfolioProject.find(query)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return serialize<PortfolioItemDTO[]>(docs);
  } catch (err) {
    console.error('Error loading portfolio projects (falling back to defaults):', err);
    return filterDefaults();
  }
}

export async function getPublicProjectBySlug(slug: string): Promise<PortfolioItemDTO | null> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_PORTFOLIO_PROJECTS.find((p) => p.slug === slug && p.isPublished) || null;
  }

  try {
    await ensureDefaultContentSeeded();
    const doc = await PortfolioProject.findOne({ slug, isPublished: true }).lean();
    return doc ? serialize<PortfolioItemDTO>(doc) : null;
  } catch (err) {
    console.error('Error loading project by slug:', err);
    return DEFAULT_PORTFOLIO_PROJECTS.find((p) => p.slug === slug && p.isPublished) || null;
  }
}

export async function getPublicFaqs(): Promise<FaqItemDTO[]> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_FAQS.filter((f) => f.isPublished);
  }

  try {
    await ensureDefaultContentSeeded();
    const docs = await Faq.find({ isPublished: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
    return serialize<FaqItemDTO[]>(docs);
  } catch (err) {
    console.error('Error loading FAQs (falling back to defaults):', err);
    return DEFAULT_FAQS.filter((f) => f.isPublished);
  }
}
