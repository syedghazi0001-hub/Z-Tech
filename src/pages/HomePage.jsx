import React, { useState } from 'react';
import {
  ArrowRight, ShieldCheck, Users, Layers, Timer, Receipt, Award,
  MapPin, ChevronRight, ChevronDown, MessageSquareQuote
} from 'lucide-react';
import Hero3D from '../components/Hero3D.jsx';
import ServiceIcon from '../components/IconMap.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';

export default function HomePage({ data, navigate }) {
  const { services, areas, faqs } = data;
  const [openFaq, setOpenFaq] = useState(0);

  const featured = services.filter((s) => s.featured);
  const more = services.filter((s) => !s.featured);

  // Duplicate arrays seamlessly for infinite CSS marquee looping
  const featuredLoop = [...featured, ...featured];
  const moreLoop = [...more, ...more];

  const whyCards = [
    [ShieldCheck, 'Licensed & Insured', 'Vetted specialists following Dubai safety standards for villas, apartments, and offices.'],
    [Users, 'Experienced Team', 'Dedicated AC, plumbing, electrical, and finishing crews equipped for first-visit fixes.'],
    [Layers, 'Premium Materials', 'Durable genuine spare parts, paints, and fittings suited to Dubai climate.'],
    [Timer, 'Always On Time', 'Clear arrival windows with live WhatsApp updates on every dispatch.'],
    [Receipt, 'Fair, Upfront Pricing', 'Clear written estimate after free inspection before any work begins.'],
    [Award, '100% Satisfaction', 'Spotless cleanup and final walkthrough approval before payment.']
  ];

  return (
    <div>
      {/* 1. CLEAN FULL-BLEED HERO (Zero overlapping strip!) */}
      <Hero3D settings={data.settings} navigate={navigate} />

      {/* 2. SERVICES — DUAL-ROW CONTINUOUS MARQUEE */}
      <section id="services" className="py-16 sm:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">Complete Technical Services</h2>
            <p className="mt-2.5 text-slate-600 max-w-xl text-sm sm:text-base">
              Hover any card to pause. Click a service to view its full page or tap Book Now to schedule immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/book')}
            className="text-sm font-bold text-sky-700 inline-flex items-center gap-1.5 border-b-2 border-sky-500 pb-1 self-start sm:self-auto cursor-pointer"
          >
            Book a technician
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Row 1: Core 6 Featured Services Marquee */}
        {featured.length > 0 && (
          <div className="marquee-wrapper py-2">
            <div className="marquee-track gap-6 pr-6">
              {featuredLoop.map((s, idx) => (
                <article
                  key={`${s.slug}-${idx}`}
                  className="w-[300px] sm:w-[340px] shrink-0 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm card-3d flex flex-col"
                >
                  <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="aspect-[16/10] overflow-hidden bg-slate-100 photo-zoom w-full">
                    <img src={s.image_url || '/images/service-ac.jpg'} alt={s.page_title} className="w-full h-full object-cover" loading="lazy" />
                  </button>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                        <ServiceIcon name={s.icon} className="w-4 h-4" />
                      </div>
                      <h3 className="font-display font-bold text-base text-[#0C1B33] truncate">
                        <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-left hover:text-sky-600">
                          {s.name}
                        </button>
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">{s.short_desc}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-xs font-bold text-sky-700 inline-flex items-center gap-1 hover:text-sky-900">
                        Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}`)} className="btn-primary-3d px-4 py-1.5 rounded-lg font-bold text-xs cursor-pointer">
                        Book Now
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Row 2: 10 Specialist Services Opposite-Direction Marquee */}
        {more.length > 0 && (
          <div className="marquee-wrapper mt-6 py-2">
            <div className="marquee-track-reverse gap-4 pr-4">
              {moreLoop.map((s, idx) => (
                <article
                  key={`${s.slug}-m-${idx}`}
                  className="w-[240px] sm:w-[260px] shrink-0 bg-[#F4F7FB] hover:bg-white rounded-2xl border border-slate-200 p-4 card-3d flex flex-col"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-[#0C1B33] text-sky-300 flex items-center justify-center shrink-0">
                      <ServiceIcon name={s.icon} className="w-4 h-4" />
                    </div>
                    <h4 className="font-display font-bold text-sm text-[#0C1B33] truncate">{s.name}</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 flex-1">{s.short_desc}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}`)}
                    className="mt-3 w-full h-9 rounded-lg border border-slate-300 bg-white hover:bg-[#0C1B33] hover:text-white text-xs font-bold text-[#0C1B33] transition-colors cursor-pointer"
                  >
                    Book Now
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. WHY CHOOSE US */}
      <section id="why-us" className="py-16 sm:py-24 bg-[#0C1B33] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(to right, #38BDF8 1px, transparent 1px), linear-gradient(to bottom, #38BDF8 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white">Why Dubai Homeowners Choose Us</h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base">Clean workmanship, clear pricing, and accountable crews on every visit.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyCards.map(([Icon, title, desc]) => (
              <div key={title} className="bg-white/5 border border-white/10 rounded-2xl p-6 card-3d">
                <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-300 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-lg text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">How It Works</h2>
            <p className="mt-2.5 text-slate-600 text-sm sm:text-base">Simple 3-step booking with zero advance payment required.</p>
          </div>
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
            <svg className="hidden md:block absolute top-11 left-[18%] right-[18%] w-[64%] h-4 pointer-events-none" viewBox="0 0 600 20" fill="none">
              <line x1="0" y1="10" x2="600" y2="10" stroke="#0EA5E9" strokeWidth="2.5" className="dash-flow" />
            </svg>
            {[
              ['01', 'Message on WhatsApp', 'Share the issue and your Dubai location — our desk responds fast.', 'bg-[#0C1B33] text-sky-300'],
              ['02', 'Free Site Visit & Quote', 'Our technician inspects for free and provides a clear written price.', 'bg-sky-500 text-white'],
              ['03', 'Work Done, Pay After', 'We finish cleanly, test everything with you, and collect payment after approval.', 'bg-[#0C1B33] text-teal-300']
            ].map(([num, title, desc, color]) => (
              <div key={num} className="relative bg-white rounded-2xl p-7 border border-slate-200 shadow-sm text-center card-3d">
                <div className={`w-16 h-16 mx-auto rounded-2xl font-display font-extrabold text-2xl flex items-center justify-center shadow-lg mb-5 ${color}`}>{num}</div>
                <h3 className="font-display font-bold text-xl text-[#0C1B33]">{title}</h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. AREAS */}
      <section id="areas" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">Areas We Serve in Dubai</h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">Click any community for its dedicated local SEO page and instant booking.</p>
            <div className="mt-6 rounded-2xl overflow-hidden border border-slate-200 shadow-md photo-zoom">
              <img src="/images/dubai-marina.jpg" alt="Dubai Marina waterfront" className="w-full h-56 object-cover" />
            </div>
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {areas.map((a) => (
              <button key={a.slug} type="button" onClick={() => navigate(`/area/${a.slug}`)} className="group bg-[#F4F7FB] hover:bg-[#0C1B33] border border-slate-200 hover:border-[#0C1B33] rounded-xl px-4 py-4 flex items-center justify-between gap-2 card-3d text-left cursor-pointer">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-4 h-4 text-sky-600 group-hover:text-sky-300 shrink-0" />
                  <span className="font-display font-bold text-sm text-[#0C1B33] group-hover:text-white truncate">{a.name}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-300 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. GALLERY */}
      <section id="gallery" className="py-16 sm:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">Our Recent Work</h2>
            <p className="mt-2 text-slate-600 text-sm sm:text-base">Drag the Before/After slider or inspect our maintenance crews in action.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7"><BeforeAfterSlider /></div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {['/images/service-ac.jpg', '/images/service-plumbing.jpg', '/images/service-electrical.jpg', '/images/service-painting.jpg'].map((src) => (
                <div key={src} className="rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm photo-zoom aspect-[4/3] lg:aspect-auto">
                  <img src={src} alt="Dubai technical maintenance work" className="w-full h-full object-cover" loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. REVIEWS (Honest Slots Only) */}
      <section className="py-16 sm:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">Client Reviews</h2>
            <p className="mt-2 text-slate-600 text-sm sm:text-base">Reserved slots for verified Google Business Profile reviews — zero fake ratings.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 min-h-[165px] flex flex-col justify-between">
                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <MessageSquareQuote className="w-4 h-4" />
                  Verified Review Slot 0{n}
                </div>
                <p className="mt-4 text-sm text-slate-500">Live verified reviews connect here after Google Business Profile launch.</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="py-16 sm:py-24 bg-[#F4F7FB]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">Frequently Asked Questions</h2>
            <p className="mt-2.5 text-slate-600 text-sm sm:text-base">Clear SEO/AEO/GEO structured answers on pricing, dispatch, and warranty.</p>
          </div>
          <div className="space-y-3.5">
            {faqs.map((f, i) => (
              <div key={f.id || i} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#0C1B33]">
                  <span>{f.question}</span>
                  <ChevronDown className={`w-5 h-5 text-sky-600 shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === i && <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">{f.answer}</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CLEAN CTA BAND -> /book */}
      <section className="py-16 bg-[#0C1B33] text-white text-center px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl">Ready to book your free site visit?</h2>
          <p className="mt-3 text-slate-300 text-sm sm:text-base">Open our booking page to choose your service, share your Dubai location, and confirm on WhatsApp.</p>
          <button
            type="button"
            onClick={() => navigate('/book')}
            className="mt-7 px-8 h-13 py-3.5 rounded-full bg-white text-[#0C1B33] font-bold text-sm sm:text-base shadow-xl hover:bg-sky-50 transition-colors cursor-pointer"
          >
            Go to Booking Page
          </button>
        </div>
      </section>
    </div>
  );
}
