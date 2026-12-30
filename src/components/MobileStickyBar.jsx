import React from 'react';
import { Phone } from 'lucide-react';
import { buildWaLink } from '../lib/api.js';

function WhatsAppLogo({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.01 3C8.83 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.72A13 13 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3zm0 23.62c-2.05 0-4.06-.56-5.8-1.62l-.42-.25-3.96 1.02 1.06-3.86-.27-.44A10.56 10.56 0 0 1 5.4 16c0-5.85 4.76-10.61 10.61-10.61 5.84 0 10.6 4.76 10.6 10.61 0 5.85-4.76 10.62-10.6 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.36-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.48 4.84.77.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

export default function MobileStickyBar({ settings }) {
  const waHref = buildWaLink(
    settings.whatsapp_raw,
    `Hello ${settings.company_name || 'ZH Technical Expert'}, I need maintenance service in Dubai.`
  );

  return (
    <div className="md:hidden fixed bottom-3.5 right-3.5 z-50 flex items-center gap-2.5">
      <a
        href={`tel:+${settings.phone_raw}`}
        aria-label="Call Now"
        className="h-10 px-4 rounded-full bg-white/90 backdrop-blur-xl border border-slate-200/80 text-[#0C1B33] font-bold text-xs shadow-[0_8px_22px_rgba(12,27,51,0.18)] inline-flex items-center gap-1.5 active:scale-95 transition-transform"
      >
        <Phone className="w-3.5 h-3.5 text-sky-600" />
        <span>Call</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white shadow-[0_8px_22px_rgba(37,211,102,0.45)] flex items-center justify-center active:scale-95 transition-transform"
      >
        <WhatsAppLogo className="w-6 h-6" />
      </a>
    </div>
  );
}
