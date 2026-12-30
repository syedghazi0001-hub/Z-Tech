import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import Logo from './Logo.jsx';
import { buildWaLink } from '../lib/api.js';

export default function MobileStickyBar({ settings, navigate }) {
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need maintenance service in Dubai.`);
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#071326]/95 backdrop-blur-md border-t border-white/15 px-3 py-2.5 flex items-center gap-2">
      <button type="button" onClick={() => navigate('/')} className="shrink-0 pr-1" aria-label="Home">
        <Logo compact />
      </button>
      <a href={`tel:+${settings.phone_raw}`} className="flex-1 h-12 rounded-xl bg-white text-[#0C1B33] font-bold text-sm inline-flex items-center justify-center gap-1.5">
        <Phone className="w-4 h-4 text-sky-600" />
        Call
      </a>
      <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d flex-1 h-12 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-1.5">
        <MessageCircle className="w-4 h-4" />
        WhatsApp
      </a>
    </div>
  );
}
