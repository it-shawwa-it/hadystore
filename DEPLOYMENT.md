# نشر متجر الهادي ستور — خطوات بالترتيب

## 1) إنشاء مشروع Supabase وقاعدة البيانات
1. ادخل `supabase.com` وأنشئ مشروعاً جديداً (اختر منطقة قريبة مثل `eu-central-1`).
2. من القائمة اليسرى اختر **SQL Editor** → **New query**.
3. الصق كامل محتوى ملف `supabase/schema.sql` ثم اضغط **Run**. سيتم إنشاء الجداول (products، categories، orders، order_items، coupons، store_settings، admins، media، testimonials، subscribers) + سياسات RLS + الـ Storage Buckets (`product-images` عام للصور، و`receipts` خاص للإيصالات).
4. من **Project Settings → Database → Connection string (URI)** انسخ رابط الاتصال بصيغة **Pooler** واستبدل كلمة المرور وأضف `?sslmode=require` في النهاية. هذا الرابط هو قيمة `DATABASE_URL`.

> بديل عن الخطوة 3: شغّل `npm run db:push` محلياً مع ضبط `DATABASE_URL` وسيُنشئ Drizzle الجداول من `src/db/schema.ts` — لكن الـ Buckets وسياسات Storage تتم فقط عبر ملف SQL.

## 2) متغيرات البيئة (.env)
انسخ `.env.example` إلى `.env` (محلياً) أو أضف نفس المتغيرات في Vercel:

```env
DATABASE_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres?sslmode=require"
AUTH_SECRET="نص عشوائي طويل — ولّده بأمر: openssl rand -hex 32"
ADMIN_EMAIL="admin@your-domain.com"
ADMIN_PASSWORD="كلمة مرور قوية من اختيارك"
NEXT_PUBLIC_SITE_URL="https://your-domain.com"
NEXT_PUBLIC_SUPABASE_URL="https://xxxx.supabase.co"
SUPABASE_URL="https://xxxx.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ... من Project Settings → API"
```

- `DATABASE_URL` و`AUTH_SECRET` إلزاميان في الإنتاج.
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: يُنشأ حساب المدير بهما مرة واحدة عند أول تشغيل للموقع. غيّر كلمة المرور لاحقاً من `/admin/settings` (قسم تغيير كلمة المرور) — ولا تعتمد على أي قيمة افتراضية.
- `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`: تفعّل رفع الصور والإيصالات إلى Supabase Storage عبر `src/lib/storage.ts`. بدونها يحفظ التطبيق الصور في جدول `media` ويعرضها من `/api/media/[id]` (تعمل فوراً لكنها أقل كفاءة، والإيصالات تظل محمية ولا يقرأها إلا الأدمن).
- تأكد أن ملف `.env` موجود في `.gitignore` (موجود أصلاً في المشروع) فلا ترفع المفاتيح إلى GitHub.

## 3) الرفع على Vercel
1. ارفع المشروع على GitHub: `git add . && git commit -m "Al Hadi store" && git push`.
2. ادخل `vercel.com` → **Add New → Project → Import** واختر المستودع (سيكتشف Next.js تلقائياً).
3. في قسم **Environment Variables** أضف المتغيرات الخمسة/السبعة أعلاه.
4. اضغط **Deploy** وانتظر اكتمال البناء.
5. افتح رابط الموقع مرة واحدة: عند أول طلب قاعدة بيانات سيتم بذْر البيانات الأولية تلقائياً (أقسام ومنتجات تجريبية للبدء — احذف/عدّل منها ما تشاء من لوحة التحكم، وكوبونات `HADI10` / `WELCOME100` / `MEGA20`، وأسعار شحن افتراضية لكل محافظة قابلة للتعديل).
6. ادخل `/admin` بالبريد وكلمة المرور من متغيرات البيئة، ثم من `/admin/settings` اضبط: رقم واتساب المتجر، رقم فودافون كاش، مصاريف الشحن لكل محافظة، وبيانات التواصل — تُقرأ فوراً من قاعدة البيانات في الواجهة وصفحة الدفع دون إعادة نشر. غيّر كلمة المرور من نفس الصفحة.

## 4) ربط دومين خاص
1. في Vercel: **Project → Settings → Domains → Add** واكتب دومينك (مثلاً `alhadi-store.com`).
2. في لوحة تحكم الدومين أضف:
   - سجل **A** باسم `@` بقيمة `76.76.21.21`
   - سجل **CNAME** باسم `www` بقيمة `cname.vercel-dns.com`
3. انتظر تفعيل SSL من Vercel (عادة دقائق).
4. حدّث متغير `NEXT_PUBLIC_SITE_URL` إلى `https://your-domain.com` في Vercel وأعد النشر (**Deployments → Redeploy**) حتى تكون روابط المنتجات في رسائل واتساب ووسوم Open Graph صحيحة بالدومين النهائي.

## ملاحظات تشغيل مهمة
- الطلبات تُحفظ في قاعدة البيانات أولاً برقم طلب فريد (HS-xxxxxxxx)، ثم يُخصم المخزون ويُفتح واتساب برسالة منظمة للمتجر. إيصال فودافون كاش يُرفع إلزامياً مع الطلب ولا يظهر إلا للأدمن المسجل.
- لوحة التحكم `/admin` محمية بجلسة حقيقية والـ APIs الإدارية ترد `401` لغير المسجل، وعند انتهاء الجلسة يتم التحويل لصفحة الدخول تلقائياً.
- للنسخ الاحتياطي لقاعدة البيانات استخدم ميزة **Database Backups** في Supabase (متاحة في الخطط المدفوعة) أو صدّر الجداول من **Table Editor** دورياً.

## تحديثات الإصدار الأخير (لوحة تحكم شاملة)
- **اللوجو:** ارفع شعار متجرك من `/admin/settings` (قسم هوية المتجر) — أو اتركه فارغاً ليستخدم الموقع اللوجو الافتراضي، ويظهر أيضاً كأيقونة PWA وفافيكون تلقائياً.
- **تحكم كامل بالمحتوى:** من `/admin/settings` عدّل نصوص الصفحات الثابتة (من نحن، الشحن، الاستبدال، الخصوصية، الشروط)، وبانر الرئيسية ومميزاتها وأقسامها، والسوشيال ميديا، وقوالب رسائل واتساب، وفعّل/أوقف الدفع عند الاستلام أو فودافون كاش — الكل يُطبق فوراً دون إعادة نشر.
- **صفحات إدارة جديدة:** آراء العملاء (`/admin/testimonials`)، مشتركو النشرة (`/admin/subscribers`) مع تصدير CSV، فريق العمل (`/admin/team`) لإضافة مديرين متعددين.
- **الطلبات:** فاتورة قابلة للطباعة من `/admin/orders` (زر فاتورة)، وتصدير CSV للطلبات المفّلترة.
- **وضع الصيانة:** فعّله من الإعدادات لإظهار شاشة صيانة للزوار مع بقاء اللوحة متاحة.
- **Rate Limiting:** تسجيل الدخول والطلبات والكوبونات محدودة المحاولات بالذاكرة — في بيئة متعددة النسخ على Vercel قد تختلف العتبات قليلاً بين النسخ وهو أمر مقبول أمنياً.
