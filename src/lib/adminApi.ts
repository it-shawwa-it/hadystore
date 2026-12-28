/** جلب إداري موحد: عند انتهاء الجلسة يُحوَّل تلقائياً لصفحة الدخول */
export async function adminFetch(url: string, opts: RequestInit = {}): Promise<any> {
  const res = await fetch(url, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  if (res.status === 401) {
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
