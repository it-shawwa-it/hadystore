'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import WhatsAppFloat from './WhatsAppFloat';

/** يخفي واجهة المتجر داخل /admin حتى لا تظهر الهيدر والفوتر في لوحة التحكم */
export default function StoreChrome({ settings, children }: { settings: Record<string, string>; children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return <>{children}</>;
  return (
    <>
      {settings.promo_text && <div className="promo-bar">🎉 {settings.promo_text}</div>}
      <Header storeName={settings.store_name || 'الهادي ستور'} />
      <main>{children}</main>
      <Footer settings={settings} />
      <CartDrawer />
      <WhatsAppFloat number={settings.whatsapp_number} />
    </>
  );
}
