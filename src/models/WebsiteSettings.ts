import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWebsiteSettings extends Document {
  key: string;
  companyName: string;
  tagline: string;
  founderName: string;
  contactEmail: string;
  phoneNumber: string;
  whatsappNumber: string;
  location: string;
  businessHours: string;
  socialLinks: {
    github: string;
    linkedin: string;
    instagram: string;
    twitter: string;
  };
  hero: {
    badge: string;
    heading: string;
    subheading: string;
    primaryCtaText: string;
    secondaryCtaText: string;
  };
  about: {
    intro: string;
    mission: string;
    vision: string;
    founderTitle: string;
    founderBio: string;
    approachTitle: string;
    approachDescription: string;
    values: Array<{ title: string; description: string }>;
  };
  homepageSections: {
    servicesHeading: string;
    servicesSubheading: string;
    portfolioHeading: string;
    portfolioSubheading: string;
    processHeading: string;
    processSubheading: string;
    whyChooseHeading: string;
    whyChooseSubheading: string;
    studentHeading: string;
    studentSubheading: string;
    faqHeading: string;
    ctaHeading: string;
    ctaSubheading: string;
  };
  footer: {
    description: string;
    copyrightText: string;
    disclaimerText: string;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    homeTitle: string;
    homeDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    servicesTitle: string;
    servicesDescription: string;
    portfolioTitle: string;
    portfolioDescription: string;
    studentTitle: string;
    studentDescription: string;
    contactTitle: string;
    contactDescription: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const WebsiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    companyName: { type: String, default: 'Anuvex Technologies' },
    tagline: { type: String, default: 'Building Digital Experiences That Grow Your Business.' },
    founderName: { type: String, default: 'Anuj Singh' },
    contactEmail: { type: String, default: 'anujs58341@gmail.com' },
    phoneNumber: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' },
    location: { type: String, default: 'India (Serving Clients Worldwide)' },
    businessHours: { type: String, default: 'Mon – Sat, 10:00 AM – 7:00 PM IST' },
    socialLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
    },
    hero: {
      badge: { type: String, default: 'Full-Stack Web Engineering & Digital Solutions' },
      heading: { type: String, default: 'We Build Modern Digital Solutions for Your Business' },
      subheading: {
        type: String,
        default:
          'Custom web development, high-converting e-commerce platforms, scalable web applications, and structured student project documentation — engineered with precision and speed.',
      },
      primaryCtaText: { type: String, default: 'Get a Free Quote' },
      secondaryCtaText: { type: String, default: 'Explore Our Services' },
    },
    about: {
      intro: { type: String, default: '' },
      mission: { type: String, default: '' },
      vision: { type: String, default: '' },
      founderTitle: { type: String, default: 'Founder & Lead Architect' },
      founderBio: { type: String, default: '' },
      approachTitle: { type: String, default: '' },
      approachDescription: { type: String, default: '' },
      values: {
        type: [
          {
            title: { type: String, required: true },
            description: { type: String, required: true },
          },
        ],
        default: [],
      },
    },
    homepageSections: {
      servicesHeading: { type: String, default: 'Specialized Digital Services' },
      servicesSubheading: { type: String, default: '' },
      portfolioHeading: { type: String, default: 'Featured Work & Concept Showcases' },
      portfolioSubheading: { type: String, default: '' },
      processHeading: { type: String, default: 'Our Engineering Process' },
      processSubheading: { type: String, default: '' },
      whyChooseHeading: { type: String, default: 'Why Choose Anuvex Technologies' },
      whyChooseSubheading: { type: String, default: '' },
      studentHeading: { type: String, default: 'Student Project & Documentation Support' },
      studentSubheading: { type: String, default: '' },
      faqHeading: { type: String, default: 'Frequently Asked Questions' },
      ctaHeading: { type: String, default: 'Ready to Build Your Next Digital Product?' },
      ctaSubheading: { type: String, default: '' },
    },
    footer: {
      description: { type: String, default: '' },
      copyrightText: { type: String, default: 'Anuvex Technologies. All rights reserved.' },
      disclaimerText: { type: String, default: '' },
    },
    seo: {
      defaultTitle: { type: String, default: '' },
      defaultDescription: { type: String, default: '' },
      homeTitle: { type: String, default: '' },
      homeDescription: { type: String, default: '' },
      aboutTitle: { type: String, default: '' },
      aboutDescription: { type: String, default: '' },
      servicesTitle: { type: String, default: '' },
      servicesDescription: { type: String, default: '' },
      portfolioTitle: { type: String, default: '' },
      portfolioDescription: { type: String, default: '' },
      studentTitle: { type: String, default: '' },
      studentDescription: { type: String, default: '' },
      contactTitle: { type: String, default: '' },
      contactDescription: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

export const WebsiteSettings: Model<IWebsiteSettings> =
  mongoose.models.WebsiteSettings ||
  mongoose.model<IWebsiteSettings>('WebsiteSettings', WebsiteSettingsSchema);
