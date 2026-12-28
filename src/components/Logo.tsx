// شعار «الهادي ستور» الرسمي: شنطة تسوق بداخلها حرف H وسقف بيت (أيقونة /logo-mark.png)
// النسخة الكاملة بالنص العربي والإنجليزي: /logo.png
export function LogoMark({ size = 44, light = false }: { size?: number; light?: boolean }) {
  return (
    <img
      src="/logo-mark.png"
      alt=""
      width={size}
      height={size}
      style={{
        flexShrink: 0,
        objectFit: 'contain',
        // على الخلفيات الداكنة (الفوتر/السايدبار) تظهر الشنطة بلون أبيض نظيف
        filter: light ? 'brightness(0) invert(1)' : undefined,
      }}
    />
  );
}

export default function Logo({
  settings,
  variant = 'dark',
  size = 44,
  showTagline = true,
}: {
  settings?: Record<string, string>;
  variant?: 'dark' | 'light';
  size?: number;
  showTagline?: boolean;
}) {
  const name = settings?.store_name || 'الهادي ستور';
  const tagline = settings?.logo_tagline || 'AL HADI STORE';
  const uploaded = settings?.logo_url || '';

  if (uploaded) {
    return <img className="logo-img" src={uploaded} alt={name} style={{ height: Math.round(size * 1.15) }} />;
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} light={variant === 'light'} />
      <span style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          className="brand-name"
          style={{ fontSize: Math.round(size * 0.52), color: variant === 'light' ? '#FFFFFF' : 'var(--primary-dark)' }}
        >
          {name}
        </span>
        {showTagline && tagline && (
          <span
            className="brand-tag"
            dir="ltr"
            style={{
              fontSize: Math.max(9, Math.round(size * 0.22)),
              letterSpacing: '2.5px',
              color: variant === 'light' ? '#FBBF24' : 'var(--accent-dark)',
              textAlign: 'start',
            }}
          >
            {tagline}
          </span>
        )}
      </span>
    </span>
  );
}
