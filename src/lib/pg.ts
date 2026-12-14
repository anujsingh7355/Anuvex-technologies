import { Pool } from 'pg';
import { getPostgresUri, isPostgresConfigured } from './env';
import { DatabaseNotConfiguredError } from './db';

declare global {
  var pgPoolCache: Pool | undefined;
  var pgSchemaPromise: Promise<void> | undefined;
}

export function getPgPool(): Pool {
  if (!isPostgresConfigured()) {
    throw new DatabaseNotConfiguredError(
      'PostgreSQL connection is not configured. Please set DATABASE_URL.'
    );
  }

  if (!global.pgPoolCache) {
    const connectionString = getPostgresUri();
    const isLocal =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
    global.pgPoolCache = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 6000,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
    });
  }

  return global.pgPoolCache;
}

export async function ensurePgSchema(): Promise<void> {
  if (!global.pgSchemaPromise) {
    const pool = getPgPool();
    global.pgSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS admin_users (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL DEFAULT 'Anuj Singh',
          role TEXT NOT NULL DEFAULT 'super_admin',
          password_hash TEXT NOT NULL,
          failed_login_attempts INTEGER NOT NULL DEFAULT 0,
          lock_until TIMESTAMPTZ,
          password_reset_token_hash TEXT,
          password_reset_expires TIMESTAMPTZ,
          last_login_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS inquiries (
          id TEXT PRIMARY KEY,
          inquiry_id TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          service TEXT NOT NULL,
          budget_range TEXT NOT NULL,
          description TEXT NOT NULL,
          deadline TEXT,
          source TEXT NOT NULL DEFAULT 'contact',
          status TEXT NOT NULL DEFAULT 'New',
          internal_notes JSONB NOT NULL DEFAULT '[]'::jsonb,
          submission_fingerprint TEXT NOT NULL,
          ip_hash TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries (created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries (status);
        CREATE INDEX IF NOT EXISTS idx_inquiries_service ON inquiries (service);
        CREATE INDEX IF NOT EXISTS idx_inquiries_fingerprint ON inquiries (submission_fingerprint);

        CREATE TABLE IF NOT EXISTS portfolio_projects (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          short_description TEXT NOT NULL,
          full_description TEXT NOT NULL,
          category TEXT NOT NULL,
          tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
          image_url TEXT NOT NULL,
          live_url TEXT NOT NULL DEFAULT '',
          github_url TEXT NOT NULL DEFAULT '',
          deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
          is_published BOOLEAN NOT NULL DEFAULT TRUE,
          is_featured BOOLEAN NOT NULL DEFAULT FALSE,
          is_demo BOOLEAN NOT NULL DEFAULT TRUE,
          display_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_portfolio_published_order ON portfolio_projects (is_published, display_order);

        CREATE TABLE IF NOT EXISTS services (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          slug TEXT NOT NULL UNIQUE,
          category TEXT NOT NULL,
          short_description TEXT NOT NULL,
          full_description TEXT NOT NULL,
          deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
          starting_price TEXT NOT NULL DEFAULT '',
          icon_name TEXT NOT NULL DEFAULT 'Code2',
          is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
          is_featured BOOLEAN NOT NULL DEFAULT FALSE,
          display_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_services_enabled_order ON services (is_enabled, display_order);

        CREATE TABLE IF NOT EXISTS faqs (
          id TEXT PRIMARY KEY,
          question TEXT NOT NULL,
          answer TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'General',
          is_published BOOLEAN NOT NULL DEFAULT TRUE,
          display_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS website_settings (
          key TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS admin_activity_logs (
          id TEXT PRIMARY KEY,
          action TEXT NOT NULL,
          actor_email TEXT NOT NULL,
          target_type TEXT NOT NULL,
          target_id TEXT,
          details TEXT NOT NULL,
          ip_address TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON admin_activity_logs (created_at DESC);

        CREATE TABLE IF NOT EXISTS media_assets (
          id TEXT PRIMARY KEY,
          filename TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size INTEGER NOT NULL,
          data BYTEA NOT NULL,
          uploaded_by TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
    })().catch((err) => {
      global.pgSchemaPromise = undefined;
      throw err;
    });
  }

  await global.pgSchemaPromise;
}

export function isValidRecordId(id: string): boolean {
  return /^[a-f0-9]{24}$/i.test(id) || /^[a-f0-9-]{36}$/i.test(id);
}
