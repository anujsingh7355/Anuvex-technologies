import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/utils';

interface FloatingWhatsAppProps {
  whatsappNumber?: string;
  companyName?: string;
}

export function FloatingWhatsApp({
  whatsappNumber,
  companyName = 'Anuvex Technologies',
}: FloatingWhatsAppProps) {
  const url = buildWhatsAppUrl(
    whatsappNumber || '',
    `Hello ${companyName}, I would like to discuss a project inquiry.`
  );

  if (!url) {
    return null;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-emerald-900/30 ring-1 ring-white/20 transition-all duration-200 hover:scale-105 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
