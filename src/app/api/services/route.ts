import { NextRequest, NextResponse } from 'next/server';
import { getPublicServices } from '@/lib/data';

export async function GET(request: NextRequest) {
  const categoryParam = request.nextUrl.searchParams.get('category');
  const category =
    categoryParam === 'Business' || categoryParam === 'Student' ? categoryParam : undefined;
  const featuredOnly = request.nextUrl.searchParams.get('featured') === 'true';

  const services = await getPublicServices({ category, featuredOnly });
  return NextResponse.json({ services });
}
