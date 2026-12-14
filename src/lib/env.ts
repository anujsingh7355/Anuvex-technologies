function normalizeMongoUri(raw?: string): string {
  if (!raw) return '';
  let val = raw.trim();
  if (val.startsWith('MONGODB_URI=')) {
    val = val.slice('MONGODB_URI='.length).trim();
  }
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  if (/^mangodb(\+srv)?:\/\//i.test(val)) {
    val = val.replace(/^mangodb(\+srv)?:\/\//i, (_, srv) => `mongodb${srv || ''}://`);
  }
  return val;
}

export function isMongoConfigured(): boolean {
  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  if (!uri) return false;
  if (!(uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'))) return false;
  // Reject placeholder values (e.g. ..., <cluster>, <username>) or malformed hosts without a domain
  if (uri.includes('...') || uri.includes('<cluster>') || uri.includes('<username>')) {
    return false;
  }
  const hostMatch = uri.match(/@([^/?\s]+)/);
  if (!hostMatch || !hostMatch[1] || !hostMatch[1].includes('.')) {
    return false;
  }
  return true;
}

export function getPostgresUri(): string {
  const raw = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
  return raw;
}

export function isPostgresConfigured(): boolean {
  const uri = getPostgresUri();
  return Boolean(uri && (uri.startsWith('postgres://') || uri.startsWith('postgresql://')));
}

export function getDatabaseBackend(): 'mongodb' | 'postgres' | null {
  if (isMongoConfigured()) return 'mongodb';
  if (isPostgresConfigured()) return 'postgres';
  return null;
}

export function isDatabaseConfigured(): boolean {
  return getDatabaseBackend() !== null;
}

export function getMongoUri(): string {
  const uri = normalizeMongoUri(process.env.MONGODB_URI);
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }
  return uri;
}

export function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET must be configured with at least 16 characters in production.');
    }
    return new TextEncoder().encode('anuvex-dev-only-secret-change-in-production');
  }
  return new TextEncoder().encode(secret);
}

export function isAuthSecretConfigured(): boolean {
  const secret = process.env.AUTH_SECRET?.trim();
  return Boolean(secret && secret.length >= 16);
}

export function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL?.trim() || 'anujs58341@gmail.com').toLowerCase();
}

export function getInitialAdminPassword(): string | null {
  const pw = (process.env.ADMIN_INITIAL_PASSWORD || process.env.ADMIN_PASSWORD)?.trim();
  return pw && pw.length >= 8 ? pw : null;
}

export function getAdminRecoveryKey(): string | null {
  const key = process.env.ADMIN_RECOVERY_KEY?.trim();
  return key && key.length >= 12 ? key : null;
}

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    return raw.replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:3000';
}

export function getEnvWhatsAppNumber(): string {
  const raw = (process.env.WHATSAPP_NUMBER || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '').trim();
  return raw.replace(/[^\d]/g, '');
}
