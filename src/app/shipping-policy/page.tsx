import type { Metadata } from 'next';
import { getSettings } from '@/lib/store';
import { GOVERNORATES } from '@/lib/data';
import { money } from '@/lib/format';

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
        <ul>
          <li>نوصل لجميع محافظات مصر خلال 2–5 أيام عمل من تأكيد الطلب.</li>
          <li>مصاريف الشحن تختلف حسب المحافظة كما هو موضح بالجدول التالي، وتُحسب تلقائياً في صفحة إتمام الطلب.</li>
          {Number(s.free_shipping_threshold || 0) > 0 && (
            <li>الشحن مجاني للطلبات بقيمة {money(Number(s.free_shipping_threshold))} أو أكثر.</li>
          )}
          <li>سيتواصل معك فريقنا هاتفياً أو عبر واتساب لتأكيد الطلب قبل الشحن.</li>
          <li>من فضلك تأكد من صحة رقم الهاتف والعنوان لضمان وصول طلبك بسرعة.</li>
        </ul>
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
