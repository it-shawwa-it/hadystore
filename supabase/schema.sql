-- ============================================================
-- الهادي ستور (Al Hadi Store) — مخطط قاعدة بيانات Supabase
-- الصقه بالكامل في Supabase: SQL Editor ثم Run
-- ملاحظة: التطبيق يتصل مباشرة عبر DATABASE_URL (postgres-js/Drizzle)
-- فيتجاوز RLS من السيرفر، والسياسات التالية لحماية أي وصول anon.
-- ============================================================

-- الأنواع
CREATE TYPE order_status AS ENUM ('new','confirmed','preparing','shipped','delivered','cancelled');
CREATE TYPE payment_method AS ENUM ('cod','vodafone');

-- الأقسام
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- المنتجات
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  price INTEGER NOT NULL,
  old_price INTEGER,
  stock INTEGER NOT NULL DEFAULT 0,
  description TEXT DEFAULT '',
  sizes TEXT[] DEFAULT '{}',
  colors TEXT[] DEFAULT '{}',
  sku TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- صور المنتجات (مرتبة بـ sort_order)
CREATE TABLE product_images (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- الوسائط: إيصالات الدفع وصور احتياطية (عند عدم ضبط Supabase Storage)
CREATE TABLE media (
  id SERIAL PRIMARY KEY,
  data TEXT NOT NULL DEFAULT '',
  mime TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'image',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- الطلبات
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  governorate TEXT NOT NULL,
  address TEXT NOT NULL,
  notes TEXT DEFAULT '',
  subtotal INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  shipping INTEGER NOT NULL,
  total INTEGER NOT NULL,
  payment_method payment_method NOT NULL,
  sender_phone TEXT,
  receipt_media_id INTEGER REFERENCES media(id),
  coupon_code TEXT,
  status order_status NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- بنود الطلب
CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER,
  product_name TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  size TEXT,
  color TEXT
);

-- كوبونات الخصم
CREATE TABLE coupons (
  id SERIAL PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  value INTEGER NOT NULL,
  min_order INTEGER NOT NULL DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- إعدادات المتجر (مفاتيح مثل whatsapp_number / vodafone_number / shipping:القاهرة)
CREATE TABLE store_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- حسابات المدير
CREATE TABLE admins (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- روابط تعيين كلمة المرور (تُنشأ من لوحة التحكم، صالحة ساعة واحدة)
CREATE TABLE password_reset_tokens (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- آراء العملاء
CREATE TABLE testimonials (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- المشتركون في النشرة البريدية
CREATE TABLE subscribers (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- تقييمات العملاء على المنتجات (تظهر بعد اعتماد الإدارة)
CREATE TABLE product_reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  rating INTEGER NOT NULL,
  text TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- رسائل نموذج «تواصل معنا»
CREATE TABLE messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- فهارس
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_product_images_product ON product_images(product_id, sort_order);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_phone ON orders(phone);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- دالة مساعدة لخصم المخزون (التطبيق ينفذ نفس العملية من السيرفر أيضاً)
CREATE OR REPLACE FUNCTION decrement_product_stock(p_product_id INTEGER, p_qty INTEGER)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE products
  SET stock = stock - p_qty, updated_at = now()
  WHERE id = p_product_id AND stock >= p_qty;
END;
$$;

-- ============================================================
-- RLS — حماية الصفوف
-- ============================================================
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;

-- قراءة عامة للواجهة (المنتجات والأقسام والإعدادات والآراء الظاهرة)
CREATE POLICY "public read categories" ON categories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public read active products" ON products FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "public read product images" ON product_images FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public read active testimonials" ON testimonials FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "public read settings" ON store_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "public read active coupons" ON coupons FOR SELECT TO anon, authenticated USING (is_active = true);

-- النشرة البريدية: إدخال فقط للزوار
CREATE POLICY "anon insert subscribers" ON subscribers FOR INSERT TO anon, authenticated WITH CHECK (true);

-- الطلبات والإيصالات والمديرون: لا وصول anon إطلاقاً (السيرفر يتصل بـ DATABASE_URL ويتجاوز RLS)

-- ============================================================
-- Storage Buckets
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true),
       ('receipts', 'receipts', false)
ON CONFLICT (id) DO NOTHING;

-- صور المنتجات: قراءة عامة، والكتابة للمستخدمين المسجلين (التطبيق يستخدم Service Role)
CREATE POLICY "public read product images bucket"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'product-images');

CREATE POLICY "authenticated write product images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "authenticated update product images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images');

CREATE POLICY "authenticated delete product images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'product-images');

-- الإيصالات: bucket خاص — لا قراءة عامة إطلاقاً، والقراءة الإدارية عبر روابط موقعة من السيرفر
CREATE POLICY "authenticated read receipts"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'receipts');


-- ============================================================
-- Migration للمشاريع المنشأة قبل إضافة روابط تعيين كلمة المرور:
-- نفّذ الكتلة التالية فقط في SQL Editor (آمنة للتكرار):
-- ============================================================
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE password_reset_tokens ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- Migration: جدول رسائل «تواصل معنا» (آمنة للتكرار على المشاريع القائمة)
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- Migration: جدول تقييمات المنتجات (آمنة للتكرار على المشاريع القائمة)
-- ============================================================
CREATE TABLE IF NOT EXISTS product_reviews (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  rating INTEGER NOT NULL,
  text TEXT NOT NULL,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE product_reviews ENABLE ROW LEVEL SECURITY;
