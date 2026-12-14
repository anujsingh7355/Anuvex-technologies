import { z } from 'zod';
import { INQUIRY_STATUSES } from '@/models/Inquiry';
import { PORTFOLIO_CATEGORIES } from '@/models/PortfolioProject';

export const BUDGET_RANGES = [
  'Under ₹5,000 / Under $60',
  '₹5,000 – ₹15,000 ($60 – $180)',
  '₹15,000 – ₹35,000 ($180 – $420)',
  '₹35,000 – ₹75,000 ($420 – $900)',
  '₹75,000+ ($900+)',
  'Need Guidance / Flexible',
] as const;

export const STUDENT_BUDGET_RANGES = [
  'Under ₹1,500',
  '₹1,500 – ₹3,500',
  '₹3,500 – ₹7,500',
  '₹7,500 – ₹15,000',
  'Flexible / Discuss Scope',
] as const;

export const inquiryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(120, 'Name cannot exceed 120 characters.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email cannot exceed 160 characters.'),
  phone: z
    .string()
    .trim()
    .max(25, 'Phone number is too long.')
    .refine(
      (val) => !val || /^[+\d\s()-]{7,25}$/.test(val),
      'Please enter a valid phone number with digits (or leave blank).'
    )
    .optional()
    .or(z.literal('')),
  service: z
    .string()
    .trim()
    .min(2, 'Please select a service.')
    .max(140, 'Service name is too long.'),
  budgetRange: z
    .string()
    .trim()
    .min(2, 'Please select a budget range.')
    .max(100, 'Budget range is too long.'),
  description: z
    .string()
    .trim()
    .min(15, 'Please provide at least 15 characters describing your requirements.')
    .max(5000, 'Description cannot exceed 5000 characters.'),
  deadline: z.string().trim().max(100).optional().or(z.literal('')),
  source: z.enum(['contact', 'service', 'student-service']).optional(),
  // Spam honeypot: must remain empty
  website: z.string().max(0).optional().or(z.literal('')),
  // Client render timestamp for basic bot-timing check
  formRenderedAt: z.number().optional(),
});

export type InquiryFormValues = z.infer<typeof inquiryFormSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid admin email address.'),
  password: z.string().min(1, 'Password is required.').max(200),
});

export const adminChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .max(128, 'New password is too long.')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
      .regex(/[a-z]/, 'Password must include at least one lowercase letter.')
      .regex(/[0-9]/, 'Password must include at least one number.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match.',
    path: ['confirmPassword'],
  });

export const adminResetPasswordSchema = z
  .object({
    email: z.string().trim().email('Valid email is required.'),
    token: z.string().trim().min(6, 'Recovery token or key is required.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .max(128)
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter.')
      .regex(/[a-z]/, 'Password must include at least one lowercase letter.')
      .regex(/[0-9]/, 'Password must include at least one number.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const inquiryUpdateSchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  noteText: z.string().trim().min(1).max(2000).optional(),
});

export const portfolioProjectSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(140),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens.'),
  shortDescription: z.string().trim().min(10, 'Short description is required.').max(320),
  fullDescription: z.string().trim().min(20, 'Full description is required.').max(6000),
  category: z.enum(PORTFOLIO_CATEGORIES),
  techStack: z.array(z.string().trim().min(1)).min(1, 'Add at least one technology.'),
  imageUrl: z.string().trim().min(1, 'Project image is required.'),
  liveUrl: z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), 'Live URL must start with http:// or https://')
    .optional()
    .or(z.literal('')),
  githubUrl: z
    .string()
    .trim()
    .refine((v) => !v || /^https?:\/\/.+/.test(v), 'GitHub URL must start with http:// or https://')
    .optional()
    .or(z.literal('')),
  deliverables: z.array(z.string().trim().min(1)).default([]),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isDemo: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Title is required.').max(140),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required.')
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens.'),
  category: z.enum(['Business', 'Student']),
  shortDescription: z.string().trim().min(10).max(320),
  fullDescription: z.string().trim().min(20).max(4000),
  deliverables: z.array(z.string().trim().min(1)).min(1, 'Add at least one deliverable.'),
  startingPrice: z.string().trim().max(80).optional().or(z.literal('')),
  iconName: z.string().trim().min(1).max(40).default('Code2'),
  isEnabled: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

export const faqSchema = z.object({
  question: z.string().trim().min(5, 'Question is required.').max(300),
  answer: z.string().trim().min(10, 'Answer is required.').max(3000),
  category: z.enum(['General', 'Business Services', 'Student Services', 'Pricing & Process']),
  isPublished: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
});
