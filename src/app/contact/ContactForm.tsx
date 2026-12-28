'use client';

import { useState } from 'react';
import { useToast } from '@/lib/toast';
import { whatsappLink } from '@/lib/whatsapp';
import WhatsAppIcon from '@/components/WhatsAppIcon';

export default function ContactForm({ whatsappNumber }: { whatsappNumber?: string }) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, subject, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'تعذّر إرسال الرسالة');
      toast('تم إرسال رسالتك بنجاح — سنرد عليك قريباً');
      setSent(true);
      setName('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      toast(err.message || 'تعذّر الاتصال — حاول مرة أخرى', 'error');
    }
    setSending(false);
  };

  const openWhatsApp = () => {
    if (!whatsappNumber) return;
    const msg = ['رسالة من موقع الهادي ستور', `الاسم: ${name}`, `الهاتف: ${phone}`, ...(subject ? [`الموضوع: ${subject}`] : []), `الرسالة: ${message}`].join('\n');
    window.open(whatsappLink(whatsappNumber, msg), '_blank');
  };

  return (
    <form onSubmit={submit}>
      {sent && (
        <div className="alert alert-success" style={{ marginBottom: 16 }}>
          ✅ وصلتنا رسالتك — شكراً لتواصلك مع الهادي ستور، سنرد عليك في أقرب وقت.
        </div>
      )}
      <div className="form-row">
        <div className="form-group">
          <label>الاسم *</label>
          <input value={name} onChange={(e) => { setName(e.target.value); setSent(false); }} required autoComplete="name" />
        </div>
        <div className="form-group">
          <label>رقم الهاتف *</label>
          <input value={phone} onChange={(e) => { setPhone(e.target.value); setSent(false); }} inputMode="tel" required autoComplete="tel" placeholder="01xxxxxxxxx" />
        </div>
      </div>
      <div className="form-group">
        <label>الموضوع (اختياري)</label>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="استفسار عن منتج / طلب / أخرى" />
      </div>
      <div className="form-group">
        <label>رسالتك *</label>
        <textarea value={message} onChange={(e) => { setMessage(e.target.value); setSent(false); }} rows={4} required placeholder="اكتب استفسارك هنا..." />
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button className="btn btn-primary" type="submit" disabled={sending}>
          {sending ? <><span className="spinner" /> جاري الإرسال...</> : '✉️ إرسال الرسالة'}
        </button>
        {whatsappNumber && (
          <button className="btn btn-whatsapp" type="button" onClick={openWhatsApp}>
            <WhatsAppIcon size={20} /> أو أرسل عبر واتساب مباشرة
          </button>
        )}
      </div>
    </form>
  );
}
