export const GOVERNORATES: { name: string; shipping: number }[] = [
  { name: 'القاهرة', shipping: 50 },
  { name: 'الجيزة', shipping: 50 },
  { name: 'القليوبية', shipping: 60 },
  { name: 'الإسكندرية', shipping: 70 },
  { name: 'البحيرة', shipping: 80 },
  { name: 'مطروح', shipping: 120 },
  { name: 'دمياط', shipping: 80 },
  { name: 'الدقهلية', shipping: 70 },
  { name: 'كفر الشيخ', shipping: 70 },
  { name: 'الغربية', shipping: 60 },
  { name: 'المنوفية', shipping: 60 },
  { name: 'الشرقية', shipping: 70 },
  { name: 'الإسماعيلية', shipping: 80 },
  { name: 'بورسعيد', shipping: 80 },
  { name: 'السويس', shipping: 80 },
  { name: 'شمال سيناء', shipping: 130 },
  { name: 'جنوب سيناء', shipping: 150 },
  { name: 'الفيوم', shipping: 80 },
  { name: 'بني سويف', shipping: 90 },
  { name: 'المنيا', shipping: 100 },
  { name: 'أسيوط', shipping: 110 },
  { name: 'سوهاج', shipping: 110 },
  { name: 'قنا', shipping: 120 },
  { name: 'الأقصر', shipping: 130 },
  { name: 'أسوان', shipping: 140 },
  { name: 'البحر الأحمر', shipping: 150 },
  { name: 'الوادي الجديد', shipping: 160 },
];

export const ORDER_STATUSES = [
  { value: 'new', label: 'جديد' },
  { value: 'confirmed', label: 'تم التأكيد' },
  { value: 'preparing', label: 'جاري التجهيز' },
  { value: 'shipped', label: 'تم الشحن' },
  { value: 'delivered', label: 'تم التوصيل' },
  { value: 'cancelled', label: 'ملغي' },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]['value'];

export function statusLabel(s: string): string {
  return ORDER_STATUSES.find((x) => x.value === s)?.label || s;
}

export const SETTINGS_KEYS = [
  'whatsapp_number',
  'vodafone_number',
  'store_name',
  'store_email',
  'store_phone',
  'store_address',
  'logo_url',
  'logo_tagline',
  'facebook_url',
  'instagram_url',
  'tiktok_url',
  'youtube_url',
  'footer_about',
  'contact_hours',
  'hero_title',
  'hero_subtitle',
  'hero_image',
  'promo_text',
  'home_features_json',
  'show_categories_section',
  'show_featured_section',
  'show_latest_section',
  'show_testimonials_section',
  'enable_cod',
  'enable_vodafone',
  'cod_instructions',
  'vodafone_instructions',
  'whatsapp_float_enabled',
  'whatsapp_general_message',
  'product_inquiry_template',
  'order_whatsapp_note',
  'order_status_whatsapp_template',
  'seo_title',
  'seo_description',
  'seo_og_image',
  'about_content',
  'faq_content',
  'shipping_intro',
  'returns_content',
  'privacy_content',
  'terms_content',
  'maintenance_mode',
  'maintenance_message',
  'free_shipping_threshold',
] as const;

export type SettingsKey = (typeof SETTINGS_KEYS)[number];

export type HomeFeature = { icon: string; title: string; desc: string };

export const DEFAULT_HOME_FEATURES: HomeFeature[] = [
  { icon: '🚚', title: 'توصيل سريع', desc: 'نوصل لجميع محافظات مصر خلال 2–5 أيام عمل' },
  { icon: '💵', title: 'الدفع عند الاستلام', desc: 'ادفع كاش عند الاستلام أو حوّل فودافون كاش' },
  { icon: '↩️', title: 'استبدال واسترجاع', desc: 'إمكانية الاستبدال والاسترجاع خلال 14 يوماً' },
  { icon: '✅', title: 'جودة مضمونة', desc: 'منتجات مختارة بعناية مع ضمان الجودة' },
];

export const FAQ_CONTENT = `## كيف أطلب من الهادي ستور؟
اختر المنتجات التي تعجبك وأضفها إلى السلة، ثم أكمل بياناتك في صفحة إتمام الطلب (الاسم، رقم الهاتف، المحافظة، العنوان) واختر طريقة الدفع. سنتصل بك هاتفياً لتأكيد الطلب قبل الشحن.

## ما طرق الدفع المتاحة؟
- الدفع عند الاستلام نقداً للمندوب
- فودافون كاش: حوّل المبلغ إلى رقم المتجر وأرفق صورة إيصال التحويل مع الطلب

## كم تستغرق مدة التوصيل؟
عادة من 2 إلى 5 أيام عمل حسب المحافظة، وستصلك حالة طلبك أولاً بأول عبر صفحة تتبع الطلب ورسائل واتساب.

## ماذا لو وصلني منتج تالف أو مختلف؟
تواصل معنا فور الاستلام عبر واتساب أو صفحة اتصل بنا وسنقوم بالاستبدال أو الاسترجاع وفق سياسة الاستبدال والاسترجاع خلال 14 يوماً.

## كيف أتتبع طلبي؟
من صفحة «تتبع طلبك» أدخل رقم الطلب ورقم الهاتف المستخدم في الطلب لعرض الحالة الحالية وتفاصيل طلبك.

## هل الشحن مجاني؟
الشحن يكون برسوم رمزية حسب المحافظة، وقد تحصل على شحن مجاني عند تجاوز قيمة طلبك الحد الذي يعلنه المتجر.
`;

const ABOUT_CONTENT = `## قصتنا
الهادي ستور هو متجرك الإلكتروني الموثوق لكل ما يحتاجه بيتك: مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة، مع توصيل لجميع محافظات مصر.

## لماذا تختارنا؟
- منتجات مختارة بعناية من أفضل الخامات والموردين.
- أسعار منافسة وعروض وخصومات مستمرة بأكواد خصم فعّالة.
- الدفع عند الاستلام أو فودافون كاش — بالطريقة التي تناسبك.
- توصيل سريع لجميع المحافظات مع إمكانية تتبع طلبك أولاً بأول.
- خدمة عملاء حقيقية عبر واتساب للاستفسارات والطلبات.

## وعدنا لك
رضاك هو هدفنا الأول، وكل منتج يصلك كما هو موصوف تماماً — وإلا استبدلناه لك فوراً.`;

const SHIPPING_INTRO = `## مدة التوصيل
- نوصل لجميع محافظات مصر خلال 2–5 أيام عمل من تأكيد الطلب.
- سيتواصل معك فريقنا هاتفياً أو عبر واتساب لتأكيد الطلب قبل الشحن.
- من فضلك تأكد من صحة رقم الهاتف والعنوان لضمان وصول طلبك بسرعة.

## مصاريف الشحن
تختلف حسب المحافظة كما هو موضح بالجدول التالي، وتُحسب تلقائياً في صفحة إتمام الطلب.`;

const RETURNS_CONTENT = `## الاستبدال
- يمكنك استبدال المنتج خلال 14 يوماً من الاستلام بحالته الأصلية وبكل ملحقاته وتغليفه.
- يُستبدل المنتج بمقاس أو لون آخر حسب التوفر، أو بمنتج آخر بنفس القيمة.

## الاسترجاع
- يمكنك طلب استرجاع المنتج خلال 14 يوماً من الاستلام.
- يُرد المبلغ بنفس طريقة الدفع: نقداً مع المندوب أو تحويل فودافون كاش.
- لا تُقبل المرتجعات في حال الاستخدام أو تلف المنتج أو فقدان ملحقاته.

## عيوب التصنيع
- في حال وجود عيب تصنيع يُستبدل المنتج فوراً أو يُرد المبلغ كاملاً، ومصاريف الشحن على المتجر.

## كيف تطلب الاستبدال أو الاسترجاع؟
تواصل معنا عبر واتساب أو صفحة تواصل معنا برقم طلبك، وسيقوم فريقنا بترتيب الاستلام معك.`;

const PRIVACY_CONTENT = `## البيانات التي نجمعها
- بيانات الطلب: الاسم ورقم الهاتف والمحافظة والعنوان التفصيلي.
- صورة إيصال فودافون كاش عند اختيار الدفع الإلكتروني.
- البريد الإلكتروني عند الاشتراك في النشرة البريدية.

## كيف نستخدم بياناتك؟
- تنفيذ طلبك وتوصيله والتواصل معك بشأن حالته.
- تحسين تجربة التسوق والعروض التي نقدمها لك.

## حماية بياناتك
- لا نبيع بياناتك ولا نشاركها مع أي طرف ثالث لأغراض تسويقية.
- إيصالات الدفع محمية ولا يطلع عليها إلا فريق المتجر المختص.
- بيانات لوحة التحكم محمية بكلمات مرور مشفرة وجلسات آمنة.

## حقوقك
يمكنك طلب تعديل أو حذف بياناتك الشخصية في أي وقت بالتواصل معنا عبر واتساب أو صفحة تواصل معنا.`;

const TERMS_CONTENT = `## استخدامك للموقع
- باستخدامك هذا الموقع فأنت توافق على الالتزام بهذه الشروط والأحكام.
- المعلومات والأسعار المعروضة قابلة للتحديث في أي وقت دون إشعار مسبق.

## الأسعار والدفع
- جميع الأسعار بالجنيه المصري وتشمل ضريبة القيمة المضافة ما لم يُذكر خلاف ذلك.
- نوفر الدفع عند الاستلام أو التحويل عبر فودافون كاش.
- يتم تأكيد الطلب فقط بعد حفظه وإرسال تفاصيله عبر واتساب.

## الطلبات والتوصيل
- التوصيل متاح لجميع محافظات مصر خلال 2–5 أيام عمل.
- من حق المتجر إلغاء أي طلب في حال تعذر التوصيل أو وجود بيانات غير صحيحة.

## التواصل
للاستفسارات حول هذه الشروط تواصل معنا عبر صفحة تواصل معنا.`;

export const DEFAULT_SETTINGS: Record<string, string> = {
  // تُضبط من لوحة التحكم (/admin/settings) — لا توجد أرقام وهمية جاهزة
  whatsapp_number: '',
  vodafone_number: '',
  store_name: 'الهادي ستور',
  store_email: '',
  store_phone: '',
  store_address: '',
  logo_url: '',
  logo_tagline: 'AL HADI STORE',
  facebook_url: '',
  instagram_url: '',
  tiktok_url: '',
  youtube_url: '',
  footer_about: 'متجرك الموثوق للمفروشات والملابس والأدوات المنزلية — جودة عالية وأسعار منافسة وتوصيل لجميع المحافظات.',
  contact_hours: 'خدمة العملاء متاحة يومياً من 9 صباحاً حتى 11 مساءً.',
  hero_title: 'كل ما يحتاجه بيتك في مكان واحد',
  hero_subtitle: 'مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة — توصيل لجميع المحافظات',
  hero_image: '',
  promo_text: 'خصم 10% على أول طلب بكود HADI10',
  home_features_json: JSON.stringify(DEFAULT_HOME_FEATURES),
  show_categories_section: '1',
  show_featured_section: '1',
  show_latest_section: '1',
  show_testimonials_section: '1',
  enable_cod: '1',
  enable_vodafone: '1',
  cod_instructions: 'ادفع نقداً للمندوب عند استلام طلبك',
  vodafone_instructions: 'حوّل المبلغ إلى رقم المحفظة التالي ثم ارفع صورة الإيصال',
  whatsapp_float_enabled: '1',
  whatsapp_general_message: 'مرحباً الهادي ستور، أريد الاستفسار عن منتج',
  product_inquiry_template:
    'مرحباً الهادي ستور، أريد الاستفسار عن هذا المنتج:\nالمنتج: {name}\nالسعر: {price}\nرابط المنتج: {link}',
  order_whatsapp_note: '',
  order_status_whatsapp_template: 'عميلنا العزيز، تم تحديث حالة طلبك {order} إلى: {status}. سنتواصل معك قريباً — شكراً لثقتك بالهادي ستور.',
  seo_title: '',
  seo_description: '',
  seo_og_image: '',
  about_content: ABOUT_CONTENT,
  faq_content: FAQ_CONTENT,
  shipping_intro: SHIPPING_INTRO,
  returns_content: RETURNS_CONTENT,
  privacy_content: PRIVACY_CONTENT,
  terms_content: TERMS_CONTENT,
  maintenance_mode: '0',
  maintenance_message: 'نعمل حالياً على تحديث المتجر — سنعود إليك قريباً بخدمة أفضل.',
  free_shipping_threshold: '0',
};

export function parseHomeFeatures(raw?: string | null): HomeFeature[] {
  if (!raw) return DEFAULT_HOME_FEATURES;
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return DEFAULT_HOME_FEATURES;
    const cleaned = arr
      .filter((f: any) => f && typeof f.title === 'string' && f.title.trim())
      .map((f: any) => ({
        icon: String(f.icon || '✅'),
        title: String(f.title),
        desc: String(f.desc || ''),
      }));
    return cleaned.length ? cleaned : DEFAULT_HOME_FEATURES;
  } catch {
    return DEFAULT_HOME_FEATURES;
  }
}

