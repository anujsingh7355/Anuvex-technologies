export const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'In Discussion',
  'Quoted',
  'Converted',
  'Closed',
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const PORTFOLIO_CATEGORIES = [
  'Business Website',
  'E-Commerce',
  'Web Application',
  'Custom Design',
  'Student Project',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];
