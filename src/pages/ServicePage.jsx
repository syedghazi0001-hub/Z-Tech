import React, { useState } from 'react';
import { ArrowLeft, MessageCircle, CheckCircle2, Tag, AlertCircle, ChevronDown, MapPin } from 'lucide-react';
import { buildWaLink } from '../lib/api.js';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import BookingForm from '../components/BookingForm.jsx';

export default function ServicePage({ service, services = [], areas = [], settings = {}, navigate }) {
  const [openFaq, setOpenFaq] = useState(0);
  if (!service) return null;
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need *${service.name}* in Dubai. Please share a free site visit slot.`);

  return (
    <div className="bg-white overflow-x-clip">
      <section className="relative bg-gradient-to-br from-[#071326] via-[#0C1B33] to-[#0E3A5F] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 hover:text-white mb-6 cursor-pointer">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal variant="left" className="lg:col-span-7">
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[54px] leading-[1.06]">{service.page_title}</h1>
              <p className="mt-4 text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed">{service.short_desc}</p>
              <div className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-500/20 border border-sky-400/35 text-sm font-bold text-sky-200">
                <Tag className="w-4 h-4" />
                Starting price: {service.price_note}
              </div>
              <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
                <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d px-7 py-4 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp {service.name}
                </a>
                <div className="relative">
                  <span className="animate-radiate absolute inset-0 rounded-full pointer-events-none" />
                  <button type="button" onClick={() => navigate(`/book?service=${encodeURIComponent(service.name)}&category=${encodeURIComponent(service.category_slug || '')}`)} className="relative btn-talk w-full px-7 py-4 rounded-full bg-white text-[#0C1B33] font-extrabold text-sm hover:bg-sky-50 shadow-xl cursor-pointer">
                    Book {service.name}
                  </button>
                </div>
              </div>
            </Reveal>
            <Reveal variant="right" className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-white/20 shadow-2xl relative group">
                <img src={service.image_url || '/images/service-ac.jpg'} alt={service.page_title} className="w-full aspect-[4/3] object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-12">
            {/* Highlighted Common Issues Block */}
            <Reveal variant="up">
              <div className="mb-5"><SectionHeading>Common Issues We Solve</SectionHeading></div>
              <div className="bg-white rounded-3xl p-6 sm:p-8 border-l-4 border-sky-500 shadow-md flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <p className="text-[#0C1B33] text-sm sm:text-base font-medium leading-relaxed">{service.problem_desc}</p>
              </div>
            </Reveal>

            {service.included?.length > 0 && (
              <Reveal variant="up">
                <div className="mb-5"><SectionHeading>What's Included</SectionHeading></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {service.included.map((item) => (
                    <div key={item} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:border-sky-400 transition-colors flex items-start gap-3 card-3d">
                      <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
                      <span className="text-sm font-semibold text-[#0C1B33]">{item}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}

            {service.faqs?.length > 0 && (
              <Reveal variant="up">
                <div className="mb-5"><SectionHeading>{service.name} FAQs</SectionHeading></div>
                <div className="space-y-3">
                  {service.faqs.map(([q, a], idx) => (
                    <div key={q} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                      <button type="button" onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)} className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#0C1B33] cursor-pointer">
                        <span>{q}</span>
                        <ChevronDown className={`w-5 h-5 text-sky-600 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                      </button>
                      {openFaq === idx && <div className="px-6 pb-5 text-sm text-slate-600">{a}</div>}
                    </div>
                  ))}
                </div>
              </Reveal>
            )}
          </div>

          <Reveal variant="right" className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 self-start">
            <div className="form-3d bg-white rounded-3xl p-5 sm:p-6">
              <div className="mb-4">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 text-[10px] font-extrabold uppercase tracking-wider mb-2">
                  Instant Booking
                </span>
                <h3 className="font-display font-extrabold text-lg text-[#0C1B33] leading-snug">
                  Book {service.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Free inspection & written quote across Dubai.</p>
              </div>
              <BookingForm
                services={services.length ? services : [service]}
                areas={areas}
                prefillService={service.name}
                navigate={navigate}
              />
            </div>

            <div className="p-6 rounded-3xl bg-[#0C1B33] text-white shadow-xl">
              <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-sky-400" />
                Available Across Dubai
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {areas.map((a) => (
                  <button
                    key={a.slug}
                    type="button"
                    onClick={() => navigate(`/area/${a.slug}`)}
                    className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-sky-500 text-xs font-semibold text-white transition-colors text-left cursor-pointer"
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
