import React from 'react';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import ServiceIcon from '../components/IconMap.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { buildWaLink } from '../lib/api.js';

export default function AreaPage({ area, services, settings, navigate }) {
  if (!area) return null;
  const featured = services.filter((s) => s.featured);
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need maintenance service in *${area.name}*, Dubai.`);

  return (
    <div className="overflow-x-clip">
      <section className="relative bg-[#0C1B33] text-white py-16 sm:py-24 overflow-hidden">
        <img src="/images/dubai-marina.jpg" alt={area.name} className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071326] via-[#0C1B33]/88 to-[#0E3A5F]/75" />
        <Reveal variant="left" className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-white mb-6 cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl max-w-3xl leading-tight">{area.showcase_title}</h1>
          <p className="mt-4 text-slate-200 text-base sm:text-lg max-w-2xl">{area.note}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d px-7 py-3.5 rounded-full font-bold text-sm inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              Book in {area.name}
            </a>
            <button type="button" onClick={() => navigate(`/book?area=${encodeURIComponent(area.name)}`)} className="px-7 py-3.5 rounded-full bg-white text-[#0C1B33] font-bold text-sm hover:bg-sky-50 cursor-pointer">
              Booking Form
            </button>
          </div>
        </Reveal>
      </section>

      <section className="py-16 sm:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10">
            <SectionHeading>Services in {area.name}</SectionHeading>
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((s, idx) => (
              <Reveal key={s.slug} variant="scale" delay={idx * 60}>
                <div className="h-full p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col card-3d">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0C1B33] to-sky-600 text-white flex items-center justify-center">
                      <ServiceIcon name={s.icon} className="w-5 h-5" />
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#0C1B33]">{s.name}</h3>
                  </div>
                  <p className="text-sm text-slate-600 flex-1 leading-relaxed">{s.short_desc}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}&area=${encodeURIComponent(area.name)}`)}
                    className="mt-5 btn-primary-3d h-11 rounded-xl font-bold text-xs cursor-pointer"
                  >
                    Book {s.name}
                  </button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
