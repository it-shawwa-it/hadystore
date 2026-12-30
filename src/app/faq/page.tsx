import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { DEFAULT_SETTINGS } from '@/lib/data';
import ContentBlocks from '@/components/ContentBlocks';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'الأسئلة الشائعة' };

export default async function FaqPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head">
        <h1 className="section-title">❓ الأسئلة الشائعة</h1>
        <p className="section-sub">إجابات سريعة عن أكثر أسئلة عملائنا — وإن لم تجد إجابتك راسلنا من صفحة اتصل بنا</p>
      </div>
      <div className="prose">
        <ContentBlocks text={s.faq_content || DEFAULT_SETTINGS.faq_content} />
      </div>
    </div>
  );
}
