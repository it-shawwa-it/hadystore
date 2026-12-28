import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { DEFAULT_SETTINGS } from '@/lib/data';
import ContentBlocks from '@/components/ContentBlocks';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'من نحن' };

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">من نحن</h1></div>
      <div className="prose">
        <ContentBlocks text={s.about_content || DEFAULT_SETTINGS.about_content} />
        {(s.store_address || s.store_phone || s.store_email) && (
          <>
            <h2>تواصل معنا</h2>
            {s.store_address && <p>📍 العنوان: {s.store_address}</p>}
            {s.store_phone && <p>📞 الهاتف: {s.store_phone}</p>}
            {s.store_email && <p>✉️ البريد الإلكتروني: {s.store_email}</p>}
          </>
        )}
      </div>
    </div>
  );
}
