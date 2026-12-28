import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="container">
      <div className="form-card text-center" style={{ marginTop: 40, padding: 40 }}>
        <div style={{ fontSize: '3rem' }}>🔍</div>
        <h2 style={{ margin: '12px 0' }}>الصفحة غير موجودة</h2>
        <p style={{ color: 'var(--muted)' }}>الرابط الذي تبحث عنه غير متوفر أو تم نقله.</p>
        <Link href="/" className="btn btn-green mt-2">العودة للرئيسية</Link>
      </div>
    </div>
  );
}
