import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { DEFAULT_SETTINGS } from '@/lib/data';
import ContentBlocks from '@/components/ContentBlocks';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'سياسة الخصوصية' };

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">سياسة الخصوصية</h1></div>
      <div className="prose">
        <ContentBlocks text={s.privacy_content || DEFAULT_SETTINGS.privacy_content} />
      </div>
    </div>
  );
}
