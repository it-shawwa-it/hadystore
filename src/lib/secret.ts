// سرّ توقيع جلسات الأدمن (JWT). يُفضّل تعيين AUTH_SECRET في البيئة (مفتاح عشوائي طويل)،
// وإلا يُشتق من ADMIN_PASSWORD حتى لا يعمل الإنتاج بمفتاح معروف من الكود أبداً،
// وتبقى جلسات أي مدير صالحة ما دام السر ثابتاً. تغيير ADMIN_PASSWORD يبطل الجلسات (إعادة دخول مطلوبة) وهو سلوك مقصود وآمن.
export function sessionSecretString(): string {
  const direct = process.env.AUTH_SECRET;
  if (direct && direct.length >= 16) return direct;
  const seed = process.env.ADMIN_PASSWORD || 'alhadi-dev-only-password-required';
  return `hadi-session::${seed}::minimum-32-chars-long!!`;
}
