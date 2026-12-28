import { eq } from 'drizzle-orm';
import * as schema from '@/db/schema';
import { DEFAULT_SETTINGS, GOVERNORATES } from './data';
import { hashPassword } from './auth';

let seeded = false;
let seedPromise: Promise<void> | null = null;

export function ensureSeed(db: any): Promise<void> {
  if (seeded) return Promise.resolve();
  if (!seedPromise) seedPromise = doSeed(db).then(() => {
    seeded = true;
  });
  return seedPromise;
}

async function doSeed(db: any) {
  const existing = await db.select().from(schema.categories).limit(1);
  if (existing.length > 0) return;

  const cats = [
    { name: 'مفروشات', slug: 'furniture', description: 'كنب ومراتب وستائر وديكور', sortOrder: 1 },
    { name: 'ملابس', slug: 'clothes', description: 'ملابس رجالية ونسائية وأطفال', sortOrder: 2 },
    { name: 'أدوات منزلية', slug: 'home-tools', description: 'مطبخ وأجهزة وأدوات يومية', sortOrder: 3 },
  ];
  const insertedCats = await db.insert(schema.categories).values(cats).returning();
  const catId = (slug: string) => insertedCats.find((c: any) => c.slug === slug).id;

  const products = [
    { name: 'كنبة ثلاثية قماش تركي', slug: 'sofa-3-seats', categoryId: catId('furniture'), price: 8999, oldPrice: 11999, stock: 12, description: 'كنبة مريحة بقماش تركي مقاوم للبقع، هيكل خشب زان متين، متوفرة بألوان متعددة.', sizes: ['3 مقاعد'], colors: ['رمادي', 'بيج', 'كحلي'], sku: 'FRN-001', isFeatured: true },
    { name: 'مرتبة سوبر لوكس 160×200', slug: 'mattress-160', categoryId: catId('furniture'), price: 6499, oldPrice: 7999, stock: 8, description: 'مرتبة طبية مريحة بارتفاع 25 سم، قماش قطني، ضمان 5 سنوات.', sizes: ['160×200', '180×200'], colors: ['أبيض'], sku: 'FRN-002', isFeatured: true },
    { name: 'ستارة شيفون مطرزة', slug: 'curtain-chiffon', categoryId: catId('furniture'), price: 549, oldPrice: 749, stock: 40, description: 'ستارة شيفون خفيفة تسمح بدخول الضوء، سهلة الغسيل.', sizes: ['140×260', '200×280'], colors: ['أبيض', 'أوف وايت', 'وردي'], sku: 'FRN-003' },
    { name: 'طقم ملاية قطن مصري 6 قطع', slug: 'bedsheet-set', categoryId: catId('furniture'), price: 899, oldPrice: 1199, stock: 25, description: 'طقم ملاية قطن مصري 100%، 6 قطع، ألوان ثابتة.', sizes: ['240×260'], colors: ['كحلي', 'رمادي', 'موف'], sku: 'FRN-004', isFeatured: true },
    { name: 'عباية سوداء مطرزة', slug: 'abaya-black', categoryId: catId('clothes'), price: 749, oldPrice: 999, stock: 30, description: 'عباية سوداء قماش كريب مطرزة يدوياً، مقاسات متعددة.', sizes: ['M', 'L', 'XL', 'XXL'], colors: ['أسود'], sku: 'CLT-001', isFeatured: true },
    { name: 'تيشيرت قطن رجالي', slug: 'tshirt-men', categoryId: catId('clothes'), price: 249, oldPrice: 349, stock: 100, description: 'تيشيرت قطن 100% بقصة مريحة، متوفر بألوان أساسية.', sizes: ['M', 'L', 'XL', 'XXL'], colors: ['أبيض', 'أسود', 'كحلي', 'زيتي'], sku: 'CLT-002' },
    { name: 'جاكيت شتوي مبطن', slug: 'winter-jacket', categoryId: catId('clothes'), price: 1299, oldPrice: 1699, stock: 15, description: 'جاكيت شتوي مقاوم للماء ومبطن بالفايبر، دافئ وخفيف.', sizes: ['M', 'L', 'XL'], colors: ['أسود', 'كحلي'], sku: 'CLT-003', isFeatured: true },
    { name: 'فستان سهرة', slug: 'evening-dress', categoryId: catId('clothes'), price: 1899, oldPrice: 2499, stock: 10, description: 'فستان سهرة أنيق بقصّة محتشمة وخامة فاخرة.', sizes: ['M', 'L', 'XL'], colors: ['أحمر', 'أسود', 'ذهبي'], sku: 'CLT-004' },
    { name: 'طقم حلل جرانيت 10 قطع', slug: 'granite-pots', categoryId: catId('home-tools'), price: 2199, oldPrice: 2899, stock: 20, description: 'طقم حلل جرانيت غير لاصق 10 قطع، توزيع حرارة متساوٍ.', sizes: ['10 قطع'], colors: ['أسود'], sku: 'HME-001', isFeatured: true },
    { name: 'خلاط كهربائي 600 وات', slug: 'blender-600w', categoryId: catId('home-tools'), price: 799, oldPrice: 999, stock: 35, description: 'خلاط قوي 600 وات مع مطحنة، دورق زجاج 1.5 لتر.', sizes: ['600 وات'], colors: ['أبيض', 'أسود'], sku: 'HME-002' },
    { name: 'مكنسة كهربائية 2000 وات', slug: 'vacuum-2000w', categoryId: catId('home-tools'), price: 3499, oldPrice: 4299, stock: 7, description: 'مكنسة قوية 2000 وات بكيس 4 لتر وشفط عالٍ.', sizes: ['2000 وات'], colors: ['أحمر', 'أسود'], sku: 'HME-003', isFeatured: true },
    { name: 'طقم أطباق صيني 24 قطعة', slug: 'china-set-24', categoryId: catId('home-tools'), price: 1499, oldPrice: 1899, stock: 18, description: 'طقم أطباق صيني فاخر 24 قطعة، آمن لغسالة الأطباق.', sizes: ['24 قطعة'], colors: ['أبيض', 'أوف وايت'], sku: 'HME-004' },
  ];
  const insertedProducts = await db.insert(schema.products).values(products).returning();
  for (const p of insertedProducts) {
    await db.insert(schema.productImages).values([
      { productId: p.id, url: `/placeholder.svg?text=${encodeURIComponent(p.name)}`, sortOrder: 0 },
    ]);
  }

  await db.insert(schema.coupons).values([
    { code: 'HADI10', type: 'percent', value: 10, minOrder: 0, isActive: true },
    { code: 'WELCOME100', type: 'fixed', value: 100, minOrder: 500, isActive: true },
    { code: 'MEGA20', type: 'percent', value: 20, minOrder: 2000, isActive: true },
  ]);

  await db.insert(schema.testimonials).values([
    { name: 'أحمد محمد', text: 'جودة ممتازة والتوصيل وصل في يومين. الكنبة أفضل من الصور.', rating: 5 },
    { name: 'سارة علي', text: 'تعامل راقي والمنتج مطابق للوصف. هطلب تاني أكيد.', rating: 5 },
    { name: 'محمود حسن', text: 'أسعار منافسة والخامة كويسة جداً. شكراً الهادي ستور.', rating: 4 },
  ]);

  const settingsRows: { key: string; value: string }[] = [];
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) settingsRows.push({ key: k, value: v });
  for (const g of GOVERNORATES) settingsRows.push({ key: `shipping:${g.name}`, value: String(g.shipping) });
  await db.insert(schema.storeSettings).values(settingsRows);

  const email = process.env.ADMIN_EMAIL || 'admin@alhadi-store.com';
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
  await db.insert(schema.admins).values({ email, passwordHash: hashPassword(password) });
}
