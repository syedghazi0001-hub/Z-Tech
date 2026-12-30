import React from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import ServiceIcon from '../components/IconMap.jsx';
import { buildWaLink } from '../lib/api.js';

export default function AreaPage({ area, services, settings, navigate }) {
  if (!area) return null;
  const featured = services.filter((s) => s.featured);
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need maintenance service in *${area.name}*, Dubai.`);

  return (
    <div>
      <section className="relative bg-[#0C1B33] text-white py-14 sm:py-20 overflow-hidden">
        <img src="/images/dubai-marina.jpg" alt={area.name} className="absolute inset-0 w-full h-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071326] via-[#0C1B33]/90 to-[#0C1B33]/65" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl max-w-3xl leading-tight">{area.showcase_title}</h1>
          <p className="mt-4 text-slate-200 text-base sm:text-lg max-w-2xl">{area.note}</p>
          <div className="mt-7">
            <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d px-6 py-3.5 rounded-xl font-bold text-sm inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Book in {area.name} on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33] mb-6">Services in {area.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((s) => (
              <div key={s.slug} className="p-5 rounded-2xl bg-[#F4F7FB] border border-slate-200 flex flex-col">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-lg bg-[#0C1B33] text-sky-300 flex items-center justify-center">
                    <ServiceIcon name={s.icon} className="w-4 h-4" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0C1B33]">{s.name}</h3>
                </div>
                <p className="text-xs text-slate-600 flex-1">{s.short_desc}</p>
                <a href={buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need *${s.name}* in *${area.name}*.`)} target="_blank" rel="noreferrer" className="mt-4 btn-wa-3d h-10 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5" />
                  Book in {area.name}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
