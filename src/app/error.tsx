'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container">
      <div className="form-card text-center" style={{ marginTop: 40, padding: 40 }}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <h2 style={{ margin: '12px 0' }}>حدث خطأ غير متوقع</h2>
        <p style={{ color: 'var(--muted)' }}>من فضلك حاول مرة أخرى بعد قليل.</p>
        <button className="btn btn-green mt-2" onClick={reset}>حاول مرة أخرى</button>
      </div>
    </div>
  );
}
