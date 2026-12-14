import mongoose, { Schema, Document, Model } from 'mongoose';

export const PORTFOLIO_CATEGORIES = [
  'Business Website',
  'E-Commerce',
  'Web Application',
  'Custom Design',
  'Student Project',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

export interface IPortfolioProject extends Document {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: PortfolioCategory;
  techStack: string[];
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  deliverables: string[];
  isPublished: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const PortfolioProjectSchema = new Schema<IPortfolioProject>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    shortDescription: { type: String, required: true, trim: true, maxlength: 320 },
    fullDescription: { type: String, required: true, trim: true, maxlength: 6000 },
    category: {
      type: String,
      enum: PORTFOLIO_CATEGORIES,
      required: true,
      index: true,
    },
    techStack: { type: [String], default: [] },
    imageUrl: { type: String, required: true, trim: true },
    liveUrl: { type: String, trim: true, default: '' },
    githubUrl: { type: String, trim: true, default: '' },
    deliverables: { type: [String], default: [] },
    isPublished: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    isDemo: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
  }
);

PortfolioProjectSchema.index({ isPublished: 1, category: 1, displayOrder: 1 });

export const PortfolioProject: Model<IPortfolioProject> =
  mongoose.models.PortfolioProject ||
  mongoose.model<IPortfolioProject>('PortfolioProject', PortfolioProjectSchema);
