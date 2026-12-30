import React from 'react';
import { ArrowLeft, MessageCircle, CheckCircle2, Tag } from 'lucide-react';
import { buildWaLink } from '../lib/api.js';

export default function ServicePage({ service, areas, settings, navigate }) {
  if (!service) return null;
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need *${service.name}* in Dubai. Please share a free site visit slot.`);

  return (
    <div>
      <section className="bg-[#0C1B33] text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-sky-200 mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">{service.page_title}</h1>
              <p className="mt-4 text-slate-200 text-base sm:text-lg max-w-2xl">{service.short_desc}</p>
              <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 border border-white/15 text-sm font-semibold text-sky-300">
                <Tag className="w-4 h-4" />
                Starting price: {service.price_note}
              </div>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d px-6 py-3.5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp {service.name}
                </a>
                <button type="button" onClick={() => { navigate('/'); setTimeout(() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' }), 100); }} className="btn-primary-3d px-6 py-3.5 rounded-xl font-bold text-sm">
                  Free Site Visit Form
                </button>
              </div>
            </div>
            <div className="lg:col-span-5">
              <img src={service.image_url || '/images/service-ac.jpg'} alt={service.page_title} className="w-full aspect-[4/3] object-cover rounded-2xl border border-white/15 shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-10">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33]">Common Issues We Solve</h2>
              <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">{service.problem_desc}</p>
            </div>
            {service.included?.length > 0 && (
              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33] mb-5">What's Included</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {service.included.map((item) => (
                    <div key={item} className="p-4 rounded-xl bg-[#F4F7FB] border border-slate-200 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <span className="text-sm font-medium text-[#0C1B33]">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {service.faqs?.length > 0 && (
              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33] mb-5">{service.name} FAQs</h2>
                <div className="space-y-3">
                  {service.faqs.map(([q, a]) => (
                    <div key={q} className="p-5 rounded-xl bg-white border border-slate-200">
                      <h3 className="font-display font-bold text-sm sm:text-base text-[#0C1B33]">{q}</h3>
                      <p className="mt-1.5 text-sm text-slate-600">{a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="p-6 rounded-2xl bg-[#F4F7FB] border border-slate-200">
              <h3 className="font-display font-bold text-lg text-[#0C1B33] mb-4">Available Across Dubai</h3>
              <div className="grid grid-cols-2 gap-2.5">
                {areas.map((a) => (
                  <button key={a.slug} type="button" onClick={() => navigate(`/area/${a.slug}`)} className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0C1B33] hover:border-sky-500 text-left">
                    {a.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
