import { useState } from 'react';
import { Clock, MapPin, MessageCircle, Send } from 'lucide-react';
import { contactMessageSchema } from '../../shared/schemas.ts';
import { api } from '../lib/api.ts';
import { buildWhatsAppOrderUrl } from '../lib/whatsapp.ts';
import { useStore } from '../contexts/StoreContext.tsx';
import { Button } from '../components/Button.tsx';

export function ContactPage() {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      phone_or_email: phoneOrEmail.trim(),
      subject: subject.trim(),
      message: message.trim(),
    };

    const parsed = contactMessageSchema.safeParse(payload);
    if (!parsed.success) {
      showToast(parsed.error.issues[0]?.message || 'Please complete all fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.sendContactMessage(payload);
      setSentMessage(res.message);
      setName('');
      setPhoneOrEmail('');
      setSubject('');
      setMessage('');
      showToast('Message sent to our Dhaka kitchen!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-12">
      <div className="border-b border-[#E8DCC4] pb-6">
        <p className="text-xs font-semibold text-[#B23B15]">ঠিকানা ও যোগাযোগ</p>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#301102]">
          Contact Our Dhaka Kitchen
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#51443E] max-w-2xl">
          Questions about corporate Eid hampers, wedding gift boxes, or delivery outside Dhaka? Reach out directly.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-md border border-[#E8DCC4] bg-white p-6 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-[#4A2511] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#301102]">
                  Dhaka Cellar &amp; Dispatch
                </h2>
                <p className="mt-1 text-sm text-[#51443E]">
                  House 14, Road 6, Dhanmondi, Dhaka 1205, Bangladesh
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-3 border-t border-[#E8DCC4]">
              <Clock className="h-5 w-5 text-[#4A2511] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-serif text-base font-semibold text-[#301102]">
                  Kitchen Hours
                </h3>
                <p className="mt-0.5 text-sm text-[#51443E]">
                  Saturday – Thursday: 9:00 AM to 8:00 PM
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E8DCC4]">
              <a
                href={buildWhatsAppOrderUrl({
                  customMessage: 'Assalamu Alaikum! I have a question for The Pickle Story kitchen.',
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#1E5E3A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#174B2E] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Chat Directly on WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-md border border-[#E8DCC4] bg-white p-6 sm:p-8 shadow-warm">
          <h2 className="font-serif text-2xl font-semibold text-[#301102]">
            Send Us a Message
          </h2>

          {sentMessage && (
            <div className="mt-4 rounded-sm border border-[#556B2F]/40 bg-[#556B2F]/10 px-4 py-3 text-sm font-medium text-[#394D14]">
              {sentMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-[#51443E]">Your Name *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tanvir Hossain"
                  className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-[#51443E]">Phone or Email *</span>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="017XXXXXXXX or email"
                  className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Subject *</span>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Custom Eid Gift Hamper Inquiry"
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-[#51443E]">Message *</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you are looking for..."
                className="mt-1 w-full rounded-sm border border-[#E8DCC4] bg-[#FAF5EB] px-3.5 py-2.5 text-sm"
              />
            </label>

            <Button type="submit" size="lg" isLoading={submitting}>
              <Send className="h-4 w-4" />
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
