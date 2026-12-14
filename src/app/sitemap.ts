import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/env';
import { getPublicPortfolioProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticRoutes = [
    '',
    '/about',
    '/services',
    '/portfolio',
    '/student-services',
    '/contact',
    '/faq',
    '/privacy-policy',
    '/terms',
    '/refund-policy',
  ];

  const projects = await getPublicPortfolioProjects();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : 0.8,
  }));

  const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${baseUrl}/portfolio/${project.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...staticEntries, ...projectEntries];
}
