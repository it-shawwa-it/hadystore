import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'من نحن' };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">من نحن</h1></div>
      <div className="prose">
        <p>
          <strong>{s.store_name || 'الهادي ستور'}</strong> هو متجرك الإلكتروني الموثوق لكل ما يحتاجه بيتك:
          مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة، مع توصيل لجميع محافظات مصر.
        </p>
        <h2>لماذا تختارنا؟</h2>
        <ul>
          <li>منتجات مختارة بعناية من أفضل الخامات والموردين.</li>
          <li>أسعار منافسة وعروض وخصومات مستمرة بأكواد خصم فعّالة.</li>
          <li>الدفع عند الاستلام أو فودافون كاش — بالطريقة التي تناسبك.</li>
          <li>توصيل سريع لجميع المحافظات مع إمكانية تتبع طلبك أولاً بأول.</li>
          <li>خدمة عملاء حقيقية عبر واتساب للاستفسارات والطلبات.</li>
        </ul>
        <h2>تواصل معنا</h2>
        {s.store_address && <p>📍 العنوان: {s.store_address}</p>}
        {s.store_phone && <p>📞 الهاتف: {s.store_phone}</p>}
        {s.store_email && <p>✉️ البريد الإلكتروني: {s.store_email}</p>}
        <p>يسعدنا خدمتك دائماً — رضاك هو هدفنا الأول.</p>
      </div>
    </div>
  );
}
