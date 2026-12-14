import crypto from 'crypto';
import mongoose from 'mongoose';
import { connectDB, DatabaseNotConfiguredError } from './db';
import { ensurePgSchema, getPgPool, isValidRecordId } from './pg';
import { getDatabaseBackend } from './env';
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
import { Inquiry, INQUIRY_STATUSES, InquiryStatus } from '@/models/Inquiry';
import { AdminUser } from '@/models/AdminUser';
import { AdminActivityLog } from '@/models/AdminActivityLog';
import { MediaAsset } from '@/models/MediaAsset';

export interface AdminUserRecord {
  _id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin';
  passwordHash: string;
  failedLoginAttempts: number;
  lockUntil: Date | null;
  passwordResetTokenHash: string | null;
  passwordResetExpires: Date | null;
  lastLoginAt: Date | null;
}

export interface InquiryRecordDTO {
  _id: string;
  inquiryId: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  budgetRange: string;
  description: string;
  deadline?: string;
  source: 'contact' | 'service' | 'student-service';
  status: InquiryStatus;
  internalNotes: Array<{ _id?: string; text: string; author: string; createdAt: Date | string }>;
  submissionFingerprint: string;
  ipHash?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ActivityLogDTO {
  _id: string;
  action: string;
  actorEmail: string;
  targetType: 'Auth' | 'Inquiry' | 'Portfolio' | 'Service' | 'Faq' | 'Settings' | 'Media';
  targetId?: string;
  details: string;
  ipAddress?: string;
  createdAt: Date | string;
}

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

function requireBackend(): 'mongodb' | 'postgres' {
  const backend = getDatabaseBackend();
  if (!backend) {
    throw new DatabaseNotConfiguredError();
  }
  return backend;
}

function assertValidId(backend: 'mongodb' | 'postgres', id: string): void {
  if (backend === 'mongodb' && !mongoose.Types.ObjectId.isValid(id)) {
    throw new Error('INVALID_ID');
  }
  if (backend === 'postgres' && !isValidRecordId(id)) {
    throw new Error('INVALID_ID');
  }
}

/* ============================================================================
 * SEEDING & CONTENT
 * ========================================================================== */

export async function ensureSeededRepo(): Promise<void> {
  const backend = getDatabaseBackend();
  if (!backend) return;

  if (backend === 'mongodb') {
    await connectDB();
    const [serviceCount, projectCount, faqCount, settingsDoc] = await Promise.all([
      Service.countDocuments(),
      PortfolioProject.countDocuments(),
      Faq.countDocuments(),
      WebsiteSettings.findOne({ key: 'primary' }).select('_id').lean(),
    ]);

    const tasks: Promise<unknown>[] = [];
    if (serviceCount === 0) tasks.push(Service.insertMany(DEFAULT_SERVICES));
    if (projectCount === 0) tasks.push(PortfolioProject.insertMany(DEFAULT_PORTFOLIO_PROJECTS));
    if (faqCount === 0) tasks.push(Faq.insertMany(DEFAULT_FAQS));
    if (!settingsDoc) tasks.push(WebsiteSettings.create({ key: 'primary', ...DEFAULT_WEBSITE_SETTINGS }));
    if (tasks.length > 0) await Promise.all(tasks);
    return;
  }

  await ensurePgSchema();
  const pool = getPgPool();

  const [sCount, pCount, fCount, stCount] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS c FROM services'),
    pool.query('SELECT COUNT(*)::int AS c FROM portfolio_projects'),
    pool.query('SELECT COUNT(*)::int AS c FROM faqs'),
    pool.query("SELECT COUNT(*)::int AS c FROM website_settings WHERE key = 'primary'"),
  ]);

  if (sCount.rows[0].c === 0) {
    for (const s of DEFAULT_SERVICES) {
      await pool.query(
        `INSERT INTO services (id, title, slug, category, short_description, full_description, deliverables, starting_price, icon_name, is_enabled, is_featured, display_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (slug) DO NOTHING`,
        [
          crypto.randomUUID(),
          s.title,
          s.slug,
          s.category,
          s.shortDescription,
          s.fullDescription,
          JSON.stringify(s.deliverables),
          s.startingPrice || '',
          s.iconName,
          s.isEnabled,
          s.isFeatured,
          s.displayOrder,
        ]
      );
    }
  }

  if (pCount.rows[0].c === 0) {
    for (const p of DEFAULT_PORTFOLIO_PROJECTS) {
      await pool.query(
        `INSERT INTO portfolio_projects (id, title, slug, short_description, full_description, category, tech_stack, image_url, live_url, github_url, deliverables, is_published, is_featured, is_demo, display_order)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) ON CONFLICT (slug) DO NOTHING`,
        [
          crypto.randomUUID(),
          p.title,
          p.slug,
          p.shortDescription,
          p.fullDescription,
          p.category,
          JSON.stringify(p.techStack),
          p.imageUrl,
          p.liveUrl || '',
          p.githubUrl || '',
          JSON.stringify(p.deliverables || []),
          p.isPublished,
          p.isFeatured,
          p.isDemo,
          p.displayOrder,
        ]
      );
    }
  }

  if (fCount.rows[0].c === 0) {
    for (const f of DEFAULT_FAQS) {
      await pool.query(
        `INSERT INTO faqs (id, question, answer, category, is_published, display_order)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [crypto.randomUUID(), f.question, f.answer, f.category, f.isPublished, f.displayOrder]
      );
    }
  }

  if (stCount.rows[0].c === 0) {
    await pool.query(
      `INSERT INTO website_settings (key, data) VALUES ('primary', $1) ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(DEFAULT_WEBSITE_SETTINGS)]
    );
  }
}

/* ============================================================================
 * SETTINGS
 * ========================================================================== */

export async function getSettingsDoc(): Promise<WebsiteSettingsDTO | null> {
  const backend = getDatabaseBackend();
  if (!backend) return null;
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const doc = await WebsiteSettings.findOne({ key: 'primary' }).lean();
    return doc ? serialize<WebsiteSettingsDTO>(doc) : null;
  }

  const pool = getPgPool();
  const res = await pool.query("SELECT data FROM website_settings WHERE key = 'primary' LIMIT 1");
  return res.rows[0]?.data ? (res.rows[0].data as WebsiteSettingsDTO) : null;
}

export async function updateSettingsDoc(
  currentMerged: WebsiteSettingsDTO,
  patch: Record<string, unknown>
): Promise<WebsiteSettingsDTO> {
  const backend = requireBackend();
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const updated = await WebsiteSettings.findOneAndUpdate(
      { key: 'primary' },
      { $set: patch },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    return serialize<WebsiteSettingsDTO>(updated);
  }

  const nextData = { ...currentMerged, ...patch };
  const pool = getPgPool();
  await pool.query(
    `INSERT INTO website_settings (key, data, updated_at)
     VALUES ('primary', $1, NOW())
     ON CONFLICT (key) DO UPDATE SET data = $1, updated_at = NOW()`,
    [JSON.stringify(nextData)]
  );
  return nextData;
}

/* ============================================================================
 * SERVICES
 * ========================================================================== */

function mapPgService(row: Record<string, unknown>): ServiceItemDTO {
  return {
    _id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    category: row.category as 'Business' | 'Student',
    shortDescription: String(row.short_description),
    fullDescription: String(row.full_description),
    deliverables: (row.deliverables as string[]) || [],
    startingPrice: row.starting_price ? String(row.starting_price) : '',
    iconName: String(row.icon_name || 'Code2'),
    isEnabled: Boolean(row.is_enabled),
    isFeatured: Boolean(row.is_featured),
    displayOrder: Number(row.display_order || 0),
  };
}

export async function listServicesRepo(options?: {
  enabledOnly?: boolean;
  featuredOnly?: boolean;
  category?: 'Business' | 'Student';
}): Promise<ServiceItemDTO[]> {
  const backend = requireBackend();
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const query: Record<string, unknown> = {};
    if (options?.enabledOnly) query.isEnabled = true;
    if (options?.featuredOnly) query.isFeatured = true;
    if (options?.category) query.category = options.category;
    const docs = await Service.find(query).sort({ displayOrder: 1, createdAt: 1 }).lean();
    return serialize<ServiceItemDTO[]>(docs);
  }

  const pool = getPgPool();
  const conds: string[] = [];
  const vals: unknown[] = [];
  if (options?.enabledOnly) conds.push('is_enabled = TRUE');
  if (options?.featuredOnly) conds.push('is_featured = TRUE');
  if (options?.category) {
    vals.push(options.category);
    conds.push(`category = $${vals.length}`);
  }
  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const res = await pool.query(
    `SELECT * FROM services ${where} ORDER BY display_order ASC, created_at ASC`,
    vals
  );
  return res.rows.map(mapPgService);
}

export async function createServiceRepo(input: Omit<ServiceItemDTO, '_id'>): Promise<ServiceItemDTO> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    const existing = await Service.findOne({ slug: input.slug }).lean();
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await Service.create(input);
    return serialize<ServiceItemDTO>(created);
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const conflict = await pool.query('SELECT id FROM services WHERE slug = $1 LIMIT 1', [input.slug]);
  if (conflict.rows.length > 0) throw new Error('SLUG_CONFLICT');

  const id = crypto.randomUUID();
  const res = await pool.query(
    `INSERT INTO services (id, title, slug, category, short_description, full_description, deliverables, starting_price, icon_name, is_enabled, is_featured, display_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [
      id,
      input.title,
      input.slug,
      input.category,
      input.shortDescription,
      input.fullDescription,
      JSON.stringify(input.deliverables),
      input.startingPrice || '',
      input.iconName,
      input.isEnabled,
      input.isFeatured,
      input.displayOrder,
    ]
  );
  return mapPgService(res.rows[0]);
}

export async function updateServiceRepo(
  id: string,
  patch: Partial<ServiceItemDTO>
): Promise<ServiceItemDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    if (patch.slug) {
      const conflict = await Service.findOne({ slug: patch.slug, _id: { $ne: id } }).lean();
      if (conflict) throw new Error('SLUG_CONFLICT');
    }
    const updated = await Service.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
    return updated ? serialize<ServiceItemDTO>(updated) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  if (patch.slug) {
    const conflict = await pool.query(
      'SELECT id FROM services WHERE slug = $1 AND id <> $2 LIMIT 1',
      [patch.slug, id]
    );
    if (conflict.rows.length > 0) throw new Error('SLUG_CONFLICT');
  }

  const colMap: Record<string, string> = {
    title: 'title',
    slug: 'slug',
    category: 'category',
    shortDescription: 'short_description',
    fullDescription: 'full_description',
    deliverables: 'deliverables',
    startingPrice: 'starting_price',
    iconName: 'icon_name',
    isEnabled: 'is_enabled',
    isFeatured: 'is_featured',
    displayOrder: 'display_order',
  };

  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [key, col] of Object.entries(colMap)) {
    if (key in patch) {
      const val = (patch as Record<string, unknown>)[key];
      vals.push(key === 'deliverables' ? JSON.stringify(val) : val);
      sets.push(`${col} = $${vals.length}`);
    }
  }
  if (sets.length === 0) {
    const res = await pool.query('SELECT * FROM services WHERE id = $1', [id]);
    return res.rows[0] ? mapPgService(res.rows[0]) : null;
  }
  vals.push(id);
  const res = await pool.query(
    `UPDATE services SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  return res.rows[0] ? mapPgService(res.rows[0]) : null;
}

export async function deleteServiceRepo(id: string): Promise<ServiceItemDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const deleted = await Service.findByIdAndDelete(id).lean();
    return deleted ? serialize<ServiceItemDTO>(deleted) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const res = await pool.query('DELETE FROM services WHERE id = $1 RETURNING *', [id]);
  return res.rows[0] ? mapPgService(res.rows[0]) : null;
}

/* ============================================================================
 * PORTFOLIO
 * ========================================================================== */

function mapPgProject(row: Record<string, unknown>): PortfolioItemDTO {
  return {
    _id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    shortDescription: String(row.short_description),
    fullDescription: String(row.full_description),
    category: row.category as PortfolioItemDTO['category'],
    techStack: (row.tech_stack as string[]) || [],
    imageUrl: String(row.image_url),
    liveUrl: row.live_url ? String(row.live_url) : '',
    githubUrl: row.github_url ? String(row.github_url) : '',
    deliverables: (row.deliverables as string[]) || [],
    isPublished: Boolean(row.is_published),
    isFeatured: Boolean(row.is_featured),
    isDemo: Boolean(row.is_demo),
    displayOrder: Number(row.display_order || 0),
  };
}

export async function listProjectsRepo(options?: {
  publishedOnly?: boolean;
  featuredOnly?: boolean;
  category?: string;
}): Promise<PortfolioItemDTO[]> {
  const backend = requireBackend();
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const query: Record<string, unknown> = {};
    if (options?.publishedOnly) query.isPublished = true;
    if (options?.featuredOnly) query.isFeatured = true;
    if (options?.category && options.category !== 'All') query.category = options.category;
    const docs = await PortfolioProject.find(query)
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return serialize<PortfolioItemDTO[]>(docs);
  }

  const pool = getPgPool();
  const conds: string[] = [];
  const vals: unknown[] = [];
  if (options?.publishedOnly) conds.push('is_published = TRUE');
  if (options?.featuredOnly) conds.push('is_featured = TRUE');
  if (options?.category && options.category !== 'All') {
    vals.push(options.category);
    conds.push(`category = $${vals.length}`);
  }
  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const res = await pool.query(
    `SELECT * FROM portfolio_projects ${where} ORDER BY display_order ASC, created_at DESC`,
    vals
  );
  return res.rows.map(mapPgProject);
}

export async function getProjectBySlugRepo(slug: string): Promise<PortfolioItemDTO | null> {
  const backend = requireBackend();
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const doc = await PortfolioProject.findOne({ slug, isPublished: true }).lean();
    return doc ? serialize<PortfolioItemDTO>(doc) : null;
  }

  const pool = getPgPool();
  const res = await pool.query(
    'SELECT * FROM portfolio_projects WHERE slug = $1 AND is_published = TRUE LIMIT 1',
    [slug]
  );
  return res.rows[0] ? mapPgProject(res.rows[0]) : null;
}

export async function createProjectRepo(
  input: Omit<PortfolioItemDTO, '_id'>
): Promise<PortfolioItemDTO> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    const existing = await PortfolioProject.findOne({ slug: input.slug }).lean();
    if (existing) throw new Error('SLUG_CONFLICT');
    const created = await PortfolioProject.create(input);
    return serialize<PortfolioItemDTO>(created);
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const conflict = await pool.query('SELECT id FROM portfolio_projects WHERE slug = $1 LIMIT 1', [
    input.slug,
  ]);
  if (conflict.rows.length > 0) throw new Error('SLUG_CONFLICT');

  const id = crypto.randomUUID();
  const res = await pool.query(
    `INSERT INTO portfolio_projects (id, title, slug, short_description, full_description, category, tech_stack, image_url, live_url, github_url, deliverables, is_published, is_featured, is_demo, display_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
    [
      id,
      input.title,
      input.slug,
      input.shortDescription,
      input.fullDescription,
      input.category,
      JSON.stringify(input.techStack),
      input.imageUrl,
      input.liveUrl || '',
      input.githubUrl || '',
      JSON.stringify(input.deliverables || []),
      input.isPublished,
      input.isFeatured,
      input.isDemo,
      input.displayOrder,
    ]
  );
  return mapPgProject(res.rows[0]);
}

export async function updateProjectRepo(
  id: string,
  patch: Partial<PortfolioItemDTO>
): Promise<PortfolioItemDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    if (patch.slug) {
      const conflict = await PortfolioProject.findOne({
        slug: patch.slug,
        _id: { $ne: id },
      }).lean();
      if (conflict) throw new Error('SLUG_CONFLICT');
    }
    const updated = await PortfolioProject.findByIdAndUpdate(id, patch, {
      new: true,
      runValidators: true,
    });
    return updated ? serialize<PortfolioItemDTO>(updated) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  if (patch.slug) {
    const conflict = await pool.query(
      'SELECT id FROM portfolio_projects WHERE slug = $1 AND id <> $2 LIMIT 1',
      [patch.slug, id]
    );
    if (conflict.rows.length > 0) throw new Error('SLUG_CONFLICT');
  }

  const colMap: Record<string, string> = {
    title: 'title',
    slug: 'slug',
    shortDescription: 'short_description',
    fullDescription: 'full_description',
    category: 'category',
    techStack: 'tech_stack',
    imageUrl: 'image_url',
    liveUrl: 'live_url',
    githubUrl: 'github_url',
    deliverables: 'deliverables',
    isPublished: 'is_published',
    isFeatured: 'is_featured',
    isDemo: 'is_demo',
    displayOrder: 'display_order',
  };

  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [key, col] of Object.entries(colMap)) {
    if (key in patch) {
      const val = (patch as Record<string, unknown>)[key];
      vals.push(key === 'techStack' || key === 'deliverables' ? JSON.stringify(val) : val);
      sets.push(`${col} = $${vals.length}`);
    }
  }
  if (sets.length === 0) {
    const res = await pool.query('SELECT * FROM portfolio_projects WHERE id = $1', [id]);
    return res.rows[0] ? mapPgProject(res.rows[0]) : null;
  }
  vals.push(id);
  const res = await pool.query(
    `UPDATE portfolio_projects SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  return res.rows[0] ? mapPgProject(res.rows[0]) : null;
}

export async function deleteProjectRepo(id: string): Promise<PortfolioItemDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const deleted = await PortfolioProject.findByIdAndDelete(id).lean();
    return deleted ? serialize<PortfolioItemDTO>(deleted) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const res = await pool.query('DELETE FROM portfolio_projects WHERE id = $1 RETURNING *', [id]);
  return res.rows[0] ? mapPgProject(res.rows[0]) : null;
}

/* ============================================================================
 * FAQS
 * ========================================================================== */

function mapPgFaq(row: Record<string, unknown>): FaqItemDTO {
  return {
    _id: String(row.id),
    question: String(row.question),
    answer: String(row.answer),
    category: row.category as FaqItemDTO['category'],
    isPublished: Boolean(row.is_published),
    displayOrder: Number(row.display_order || 0),
  };
}

export async function listFaqsRepo(publishedOnly = false): Promise<FaqItemDTO[]> {
  const backend = requireBackend();
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const query = publishedOnly ? { isPublished: true } : {};
    const docs = await Faq.find(query).sort({ displayOrder: 1, createdAt: 1 }).lean();
    return serialize<FaqItemDTO[]>(docs);
  }

  const pool = getPgPool();
  const where = publishedOnly ? 'WHERE is_published = TRUE' : '';
  const res = await pool.query(
    `SELECT * FROM faqs ${where} ORDER BY display_order ASC, created_at ASC`
  );
  return res.rows.map(mapPgFaq);
}

export async function createFaqRepo(input: Omit<FaqItemDTO, '_id'>): Promise<FaqItemDTO> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    const created = await Faq.create(input);
    return serialize<FaqItemDTO>(created);
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const id = crypto.randomUUID();
  const res = await pool.query(
    `INSERT INTO faqs (id, question, answer, category, is_published, display_order)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [id, input.question, input.answer, input.category, input.isPublished, input.displayOrder]
  );
  return mapPgFaq(res.rows[0]);
}

export async function updateFaqRepo(
  id: string,
  patch: Partial<FaqItemDTO>
): Promise<FaqItemDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const updated = await Faq.findByIdAndUpdate(id, patch, { new: true, runValidators: true });
    return updated ? serialize<FaqItemDTO>(updated) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const colMap: Record<string, string> = {
    question: 'question',
    answer: 'answer',
    category: 'category',
    isPublished: 'is_published',
    displayOrder: 'display_order',
  };
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [key, col] of Object.entries(colMap)) {
    if (key in patch) {
      vals.push((patch as Record<string, unknown>)[key]);
      sets.push(`${col} = $${vals.length}`);
    }
  }
  if (sets.length === 0) {
    const res = await pool.query('SELECT * FROM faqs WHERE id = $1', [id]);
    return res.rows[0] ? mapPgFaq(res.rows[0]) : null;
  }
  vals.push(id);
  const res = await pool.query(
    `UPDATE faqs SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${vals.length} RETURNING *`,
    vals
  );
  return res.rows[0] ? mapPgFaq(res.rows[0]) : null;
}

export async function deleteFaqRepo(id: string): Promise<FaqItemDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const deleted = await Faq.findByIdAndDelete(id).lean();
    return deleted ? serialize<FaqItemDTO>(deleted) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const res = await pool.query('DELETE FROM faqs WHERE id = $1 RETURNING *', [id]);
  return res.rows[0] ? mapPgFaq(res.rows[0]) : null;
}

/* ============================================================================
 * INQUIRIES
 * ========================================================================== */

function mapPgInquiry(row: Record<string, unknown>): InquiryRecordDTO {
  return {
    _id: String(row.id),
    inquiryId: String(row.inquiry_id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : undefined,
    service: String(row.service),
    budgetRange: String(row.budget_range),
    description: String(row.description),
    deadline: row.deadline ? String(row.deadline) : undefined,
    source: row.source as InquiryRecordDTO['source'],
    status: row.status as InquiryStatus,
    internalNotes: (row.internal_notes as InquiryRecordDTO['internalNotes']) || [],
    submissionFingerprint: String(row.submission_fingerprint),
    ipHash: row.ip_hash ? String(row.ip_hash) : undefined,
    createdAt: row.created_at as Date,
    updatedAt: row.updated_at as Date,
  };
}

export async function findRecentDuplicateInquiryRepo(
  fingerprint: string,
  since: Date
): Promise<{ inquiryId: string } | null> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    await connectDB();
    const doc = await Inquiry.findOne({
      submissionFingerprint: fingerprint,
      createdAt: { $gte: since },
    })
      .select('inquiryId')
      .lean();
    return doc ? { inquiryId: doc.inquiryId } : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const res = await pool.query(
    'SELECT inquiry_id FROM inquiries WHERE submission_fingerprint = $1 AND created_at >= $2 LIMIT 1',
    [fingerprint, since.toISOString()]
  );
  return res.rows[0] ? { inquiryId: String(res.rows[0].inquiry_id) } : null;
}

export async function createInquiryRepo(input: {
  inquiryId: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  budgetRange: string;
  description: string;
  deadline?: string;
  source: 'contact' | 'service' | 'student-service';
  submissionFingerprint: string;
  ipHash?: string;
}): Promise<InquiryRecordDTO> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    await connectDB();
    const created = await Inquiry.create({
      ...input,
      status: 'New',
    });
    return serialize<InquiryRecordDTO>(created);
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const id = crypto.randomUUID();
  const res = await pool.query(
    `INSERT INTO inquiries (id, inquiry_id, name, email, phone, service, budget_range, description, deadline, source, status, submission_fingerprint, ip_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'New',$11,$12) RETURNING *`,
    [
      id,
      input.inquiryId,
      input.name,
      input.email,
      input.phone || null,
      input.service,
      input.budgetRange,
      input.description,
      input.deadline || null,
      input.source,
      input.submissionFingerprint,
      input.ipHash || null,
    ]
  );
  return mapPgInquiry(res.rows[0]);
}

export async function listInquiriesRepo(params: {
  search?: string;
  status?: string;
  service?: string;
  page?: number;
  limit?: number;
}): Promise<{
  inquiries: InquiryRecordDTO[];
  total: number;
  services: string[];
}> {
  const backend = requireBackend();
  const page = Math.max(1, params.page || 1);
  const limit = Math.min(100, Math.max(1, params.limit || 25));

  if (backend === 'mongodb') {
    const query: Record<string, unknown> = {};
    if (
      params.status &&
      params.status !== 'All' &&
      (INQUIRY_STATUSES as readonly string[]).includes(params.status)
    ) {
      query.status = params.status;
    }
    if (params.service && params.service !== 'All') {
      query.service = params.service;
    }
    if (params.search) {
      const escaped = params.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ name: regex }, { email: regex }, { inquiryId: regex }];
    }

    const [inquiries, total, distinctServices] = await Promise.all([
      Inquiry.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Inquiry.countDocuments(query),
      Inquiry.distinct('service'),
    ]);

    return {
      inquiries: serialize<InquiryRecordDTO[]>(inquiries),
      total,
      services: distinctServices.filter(Boolean).sort(),
    };
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const conds: string[] = [];
  const vals: unknown[] = [];

  if (
    params.status &&
    params.status !== 'All' &&
    (INQUIRY_STATUSES as readonly string[]).includes(params.status)
  ) {
    vals.push(params.status);
    conds.push(`status = $${vals.length}`);
  }
  if (params.service && params.service !== 'All') {
    vals.push(params.service);
    conds.push(`service = $${vals.length}`);
  }
  if (params.search) {
    vals.push(`%${params.search}%`);
    const p = `$${vals.length}`;
    conds.push(`(name ILIKE ${p} OR email ILIKE ${p} OR inquiry_id ILIKE ${p})`);
  }

  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [rowsRes, countRes, svcRes] = await Promise.all([
    pool.query(
      `SELECT * FROM inquiries ${where} ORDER BY created_at DESC LIMIT $${vals.length + 1} OFFSET $${
        vals.length + 2
      }`,
      [...vals, limit, offset]
    ),
    pool.query(`SELECT COUNT(*)::int AS c FROM inquiries ${where}`, vals),
    pool.query('SELECT DISTINCT service FROM inquiries ORDER BY service ASC'),
  ]);

  return {
    inquiries: rowsRes.rows.map(mapPgInquiry),
    total: Number(countRes.rows[0]?.c || 0),
    services: svcRes.rows.map((r) => String(r.service)).filter(Boolean),
  };
}

export async function getInquiryByIdRepo(id: string): Promise<InquiryRecordDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const doc = await Inquiry.findById(id).lean();
    return doc ? serialize<InquiryRecordDTO>(doc) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const res = await pool.query('SELECT * FROM inquiries WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0] ? mapPgInquiry(res.rows[0]) : null;
}

export async function updateInquiryRepo(
  id: string,
  update: { status?: InquiryStatus; note?: { text: string; author: string } }
): Promise<{ inquiry: InquiryRecordDTO; changes: string[] } | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const doc = await Inquiry.findById(id);
    if (!doc) return null;
    const changes: string[] = [];
    if (update.status && update.status !== doc.status) {
      changes.push(`status ${doc.status} -> ${update.status}`);
      doc.status = update.status;
    }
    if (update.note) {
      doc.internalNotes.push({
        text: update.note.text,
        author: update.note.author,
        createdAt: new Date(),
      });
      changes.push('added internal note');
    }
    await doc.save();
    return { inquiry: serialize<InquiryRecordDTO>(doc), changes };
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const existing = await getInquiryByIdRepo(id);
  if (!existing) return null;

  const changes: string[] = [];
  let nextStatus = existing.status;
  const nextNotes = [...(existing.internalNotes || [])];

  if (update.status && update.status !== existing.status) {
    changes.push(`status ${existing.status} -> ${update.status}`);
    nextStatus = update.status;
  }
  if (update.note) {
    nextNotes.push({
      _id: crypto.randomUUID(),
      text: update.note.text,
      author: update.note.author,
      createdAt: new Date().toISOString(),
    });
    changes.push('added internal note');
  }

  const res = await pool.query(
    `UPDATE inquiries SET status = $1, internal_notes = $2, updated_at = NOW() WHERE id = $3 RETURNING *`,
    [nextStatus, JSON.stringify(nextNotes), id]
  );
  return { inquiry: mapPgInquiry(res.rows[0]), changes };
}

export async function deleteInquiryRepo(id: string): Promise<InquiryRecordDTO | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const deleted = await Inquiry.findByIdAndDelete(id).lean();
    return deleted ? serialize<InquiryRecordDTO>(deleted) : null;
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const res = await pool.query('DELETE FROM inquiries WHERE id = $1 RETURNING *', [id]);
  return res.rows[0] ? mapPgInquiry(res.rows[0]) : null;
}

export async function exportInquiriesRepo(params: {
  ids?: string[];
  status?: string;
  service?: string;
}): Promise<InquiryRecordDTO[]> {
  const backend = requireBackend();

  if (backend === 'mongodb') {
    const query: Record<string, unknown> = {};
    if (params.ids && params.ids.length > 0) {
      const validIds = params.ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
      if (validIds.length > 0) query._id = { $in: validIds };
    } else {
      if (
        params.status &&
        params.status !== 'All' &&
        (INQUIRY_STATUSES as readonly string[]).includes(params.status)
      ) {
        query.status = params.status;
      }
      if (params.service && params.service !== 'All') {
        query.service = params.service;
      }
    }
    const docs = await Inquiry.find(query).sort({ createdAt: -1 }).lean();
    return serialize<InquiryRecordDTO[]>(docs);
  }

  await ensurePgSchema();
  const pool = getPgPool();
  if (params.ids && params.ids.length > 0) {
    const validIds = params.ids.filter((id) => isValidRecordId(id));
    if (validIds.length > 0) {
      const res = await pool.query(
        'SELECT * FROM inquiries WHERE id = ANY($1::text[]) ORDER BY created_at DESC',
        [validIds]
      );
      return res.rows.map(mapPgInquiry);
    }
  }

  const conds: string[] = [];
  const vals: unknown[] = [];
  if (
    params.status &&
    params.status !== 'All' &&
    (INQUIRY_STATUSES as readonly string[]).includes(params.status)
  ) {
    vals.push(params.status);
    conds.push(`status = $${vals.length}`);
  }
  if (params.service && params.service !== 'All') {
    vals.push(params.service);
    conds.push(`service = $${vals.length}`);
  }
  const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
  const res = await pool.query(`SELECT * FROM inquiries ${where} ORDER BY created_at DESC`, vals);
  return res.rows.map(mapPgInquiry);
}

/* ============================================================================
 * OVERVIEW
 * ========================================================================== */

export async function getAdminOverviewRepo() {
  const backend = requireBackend();
  await ensureSeededRepo();

  if (backend === 'mongodb') {
    const [
      totalInquiries,
      newInquiries,
      inProgressInquiries,
      convertedLeads,
      closedInquiries,
      totalProjects,
      publishedProjects,
      totalServices,
      enabledServices,
      recentInquiries,
      serviceSummary,
      recentLogs,
    ] = await Promise.all([
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'New' }),
      Inquiry.countDocuments({ status: { $in: ['Contacted', 'In Discussion', 'Quoted'] } }),
      Inquiry.countDocuments({ status: 'Converted' }),
      Inquiry.countDocuments({ status: 'Closed' }),
      PortfolioProject.countDocuments(),
      PortfolioProject.countDocuments({ isPublished: true }),
      Service.countDocuments(),
      Service.countDocuments({ isEnabled: true }),
      Inquiry.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('inquiryId name email service budgetRange status createdAt')
        .lean(),
      Inquiry.aggregate([
        { $group: { _id: '$service', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      AdminActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    return {
      stats: {
        totalInquiries,
        newInquiries,
        inProgressInquiries,
        convertedLeads,
        closedInquiries,
        totalProjects,
        publishedProjects,
        totalServices,
        enabledServices,
      },
      recentInquiries: serialize(recentInquiries),
      serviceSummary: serviceSummary.map((item) => ({
        service: item._id || 'Unspecified',
        count: item.count,
      })),
      recentLogs: serialize(recentLogs),
    };
  }

  await ensurePgSchema();
  const pool = getPgPool();
  const [
    inqCounts,
    projCounts,
    svcCounts,
    recentInqRes,
    summaryRes,
    logsRes,
  ] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'New')::int AS new_count,
        COUNT(*) FILTER (WHERE status IN ('Contacted', 'In Discussion', 'Quoted'))::int AS in_progress,
        COUNT(*) FILTER (WHERE status = 'Converted')::int AS converted,
        COUNT(*) FILTER (WHERE status = 'Closed')::int AS closed
      FROM inquiries
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_published = TRUE)::int AS published
      FROM portfolio_projects
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE is_enabled = TRUE)::int AS enabled
      FROM services
    `),
    pool.query(`
      SELECT id, inquiry_id, name, email, service, budget_range, status, created_at
      FROM inquiries ORDER BY created_at DESC LIMIT 6
    `),
    pool.query(`
      SELECT service, COUNT(*)::int AS count
      FROM inquiries GROUP BY service ORDER BY count DESC LIMIT 10
    `),
    pool.query(`
      SELECT * FROM admin_activity_logs ORDER BY created_at DESC LIMIT 8
    `),
  ]);

  const ic = inqCounts.rows[0];
  const pc = projCounts.rows[0];
  const sc = svcCounts.rows[0];

  return {
    stats: {
      totalInquiries: ic.total,
      newInquiries: ic.new_count,
      inProgressInquiries: ic.in_progress,
      convertedLeads: ic.converted,
      closedInquiries: ic.closed,
      totalProjects: pc.total,
      publishedProjects: pc.published,
      totalServices: sc.total,
      enabledServices: sc.enabled,
    },
    recentInquiries: recentInqRes.rows.map((r) => ({
      _id: String(r.id),
      inquiryId: String(r.inquiry_id),
      name: String(r.name),
      email: String(r.email),
      service: String(r.service),
      budgetRange: String(r.budget_range),
      status: String(r.status),
      createdAt: r.created_at,
    })),
    serviceSummary: summaryRes.rows.map((r) => ({
      service: String(r.service || 'Unspecified'),
      count: Number(r.count),
    })),
    recentLogs: logsRes.rows.map(mapPgLog),
  };
}

/* ============================================================================
 * ADMIN USERS
 * ========================================================================== */

function mapPgAdmin(row: Record<string, unknown>): AdminUserRecord {
  return {
    _id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role === 'admin' ? 'admin' : 'super_admin',
    passwordHash: String(row.password_hash),
    failedLoginAttempts: Number(row.failed_login_attempts || 0),
    lockUntil: row.lock_until ? new Date(String(row.lock_until)) : null,
    passwordResetTokenHash: row.password_reset_token_hash
      ? String(row.password_reset_token_hash)
      : null,
    passwordResetExpires: row.password_reset_expires
      ? new Date(String(row.password_reset_expires))
      : null,
    lastLoginAt: row.last_login_at ? new Date(String(row.last_login_at)) : null,
  };
}

export async function countAdminUsersRepo(): Promise<number> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    await connectDB();
    return AdminUser.countDocuments();
  }
  await ensurePgSchema();
  const res = await getPgPool().query('SELECT COUNT(*)::int AS c FROM admin_users');
  return Number(res.rows[0]?.c || 0);
}

export async function findAdminByEmailRepo(email: string): Promise<AdminUserRecord | null> {
  const backend = requireBackend();
  const normalized = email.toLowerCase();
  if (backend === 'mongodb') {
    await connectDB();
    const doc = await AdminUser.findOne({ email: normalized }).lean();
    if (!doc) return null;
    return {
      _id: doc._id.toString(),
      email: doc.email,
      name: doc.name,
      role: doc.role,
      passwordHash: doc.passwordHash,
      failedLoginAttempts: doc.failedLoginAttempts,
      lockUntil: doc.lockUntil ? new Date(doc.lockUntil) : null,
      passwordResetTokenHash: doc.passwordResetTokenHash,
      passwordResetExpires: doc.passwordResetExpires ? new Date(doc.passwordResetExpires) : null,
      lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt) : null,
    };
  }

  await ensurePgSchema();
  const res = await getPgPool().query('SELECT * FROM admin_users WHERE email = $1 LIMIT 1', [
    normalized,
  ]);
  return res.rows[0] ? mapPgAdmin(res.rows[0]) : null;
}

export async function findAdminByIdRepo(id: string): Promise<AdminUserRecord | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    await connectDB();
    const doc = await AdminUser.findById(id).lean();
    if (!doc) return null;
    return {
      _id: doc._id.toString(),
      email: doc.email,
      name: doc.name,
      role: doc.role,
      passwordHash: doc.passwordHash,
      failedLoginAttempts: doc.failedLoginAttempts,
      lockUntil: doc.lockUntil ? new Date(doc.lockUntil) : null,
      passwordResetTokenHash: doc.passwordResetTokenHash,
      passwordResetExpires: doc.passwordResetExpires ? new Date(doc.passwordResetExpires) : null,
      lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt) : null,
    };
  }

  await ensurePgSchema();
  const res = await getPgPool().query('SELECT * FROM admin_users WHERE id = $1 LIMIT 1', [id]);
  return res.rows[0] ? mapPgAdmin(res.rows[0]) : null;
}

export async function createAdminUserRepo(input: {
  email: string;
  name: string;
  role: 'super_admin' | 'admin';
  passwordHash: string;
}): Promise<AdminUserRecord> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    await connectDB();
    const created = await AdminUser.create(input);
    return {
      _id: created._id.toString(),
      email: created.email,
      name: created.name,
      role: created.role,
      passwordHash: created.passwordHash,
      failedLoginAttempts: created.failedLoginAttempts,
      lockUntil: created.lockUntil,
      passwordResetTokenHash: created.passwordResetTokenHash,
      passwordResetExpires: created.passwordResetExpires,
      lastLoginAt: created.lastLoginAt,
    };
  }

  await ensurePgSchema();
  const id = crypto.randomUUID();
  const res = await getPgPool().query(
    `INSERT INTO admin_users (id, email, name, role, password_hash)
     VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [id, input.email.toLowerCase(), input.name, input.role, input.passwordHash]
  );
  return mapPgAdmin(res.rows[0]);
}

export async function updateAdminUserRepo(
  id: string,
  patch: Partial<{
    passwordHash: string;
    failedLoginAttempts: number;
    lockUntil: Date | null;
    passwordResetTokenHash: string | null;
    passwordResetExpires: Date | null;
    lastLoginAt: Date | null;
  }>
): Promise<void> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    await connectDB();
    await AdminUser.findByIdAndUpdate(id, patch);
    return;
  }

  await ensurePgSchema();
  const colMap: Record<string, string> = {
    passwordHash: 'password_hash',
    failedLoginAttempts: 'failed_login_attempts',
    lockUntil: 'lock_until',
    passwordResetTokenHash: 'password_reset_token_hash',
    passwordResetExpires: 'password_reset_expires',
    lastLoginAt: 'last_login_at',
  };
  const sets: string[] = [];
  const vals: unknown[] = [];
  for (const [key, col] of Object.entries(colMap)) {
    if (key in patch) {
      vals.push((patch as Record<string, unknown>)[key]);
      sets.push(`${col} = $${vals.length}`);
    }
  }
  if (sets.length === 0) return;
  vals.push(id);
  await getPgPool().query(
    `UPDATE admin_users SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${vals.length}`,
    vals
  );
}

/* ============================================================================
 * ACTIVITY LOGS
 * ========================================================================== */

function mapPgLog(row: Record<string, unknown>): ActivityLogDTO {
  return {
    _id: String(row.id),
    action: String(row.action),
    actorEmail: String(row.actor_email),
    targetType: row.target_type as ActivityLogDTO['targetType'],
    targetId: row.target_id ? String(row.target_id) : undefined,
    details: String(row.details),
    ipAddress: row.ip_address ? String(row.ip_address) : undefined,
    createdAt: row.created_at as Date,
  };
}

export async function insertActivityLogRepo(params: {
  action: string;
  actorEmail: string;
  targetType: ActivityLogDTO['targetType'];
  targetId?: string;
  details: string;
  ipAddress?: string;
}): Promise<void> {
  const backend = getDatabaseBackend();
  if (!backend) return;

  if (backend === 'mongodb') {
    await connectDB();
    await AdminActivityLog.create(params);
    return;
  }

  await ensurePgSchema();
  await getPgPool().query(
    `INSERT INTO admin_activity_logs (id, action, actor_email, target_type, target_id, details, ip_address)
     VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [
      crypto.randomUUID(),
      params.action,
      params.actorEmail,
      params.targetType,
      params.targetId || null,
      params.details,
      params.ipAddress || null,
    ]
  );
}

export async function listActivityLogsRepo(limit = 40): Promise<ActivityLogDTO[]> {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    const docs = await AdminActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    return serialize<ActivityLogDTO[]>(docs);
  }

  await ensurePgSchema();
  const res = await getPgPool().query(
    'SELECT * FROM admin_activity_logs ORDER BY created_at DESC LIMIT $1',
    [limit]
  );
  return res.rows.map(mapPgLog);
}

/* ============================================================================
 * MEDIA ASSETS
 * ========================================================================== */

export async function listMediaAssetsRepo() {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    const assets = await MediaAsset.find()
      .sort({ createdAt: -1 })
      .limit(30)
      .select('_id filename mimeType size createdAt')
      .lean();
    return assets.map((a) => ({
      _id: a._id.toString(),
      filename: a.filename,
      mimeType: a.mimeType,
      size: a.size,
      url: `/api/media/${a._id.toString()}`,
      createdAt: a.createdAt,
    }));
  }

  await ensurePgSchema();
  const res = await getPgPool().query(
    'SELECT id, filename, mime_type, size, created_at FROM media_assets ORDER BY created_at DESC LIMIT 30'
  );
  return res.rows.map((r) => ({
    _id: String(r.id),
    filename: String(r.filename),
    mimeType: String(r.mime_type),
    size: Number(r.size),
    url: `/api/media/${String(r.id)}`,
    createdAt: r.created_at,
  }));
}

export async function createMediaAssetRepo(input: {
  filename: string;
  mimeType: string;
  size: number;
  data: Buffer;
  uploadedBy: string;
}) {
  const backend = requireBackend();
  if (backend === 'mongodb') {
    const created = await MediaAsset.create(input);
    const id = created._id.toString();
    return {
      _id: id,
      filename: created.filename,
      mimeType: created.mimeType,
      size: created.size,
      url: `/api/media/${id}`,
    };
  }

  await ensurePgSchema();
  const id = crypto.randomUUID();
  await getPgPool().query(
    `INSERT INTO media_assets (id, filename, mime_type, size, data, uploaded_by)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [id, input.filename, input.mimeType, input.size, input.data, input.uploadedBy]
  );
  return {
    _id: id,
    filename: input.filename,
    mimeType: input.mimeType,
    size: input.size,
    url: `/api/media/${id}`,
  };
}

export async function getMediaAssetByIdRepo(
  id: string
): Promise<{ mimeType: string; data: Buffer } | null> {
  const backend = requireBackend();
  assertValidId(backend, id);

  if (backend === 'mongodb') {
    const asset = await MediaAsset.findById(id).lean();
    if (!asset) return null;
    const buffer = Buffer.isBuffer(asset.data)
      ? asset.data
      : Buffer.from((asset.data as { buffer: Uint8Array }).buffer);
    return { mimeType: asset.mimeType, data: buffer };
  }

  await ensurePgSchema();
  const res = await getPgPool().query(
    'SELECT mime_type, data FROM media_assets WHERE id = $1 LIMIT 1',
    [id]
  );
  if (!res.rows[0]) return null;
  return {
    mimeType: String(res.rows[0].mime_type),
    data: res.rows[0].data as Buffer,
  };
}
