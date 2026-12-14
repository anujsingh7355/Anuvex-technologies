import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApi } from '@/lib/auth';
import { WebsiteSettings } from '@/models/WebsiteSettings';
import { ensureDefaultContentSeeded, getPublicSettings } from '@/lib/data';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { sanitizeWhatsAppNumber } from '@/lib/utils';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const settings = await getPublicSettings();
    return NextResponse.json({ settings });
  } catch (err) {
    console.error('Admin settings GET error:', err);
    return NextResponse.json({ error: 'Failed to load website settings.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    await ensureDefaultContentSeeded();
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 });
    }

    // Explicitly pick allowed fields to prevent prototype/key tampering
    const update: Record<string, unknown> = {};
    const scalarFields = [
      'companyName',
      'tagline',
      'founderName',
      'contactEmail',
      'phoneNumber',
      'location',
      'businessHours',
    ] as const;

    for (const field of scalarFields) {
      if (typeof body[field] === 'string') {
        update[field] = body[field].trim();
      }
    }

    if (typeof body.whatsappNumber === 'string') {
      update.whatsappNumber = sanitizeWhatsAppNumber(body.whatsappNumber);
    }

    if (body.socialLinks && typeof body.socialLinks === 'object') {
      update.socialLinks = {
        github: String(body.socialLinks.github || '').trim(),
        linkedin: String(body.socialLinks.linkedin || '').trim(),
        instagram: String(body.socialLinks.instagram || '').trim(),
        twitter: String(body.socialLinks.twitter || '').trim(),
      };
    }

    if (body.hero && typeof body.hero === 'object') {
      update.hero = {
        badge: String(body.hero.badge || '').trim(),
        heading: String(body.hero.heading || '').trim(),
        subheading: String(body.hero.subheading || '').trim(),
        primaryCtaText: String(body.hero.primaryCtaText || '').trim(),
        secondaryCtaText: String(body.hero.secondaryCtaText || '').trim(),
      };
    }

    if (body.about && typeof body.about === 'object') {
      update.about = {
        intro: String(body.about.intro || '').trim(),
        mission: String(body.about.mission || '').trim(),
        vision: String(body.about.vision || '').trim(),
        founderTitle: String(body.about.founderTitle || '').trim(),
        founderBio: String(body.about.founderBio || '').trim(),
        approachTitle: String(body.about.approachTitle || '').trim(),
        approachDescription: String(body.about.approachDescription || '').trim(),
        values: Array.isArray(body.about.values)
          ? body.about.values
              .filter(
                (v: unknown): v is { title: string; description: string } =>
                  Boolean(v && typeof v === 'object' && 'title' in v && 'description' in v)
              )
              .map((v: { title: string; description: string }) => ({
                title: String(v.title).trim(),
                description: String(v.description).trim(),
              }))
          : [],
      };
    }

    if (body.homepageSections && typeof body.homepageSections === 'object') {
      update.homepageSections = body.homepageSections;
    }

    if (body.footer && typeof body.footer === 'object') {
      update.footer = {
        description: String(body.footer.description || '').trim(),
        copyrightText: String(body.footer.copyrightText || '').trim(),
        disclaimerText: String(body.footer.disclaimerText || '').trim(),
      };
    }

    if (body.seo && typeof body.seo === 'object') {
      update.seo = body.seo;
    }

    const updated = await WebsiteSettings.findOneAndUpdate(
      { key: 'primary' },
      { $set: update },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    await logAdminActivity({
      action: 'SETTINGS_UPDATED',
      actorEmail: auth.session.email,
      targetType: 'Settings',
      details: `Updated website settings/content (${Object.keys(update).join(', ')}).`,
      ipAddress: getClientIp(request.headers),
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/services');
    revalidatePath('/portfolio');
    revalidatePath('/student-services');
    revalidatePath('/contact');
    revalidatePath('/faq');

    return NextResponse.json({ settings: updated, message: 'Website settings saved successfully.' });
  } catch (err) {
    console.error('Admin settings PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}
