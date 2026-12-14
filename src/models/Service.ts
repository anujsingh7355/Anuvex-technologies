import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IService extends Document {
  title: string;
  slug: string;
  category: 'Business' | 'Student';
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  startingPrice?: string;
  iconName: string;
  isEnabled: boolean;
  isFeatured: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    category: {
      type: String,
      enum: ['Business', 'Student'],
      required: true,
      index: true,
    },
    shortDescription: { type: String, required: true, trim: true, maxlength: 320 },
    fullDescription: { type: String, required: true, trim: true, maxlength: 4000 },
    deliverables: { type: [String], default: [] },
    startingPrice: { type: String, trim: true, default: '' },
    iconName: { type: String, trim: true, default: 'Code2' },
    isEnabled: { type: Boolean, default: true, index: true },
    isFeatured: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
  }
);

ServiceSchema.index({ isEnabled: 1, category: 1, displayOrder: 1 });

export const Service: Model<IService> =
  mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);
