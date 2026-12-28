import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { DEFAULT_SETTINGS } from '@/lib/data';
import ContentBlocks from '@/components/ContentBlocks';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'الاستبدال والاسترجاع' };

export default async function ReturnsPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">سياسة الاستبدال والاسترجاع</h1></div>
      <div className="prose">
        <ContentBlocks text={s.returns_content || DEFAULT_SETTINGS.returns_content} />
      </div>
    </div>
  );
}
