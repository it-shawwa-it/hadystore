import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import './globals.css';
import { CartProvider } from '@/lib/cart';
import { FavoritesProvider } from '@/lib/favorites';
import { ToastProvider } from '@/lib/toast';
import StoreChrome from '@/components/StoreChrome';
import Logo from '@/components/Logo';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { getSettings } from '@/lib/store';
import { whatsappLink } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

const FALLBACK_DESC =
  'متجر الهادي ستور — مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة. الدفع عند الاستلام أو فودافون كاش وتوصيل لجميع المحافظات.';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const storeName = s.store_name || 'الهادي ستور';
  const title = s.seo_title?.trim() || storeName;
  const description = s.seo_description?.trim() || FALLBACK_DESC;
  const ogRaw = s.seo_og_image?.trim() || '';
  const ogImage = ogRaw
    ? ogRaw.startsWith('http')
      ? ogRaw
      : siteUrl
        ? `${siteUrl}${ogRaw.startsWith('/') ? '' : '/'}${ogRaw}`
        : ogRaw
    : '/placeholder.svg';
  return {
    title: { default: title, template: `%s | ${storeName}` },
    description,
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    icons: { icon: '/logo-mark.svg', shortcut: '/logo-mark.svg', apple: '/logo-mark.svg' },
    manifest: '/manifest.webmanifest',
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'ar_EG',
      siteName: storeName,
      images: [ogImage],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
  const pathname = (await headers()).get('x-pathname') || '/';
  const maintenance =
    settings.maintenance_mode === '1' && !pathname.startsWith('/admin') && !pathname.startsWith('/api');

  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <ToastProvider>
          <CartProvider>
            <FavoritesProvider>
            {maintenance ? (
              <div className="container">
                <div className="form-card text-center" style={{ marginTop: 80, padding: 48 }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                    <Logo settings={settings} size={68} />
                  </div>
                  <h1 style={{ fontSize: '1.8rem', marginBottom: 12 }}>🛠️ الموقع في الصيانة</h1>
                  <p style={{ color: 'var(--muted)', maxWidth: 480, margin: '0 auto 24px' }}>
                    {settings.maintenance_message || 'نعمل حالياً على تحديث المتجر — سنعود إليك قريباً بخدمة أفضل.'}
                  </p>
                  {settings.whatsapp_number && (
                    <a
                      className="btn btn-whatsapp"
                      href={whatsappLink(settings.whatsapp_number, settings.whatsapp_general_message || 'مرحباً الهادي ستور')}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <WhatsAppIcon size={20} /> تواصل معنا واتساب
                    </a>
                  )}
                  <div style={{ marginTop: 20 }}>
                    <Link href="/admin/login" className="btn btn-ghost btn-sm">دخول الإدارة</Link>
                  </div>
                </div>
              </div>
            ) : (
              <StoreChrome settings={settings}>{children}</StoreChrome>
            )}
            </FavoritesProvider>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
