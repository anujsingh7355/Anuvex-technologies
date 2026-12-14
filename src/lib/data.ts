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
import {
  ensureSeededRepo,
  getProjectBySlugRepo,
  getSettingsDoc,
  listFaqsRepo,
  listProjectsRepo,
  listServicesRepo,
} from './repo';

export async function ensureDefaultContentSeeded(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await ensureSeededRepo();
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
    const doc = await getSettingsDoc();
    if (!doc) {
      return {
        ...DEFAULT_WEBSITE_SETTINGS,
        whatsappNumber: envWa,
      };
    }

    const merged: WebsiteSettingsDTO = {
      ...DEFAULT_WEBSITE_SETTINGS,
      ...doc,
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
            ? doc.about.values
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
    return await listServicesRepo({
      enabledOnly: true,
      featuredOnly: options?.featuredOnly,
      category: options?.category,
    });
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
    return await listProjectsRepo({
      publishedOnly: true,
      featuredOnly: options?.featuredOnly,
      category: options?.category,
    });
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
    return await getProjectBySlugRepo(slug);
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
    return await listFaqsRepo(true);
  } catch (err) {
    console.error('Error loading FAQs (falling back to defaults):', err);
    return DEFAULT_FAQS.filter((f) => f.isPublished);
  }
}
