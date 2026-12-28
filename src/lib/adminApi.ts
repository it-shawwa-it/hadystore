const TOKEN_KEY = 'hadi-admin-token';

/** توكن الجلسة الاحتياطي: يُستخدم فقط عندما يحظر المتصفح كوكي الجلسة (إطارات المعاينة) */
export function getAdminToken(): string {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
}
export function setAdminToken(t: string): void {
  try { if (t) localStorage.setItem(TOKEN_KEY, t); } catch {}
}
export function clearAdminToken(): void {
  try { localStorage.removeItem(TOKEN_KEY); } catch {}
}
/** لروابط صفحات الأدمن التي تُفتح مباشرة (الفاتورة/الإيصال): يمرّر التوكن عندما لا تصل الكوكي */
export function withToken(path: string): string {
  const t = getAdminToken();
  if (!t) return path;
  return path + (path.includes('?') ? '&' : '?') + 't=' + encodeURIComponent(t);
}

/** جلب إداري موحد: يرفق الكوكي تلقائياً + توكن Bearer احتياطياً، وعند انتهاء الجلسة يُحوَّل لصفحة الدخول */
export async function adminFetch(url: string, opts: RequestInit = {}): Promise<any> {
  const token = getAdminToken();
  const res = await fetch(url, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers || {}),
    },
  });
  if (res.status === 401) {
    clearAdminToken();
    window.location.href = '/admin/login';
    throw new Error('انتهت الجلسة');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'حدث خطأ');
  return data;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      resolve(result.split(',')[1] || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function uploadImageFile(file: File): Promise<string> {
  const data = await fileToBase64(file);
  const res = await adminFetch('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({ data, mime: file.type }),
  });
  return res.url as string;
}
