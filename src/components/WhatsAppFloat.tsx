import WhatsAppIcon from './WhatsAppIcon';
import { whatsappLink } from '@/lib/whatsapp';

export default function WhatsAppFloat({ number }: { number?: string }) {
  if (!number) return null;
  const href = whatsappLink(number, 'مرحباً الهادي ستور، أريد الاستفسار عن منتج');
  return (
    <a className="wa-float" href={href} target="_blank" rel="noreferrer" aria-label="تواصل عبر واتساب">
      <WhatsAppIcon size={30} />
    </a>
  );
}
