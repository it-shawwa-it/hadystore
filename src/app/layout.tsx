import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/lib/cart';
import { ToastProvider } from '@/lib/toast';
import StoreChrome from '@/components/StoreChrome';
import { getSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const title = s.store_name || 'الهادي ستور';
  const description = 'متجر الهادي ستور — مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة. الدفع عند الاستلام أو فودافون كاش وتوصيل لجميع المحافظات.';
  return {
    title: { default: title, template: `%s | ${title}` },
    description,
    metadataBase: siteUrl ? new URL(siteUrl) : undefined,
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'ar_EG',
      images: ['/placeholder.svg'],
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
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
            <StoreChrome settings={settings}>{children}</StoreChrome>
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
