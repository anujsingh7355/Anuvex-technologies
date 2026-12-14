import mongoose, { Schema, Document, Model } from 'mongoose';

export const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'In Discussion',
  'Quoted',
  'Converted',
  'Closed',
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface IInternalNote {
  text: string;
  author: string;
  createdAt: Date;
}

export interface IInquiry extends Document {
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
  internalNotes: IInternalNote[];
  submissionFingerprint: string;
  ipHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const InternalNoteSchema = new Schema<IInternalNote>(
  {
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    author: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const InquirySchema = new Schema<IInquiry>(
  {
    inquiryId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },
    service: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    budgetRange: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    deadline: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    source: {
      type: String,
      enum: ['contact', 'service', 'student-service'],
      default: 'contact',
    },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: 'New',
      index: true,
    },
    internalNotes: {
      type: [InternalNoteSchema],
      default: [],
    },
    submissionFingerprint: {
      type: String,
      required: true,
      index: true,
    },
    ipHash: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

InquirySchema.index({ createdAt: -1 });
InquirySchema.index({ status: 1, service: 1, createdAt: -1 });
InquirySchema.index({ name: 'text', email: 'text', inquiryId: 'text' });

export const Inquiry: Model<IInquiry> =
  mongoose.models.Inquiry || mongoose.model<IInquiry>('Inquiry', InquirySchema);
