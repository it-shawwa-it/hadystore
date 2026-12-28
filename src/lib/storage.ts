// طبقة تخزين موحدة للصور والإيصالات.
//
// وضع الإنتاج الموصى به: Supabase Storage عبر متغيري البيئة
//   SUPABASE_URL (أو NEXT_PUBLIC_SUPABASE_URL)
//   SUPABASE_SERVICE_ROLE_KEY
// مع bucket عام باسم product-images للصور، وbucket خاص receipts للإيصالات.
//
// بدون هذه المتغيرات يعمل المتجر فوراً عبر جدول media (base64) ويُعرض من
// /api/media/[id] — مناسب للتجربة المحلية، لكن Supabase Storage أفضل للإنتاج.

import { eq } from 'drizzle-orm';
import * as schema from '@/db/schema';

const IMAGE_BUCKET = 'product-images';
const RECEIPT_BUCKET = 'receipts';

export function supabaseStorageConfig(): { url: string; key: string } | null {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!url || !key) return null;
  return { url, key };
}

export function storageEnabled(): boolean {
  return supabaseStorageConfig() !== null;
}

function extFromMime(mime: string): string {
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('gif')) return 'gif';
  return 'jpg';
}

function encodePath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

function uniqueName(prefix: string, mime: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}/${Date.now()}-${rand}.${extFromMime(mime)}`;
}

async function sbUpload(bucket: string, path: string, buf: Buffer, mime: string): Promise<boolean> {
  const cfg = supabaseStorageConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(`${cfg.url}/storage/v1/object/${bucket}/${encodePath(path)}`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': mime,
        'x-upsert': 'true',
      },
      body: new Uint8Array(buf),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sbDelete(bucket: string, path: string): Promise<boolean> {
  const cfg = supabaseStorageConfig();
  if (!cfg) return false;
  try {
    const res = await fetch(`${cfg.url}/storage/v1/object/${bucket}/${encodePath(path)}`, {
      method: 'DELETE',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function sbSignedUrl(bucket: string, path: string, expiresIn = 3600): Promise<string | null> {
  const cfg = supabaseStorageConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.url}/storage/v1/sign/${bucket}/${encodePath(path)}`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ expiresIn }),
    });
    if (!res.ok) return null;
    const data: any = await res.json();
    if (!data?.signedURL) return null;
    return data.signedURL.startsWith('http') ? data.signedURL : `${cfg.url}${data.signedURL}`;
  } catch {
    return null;
  }
}

function parseStorageUrl(url: string): { bucket: string; path: string } | null {
  const m = url.match(/\/storage\/v1\/object\/(?:public\/)?([^/]+)\/(.+)$/);
  if (!m) return null;
  return { bucket: m[1], path: decodeURIComponent(m[2]) };
}

/** حفظ صورة منتج وإرجاع رابطها النهائي. */
export async function saveImage(db: any, base64: string, mime: string): Promise<string> {
  const cfg = supabaseStorageConfig();
  if (cfg) {
    const path = uniqueName('products', mime);
    const ok = await sbUpload(IMAGE_BUCKET, path, Buffer.from(base64, 'base64'), mime);
    if (ok) return `${cfg.url}/storage/v1/object/public/${bucketPath(IMAGE_BUCKET, path)}`;
  }
  const [m] = await db.insert(schema.media).values({ data: base64, mime, kind: 'image' }).returning();
  return `/api/media/${m.id}`;
}

function bucketPath(bucket: string, path: string): string {
  return `${bucket}/${encodePath(path)}`;
}

/** حفظ إيصال دفع وإرجاع معرّف الوسيط المرتبط بالطلب. */
export async function saveReceipt(db: any, base64: string, mime: string): Promise<number> {
  const cfg = supabaseStorageConfig();
  if (cfg) {
    const path = uniqueName('receipts', mime);
    const ok = await sbUpload(RECEIPT_BUCKET, path, Buffer.from(base64, 'base64'), mime);
    if (ok) {
      const [m] = await db
        .insert(schema.media)
        .values({ data: '', mime, url: '', path, kind: 'receipt' })
        .returning();
      return m.id;
    }
  }
  const [m] = await db.insert(schema.media).values({ data: base64, mime, kind: 'receipt' }).returning();
  return m.id;
}

/** رابط وصول آمن لإيصال (موقّع من Supabase أو مسار محمي محلياً). */
export async function receiptAccessUrl(row: any): Promise<string | null> {
  if (!row) return null;
  if (row.path) {
    const signed = await sbSignedUrl(RECEIPT_BUCKET, row.path);
    if (signed) return signed;
  }
  if (row.data) return `/api/media/${row.id}`;
  if (row.url) return row.url;
  return null;
}

/** حذف ملف فعلي من التخزين (Supabase Storage أو جدول media). */
export async function deleteByUrl(db: any, url: string): Promise<void> {
  if (!url) return;
  const parsed = parseStorageUrl(url);
  if (parsed) {
    await sbDelete(parsed.bucket, parsed.path);
    return;
  }
  const m = url.match(/^\/api\/media\/(\d+)/);
  if (m) {
    try {
      await db.delete(schema.media).where(eq(schema.media.id, Number(m[1])));
    } catch {}
  }
}

/** حذف سجل وسائط (وإيصال من Supabase Storage عند وجوده) — للتراجع عند فشل الطلب */
export async function deleteMediaById(db: any, id: number): Promise<void> {
  try {
    const rows = await db.select().from(schema.media).where(eq(schema.media.id, id)).limit(1);
    if (!rows.length) return;
    if (rows[0].path) await sbDelete(RECEIPT_BUCKET, rows[0].path);
    await db.delete(schema.media).where(eq(schema.media.id, id));
  } catch {}
}
