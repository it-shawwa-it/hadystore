import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const name = s.store_name || 'الهادي ستور';
  return {
    name,
    short_name: name,
    description: s.seo_description?.trim() || 'متجر الهادي ستور — مفروشات وملابس وأدوات منزلية',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'ar',
    theme_color: '#0f766e',
    background_color: '#ffffff',
    icons: [
      { src: '/logo-mark.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
  };
}
