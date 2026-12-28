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
  'hero_title',
  'hero_subtitle',
  'hero_image',
  'promo_text',
  'free_shipping_threshold',
] as const;

export type SettingsKey = (typeof SETTINGS_KEYS)[number];

export const DEFAULT_SETTINGS: Record<string, string> = {
  // تُضبط من لوحة التحكم (/admin/settings) — لا توجد أرقام وهمية جاهزة
  whatsapp_number: '',
  vodafone_number: '',
  store_name: 'الهادي ستور',
  store_email: '',
  store_phone: '',
  store_address: '',
  hero_title: 'كل ما يحتاجه بيتك في مكان واحد',
  hero_subtitle: 'مفروشات وملابس وأدوات منزلية بجودة عالية وأسعار منافسة — توصيل لجميع المحافظات',
  hero_image: '',
  promo_text: 'خصم 10% على أول طلب بكود HADI10',
  free_shipping_threshold: '0',
};
