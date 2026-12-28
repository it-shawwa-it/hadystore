export function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="hadi-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0B5F56" />
          <stop offset="0.55" stopColor="#0F766E" />
          <stop offset="1" stopColor="#14B8A6" />
        </linearGradient>
        <linearGradient id="hadi-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#FBBF24" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="url(#hadi-g)" />
      <path d="M50 7 L51.4 10.6 L55 12 L51.4 13.4 L50 17 L48.6 13.4 L45 12 L48.6 10.6 Z" fill="url(#hadi-gold)" />
      <path d="M25 24 V20 a7 7 0 0 1 14 0 V24" fill="none" stroke="url(#hadi-gold)" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M17 23 L19.6 48.6 C19.9 51.3 21.9 53 24.6 53 H39.4 C42.1 53 44.1 51.3 44.4 48.6 L47 23 Z" fill="#FFFFFF" />
      <rect x="27.9" y="31" width="3" height="12" rx="1.5" fill="#0F766E" />
      <rect x="33.1" y="31" width="3" height="12" rx="1.5" fill="#0F766E" />
      <rect x="27.9" y="35.9" width="8.2" height="3" rx="1.5" fill="#F59E0B" />
    </svg>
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
      <LogoMark size={size} />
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
