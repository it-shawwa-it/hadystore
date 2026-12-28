'use client';

import { useState } from 'react';
import { useToast } from '@/lib/toast';
import { whatsappLink } from '@/lib/whatsapp';
import WhatsAppIcon from '@/components/WhatsAppIcon';

export default function ContactForm({ whatsappNumber }: { whatsappNumber?: string }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatsappNumber) {
      toast('رقم واتساب المتجر غير مضبوط حالياً', 'error');
      return;
    }
    const msg = [`رسالة من موقع الهادي ستور`, `الاسم: ${name}`, `الهاتف: ${phone}`, `الرسالة: ${message}`].join('\n');
    window.open(whatsappLink(whatsappNumber, msg), '_blank');
    toast('سيتم فتح واتساب لإرسال رسالتك');
  };

  return (
    <form onSubmit={submit}>
      <div className="form-row">
        <div className="form-group">
          <label>الاسم *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>رقم الهاتف *</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" required />
        </div>
      </div>
      <div className="form-group">
        <label>رسالتك *</label>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} required placeholder="اكتب استفسارك هنا..." />
      </div>
      <button className="btn btn-whatsapp" type="submit">
        <WhatsAppIcon size={20} /> إرسال عبر واتساب
      </button>
    </form>
  );
}
