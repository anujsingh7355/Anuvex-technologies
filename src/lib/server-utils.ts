import crypto from 'crypto';

export function generateInquiryId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ANV-${y}${m}${d}-${rand}`;
}

export function createSubmissionFingerprint(
  email: string,
  service: string,
  description: string
): string {
  const normalized = `${email.trim().toLowerCase()}|${service.trim().toLowerCase()}|${description
    .trim()
    .toLowerCase()
    .slice(0, 180)}`;
  return crypto.createHash('sha256').update(normalized).digest('hex');
}
