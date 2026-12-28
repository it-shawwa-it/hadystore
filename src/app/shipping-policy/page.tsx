import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { GOVERNORATES } from '@/lib/data';
import { money } from '@/lib/format';
import { DEFAULT_SETTINGS } from '@/lib/data';
import ContentBlocks from '@/components/ContentBlocks';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'سياسة الشحن' };

export default async function ShippingPolicyPage() {
  const s = await getSettings();
  const fee = (name: string) => {
    const v = s[`shipping:${name}`];
    return v !== undefined ? Number(v) || 0 : GOVERNORATES.find((g) => g.name === name)?.shipping ?? 0;
  };
  return (
    <div className="container">
      <div className="page-head"><h1 className="section-title">سياسة الشحن</h1></div>
      <div className="prose" style={{ maxWidth: 900 }}>
        <ContentBlocks text={s.shipping_intro || DEFAULT_SETTINGS.shipping_intro} />
        <h2>مصاريف الشحن حسب المحافظة</h2>
        <div className="table-wrap">
          <table className="admin-table" style={{ minWidth: 320 }}>
            <thead><tr><th>المحافظة</th><th>مصاريف الشحن</th></tr></thead>
            <tbody>
              {GOVERNORATES.map((g) => (
                <tr key={g.name}><td>{g.name}</td><td>{money(fee(g.name))}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
