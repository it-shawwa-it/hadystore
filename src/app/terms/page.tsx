import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { DEFAULT_SETTINGS } from '@/lib/data';
import ContentBlocks from '@/components/ContentBlocks';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'الشروط والأحكام' };

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">الشروط والأحكام</h1></div>
      <div className="prose">
        <ContentBlocks text={s.terms_content || DEFAULT_SETTINGS.terms_content} />
      </div>
    </div>
  );
}
