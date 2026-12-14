import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import crypto from 'crypto';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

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

export function sanitizeWhatsAppNumber(raw?: string | null): string {
  if (!raw) return '';
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(phoneNumber: string, message?: string): string | null {
  const digits = sanitizeWhatsAppNumber(phoneNumber);
  if (digits.length < 8) return null;
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function formatDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
