'use client';

import { useFavorites, type FavoriteItem } from '@/lib/favorites';
import { useToast } from '@/lib/toast';

export default function FavoriteButton({ product }: { product: FavoriteItem }) {
  const { has, toggle } = useFavorites();
  const toast = useToast();
  const active = has(product.id);

  const onClick = () => {
    const added = toggle(product);
    // toggle يعيد القيمة بناءً على الحالة قبل التحديث — نتحقق من الحالة الحالية للرسالة الصحيحة
    toast(active ? 'تمت الإزالة من المفضلة' : 'أُضيف إلى المفضلة ❤️');
    void added;
  };

  return (
    <button type="button" className={`btn ${active ? 'btn-primary' : 'btn-ghost'}`} onClick={onClick} aria-pressed={active}>
      {active ? '❤️ في المفضلة' : '🤍 أضف للمفضلة'}
    </button>
  );
}
