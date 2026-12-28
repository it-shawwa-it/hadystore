export function money(n: number | string | null | undefined): string {
  const v = Number(n || 0);
  return v.toLocaleString('ar-EG') + ' ج.م';
}

export function moneyEn(n: number | string | null | undefined): string {
  const v = Number(n || 0);
  return v.toLocaleString('en-US') + ' EGP';
}

export function isEgyptianPhone(p: string): boolean {
  return /^01[0125]\d{8}$/.test(p.trim());
}

export function normalizePhone(p: string): string {
  return p.replace(/[\s-]/g, '').trim();
}

export function slugify(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\u0600-\u06FF]/g, (c) => c) // keep Arabic letters
    .replace(/[^\u0600-\u06FFa-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function discountPercent(price: number, oldPrice: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function formatDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
