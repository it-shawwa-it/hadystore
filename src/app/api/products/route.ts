import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const products = await getProducts({
    categorySlug: sp.get('category') || undefined,
    search: sp.get('search') || undefined,
    sort: sp.get('sort') || undefined,
    featuredOnly: sp.get('featured') === '1',
    minPrice: sp.get('minPrice') ? Number(sp.get('minPrice')) : undefined,
    maxPrice: sp.get('maxPrice') ? Number(sp.get('maxPrice')) : undefined,
    limit: sp.get('limit') ? Number(sp.get('limit')) : undefined,
  });
  return NextResponse.json(products);
}
