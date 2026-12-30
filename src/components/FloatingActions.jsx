import React, { useEffect, useState } from 'react';
import { MessageCircle, ArrowUp, ShieldCheck } from 'lucide-react';
import { buildWaLink } from '../lib/api.js';

export default function FloatingActions({ settings, navigate }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const waHref = buildWaLink(
    settings.whatsapp_raw,
    `Hello ${settings.company_name}, I need maintenance service in Dubai.`
  );

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col items-end gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="hidden md:flex w-10 h-10 rounded-full bg-[#0C1B33] hover:bg-sky-600 text-white shadow-xl items-center justify-center transition-all hover:-translate-y-0.5 micro-press focus-ring cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* Small Floating Annual Maintenance (AMC) Button */}
      <button
        type="button"
        onClick={() => navigate('/amc')}
        className="h-9 px-3.5 rounded-full bg-[#0C1B33] hover:bg-sky-600 text-white border border-white/20 shadow-[0_8px_22px_rgba(12,27,51,0.38)] inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide transition-all hover:-translate-y-0.5 micro-press focus-ring cursor-pointer"
        title="Annual Maintenance Plans"
      >
        <ShieldCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />
        <span>Annual Plans</span>
      </button>

      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="hidden md:flex w-14 h-14 rounded-full bg-gradient-to-br from-emerald-400 to-green-600 hover:scale-105 text-white shadow-[0_10px_28px_rgba(22,163,74,0.45)] items-center justify-center transition-transform micro-press focus-ring"
      >
        <MessageCircle className="w-7 h-7" />
      </a>
    </div>
  );
}
