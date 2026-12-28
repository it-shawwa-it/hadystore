import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import ContactForm from './ContactForm';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'تواصل معنا' };

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">تواصل معنا</h1></div>
      <div className="checkout-grid">
        <div className="form-card">
          <ContactForm whatsappNumber={s.whatsapp_number || undefined} />
        </div>
        <div className="form-card">
          <h3 style={{ marginBottom: 16 }}>بيانات التواصل</h3>
          {s.store_phone && <p>📞 الهاتف: <strong>{s.store_phone}</strong></p>}
          {s.store_email && <p style={{ marginTop: 8 }}>✉️ البريد الإلكتروني: <strong>{s.store_email}</strong></p>}
          {s.store_address && <p style={{ marginTop: 8 }}>📍 العنوان: <strong>{s.store_address}</strong></p>}
          {!s.store_phone && !s.store_email && !s.store_address && (
            <p style={{ color: 'var(--muted)' }}>أرسل لنا رسالة عبر النموذج وسيرد عليك فريقنا في أقرب وقت.</p>
          )}
          <p style={{ color: 'var(--muted)', marginTop: 12 }}>{s.contact_hours || 'خدمة العملاء متاحة يومياً من 9 صباحاً حتى 11 مساءً.'}</p>
        </div>
      </div>
    </div>
  );
}
