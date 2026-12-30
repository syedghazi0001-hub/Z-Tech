import React, { useState } from 'react';
import {
  ArrowRight, ShieldCheck, Users, Layers, Timer, Receipt, Award,
  MapPin, ChevronRight, ChevronDown, MessageSquareQuote, ArrowUpRight, Sparkles
} from 'lucide-react';
import Hero3D from '../components/Hero3D.jsx';
import ServiceIcon from '../components/IconMap.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

const GALLERY_ITEMS = [
  {
    id: 'renovation',
    title: 'Repainting & AC Vent Finish',
    tag: 'Before / After Comparison',
    thumb: '/images/renovation-after.jpg',
    isPair: true
  },
  {
    id: 'ac',
    title: 'Split AC Servicing & Gas Check',
    tag: 'HVAC Project',
    thumb: '/images/service-ac.jpg',
    isPair: false
  },
  {
    id: 'plumbing',
    title: 'Luxury Kitchen Piping & Mixer',
    tag: 'Plumbing Project',
    thumb: '/images/service-plumbing.jpg',
    isPair: false
  },
  {
    id: 'electrical',
    title: 'DB Board Inspection & Safety Test',
    tag: 'Electrical Project',
    thumb: '/images/service-electrical.jpg',
    isPair: false
  },
  {
    id: 'painting',
    title: 'Villa Wall Matte Emulsion Finish',
    tag: 'Painting Project',
    thumb: '/images/service-painting.jpg',
    isPair: false
  }
];

export default function HomePage({ data, navigate }) {
  const { services, areas, faqs } = data;
  const [openFaq, setOpenFaq] = useState(0);
  const [activeGallery, setActiveGallery] = useState(GALLERY_ITEMS[0]);

  const featured = services.filter((s) => s.featured);
  const more = services.filter((s) => !s.featured);
  const featuredLoop = [...featured, ...featured];

  const whyCards = [
    ['01', ShieldCheck, 'Licensed & Insured', 'Vetted specialists following Dubai safety standards for villas, apartments, and offices.'],
    ['02', Users, 'Experienced Team', 'Dedicated AC, plumbing, electrical, and finishing crews equipped for first-visit fixes.'],
    ['03', Layers, 'Premium Materials', 'Durable genuine spare parts, paints, and fittings suited to Dubai climate.'],
    ['04', Timer, 'Always On Time', 'Clear arrival windows with live WhatsApp updates on every dispatch.'],
    ['05', Receipt, 'Fair, Upfront Pricing', 'Clear written estimate after free inspection before any work begins.'],
    ['06', Award, '100% Satisfaction', 'Spotless cleanup and final walkthrough approval before payment.']
  ];

  return (
    <div className="overflow-x-clip">
      {/* 1. CLEAN FULL-BLEED HERO */}
      <Hero3D settings={data.settings} navigate={navigate} />

      {/* 2. SERVICES — SINGLE SLEEK MARQUEE + CLEAN STATIC SPECIALIST GRID */}
      <section id="services" className="py-16 sm:py-24 bg-white overflow-hidden">
        <Reveal variant="up">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeading>Complete Technical Services</SectionHeading>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="text-sm font-bold text-[#0C1B33] hover:text-sky-600 inline-flex items-center gap-1.5 border-b-2 border-sky-500 pb-1 self-start sm:self-auto cursor-pointer"
            >
              Book a technician
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </Reveal>

        {featured.length > 0 && (
          <div className="marquee-wrapper py-3">
            <div className="marquee-track gap-6 pr-6">
              {featuredLoop.map((s, idx) => (
                <article
                  key={`${s.slug}-${idx}`}
                  className="w-[300px] sm:w-[350px] shrink-0 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm card-3d flex flex-col"
                >
                  <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="aspect-[16/10] overflow-hidden bg-slate-100 photo-zoom w-full">
                    <img src={s.image_url || '/images/service-ac.jpg'} alt={s.page_title} className="w-full h-full object-cover" loading="lazy" />
                  </button>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C1B33] to-sky-700 text-sky-200 flex items-center justify-center shrink-0 shadow-sm">
                        <ServiceIcon name={s.icon} className="w-5 h-5" />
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
                        Explore
                        <ArrowUpRight className="w-3.5 h-3.5" />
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

        {/* Specialist Services — Clean Modern Static Grid (NOT marquee) */}
        {more.length > 0 && (
          <Reveal variant="scale" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mt-16 pt-12 border-t border-slate-200">
            <div className="mb-8">
              <SectionHeading>Specialist Services</SectionHeading>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {more.map((s) => (
                <article
                  key={s.slug}
                  className="group bg-[#F4F7FB] hover:bg-[#0C1B33] rounded-2xl border border-slate-200 hover:border-[#0C1B33] p-5 transition-all duration-300 card-3d flex flex-col"
                >
                  <div className="w-11 h-11 rounded-2xl bg-white group-hover:bg-sky-500 text-sky-600 group-hover:text-white border border-slate-200 group-hover:border-sky-400 flex items-center justify-center mb-4 shadow-sm transition-colors">
                    <ServiceIcon name={s.icon} className="w-5 h-5" />
                  </div>
                  <h4 className="font-display font-bold text-sm text-[#0C1B33] group-hover:text-white transition-colors">{s.name}</h4>
                  <p className="mt-1.5 text-xs text-slate-600 group-hover:text-slate-300 leading-relaxed flex-1 transition-colors">{s.short_desc}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}`)}
                    className="mt-4 w-full h-9 rounded-xl bg-white group-hover:bg-sky-400 text-[#0C1B33] text-xs font-bold border border-slate-200 group-hover:border-transparent transition-colors cursor-pointer"
                  >
                    Book Now
                  </button>
                </article>
              ))}
            </div>
          </Reveal>
        )}
      </section>

      {/* 3. WHY CHOOSE US — MODERN BENTO DARK SHOWCASE */}
      <section id="why-us" className="py-20 sm:py-28 bg-gradient-to-br from-[#071326] via-[#0C1B33] to-[#0B2542] text-white relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="left" className="mb-12">
            <SectionHeading light>Why Homeowners Choose Us</SectionHeading>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyCards.map(([num, Icon, title, desc], idx) => (
              <Reveal key={title} variant="up" delay={idx * 70}>
                <div className="group h-full bg-white/[0.06] hover:bg-white/[0.11] backdrop-blur-md border border-white/15 hover:border-sky-400/50 rounded-3xl p-7 transition-all duration-300 relative overflow-hidden card-3d">
                  <div className="absolute top-4 right-5 font-display font-extrabold text-5xl text-white/[0.06] group-hover:text-sky-400/15 transition-colors">{num}</div>
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-cyan-600 text-white flex items-center justify-center shadow-lg shadow-sky-500/25 mb-5">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-white">{title}</h3>
                  <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-14">
            <SectionHeading align="center">How It Works</SectionHeading>
          </Reveal>
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
            <svg className="hidden md:block absolute top-12 left-[18%] right-[18%] w-[64%] h-4 pointer-events-none" viewBox="0 0 600 20" fill="none">
              <line x1="0" y1="10" x2="600" y2="10" stroke="#0EA5E9" strokeWidth="2.5" className="dash-flow" />
            </svg>
            {[
              ['01', 'Message on WhatsApp', 'Share the issue and your Dubai location — our desk responds fast.', 'from-[#0C1B33] to-sky-700'],
              ['02', 'Free Site Visit & Quote', 'Our technician inspects for free and provides a clear written price.', 'from-sky-500 to-cyan-500'],
              ['03', 'Work Done, Pay After', 'We finish cleanly, test everything with you, and collect payment after approval.', 'from-[#0C1B33] to-teal-600']
            ].map(([num, title, desc, grad], idx) => (
              <Reveal key={num} variant="scale" delay={idx * 90}>
                <div className="relative bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center card-3d h-full">
                  <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${grad} text-white font-display font-extrabold text-2xl flex items-center justify-center shadow-lg mb-5`}>{num}</div>
                  <h3 className="font-display font-bold text-xl text-[#0C1B33]">{title}</h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">{desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. AREAS WE SERVE — HIGH-CONTRAST MODERN DUBAI MATRIX */}
      <section id="areas" className="relative py-20 sm:py-28 bg-[#0C1B33] text-white overflow-hidden">
        <img src="/images/dubai-marina.jpg" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover opacity-18" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071326]/95 via-[#0C1B33]/90 to-[#0C1B33]/85" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="right" className="mb-12">
            <SectionHeading light>Areas We Serve in Dubai</SectionHeading>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <Reveal variant="left" className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl relative group">
                <img src="/images/dubai-marina.jpg" alt="Dubai Marina skyline" className="w-full h-72 sm:h-80 object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071326]/85 via-transparent to-transparent flex items-end p-6">
                  <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    24/7 Mobile Crews Active Across Dubai
                  </div>
                </div>
              </div>
            </Reveal>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {areas.map((a, idx) => (
                <Reveal key={a.slug} variant="up" delay={idx * 40}>
                  <button
                    type="button"
                    onClick={() => navigate(`/area/${a.slug}`)}
                    className="group w-full bg-white/[0.08] hover:bg-gradient-to-r hover:from-sky-500 hover:to-cyan-500 backdrop-blur-md border border-white/15 hover:border-sky-300 rounded-2xl px-4 py-4 flex items-center justify-between gap-2 transition-all duration-300 card-3d text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-sky-300 group-hover:text-white shrink-0" />
                      <span className="font-display font-bold text-sm text-white truncate">{a.name}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-sky-300/70 group-hover:text-white shrink-0" />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. OUR RECENT WORK — CLICKABLE GALLERY SWITCHER + BEFORE/AFTER */}
      <section id="gallery" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10">
            <SectionHeading>Our Recent Work</SectionHeading>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Reveal variant="left" className="lg:col-span-8">
              {activeGallery.isPair ? (
                <BeforeAfterSlider />
              ) : (
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg">
                  <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
                    <img src={activeGallery.thumb} alt={activeGallery.title} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setActiveGallery(GALLERY_ITEMS[0])}
                      className="absolute bottom-4 right-4 px-4 py-2 rounded-full bg-[#0C1B33]/90 hover:bg-sky-600 text-white text-xs font-bold shadow-lg cursor-pointer"
                    >
                      Back to Before / After
                    </button>
                  </div>
                  <div className="px-6 py-4 flex items-center justify-between">
                    <div className="font-display font-bold text-[#0C1B33] text-base">{activeGallery.title}</div>
                    <span className="text-xs font-bold text-sky-700">{activeGallery.tag}</span>
                  </div>
                </div>
              )}
            </Reveal>

            <Reveal variant="right" className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3.5">
              {GALLERY_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveGallery(item)}
                  className={`group text-left flex items-center gap-3.5 p-2.5 rounded-2xl border transition-all cursor-pointer ${
                    activeGallery.id === item.id
                      ? 'bg-[#0C1B33] border-[#0C1B33] text-white shadow-lg'
                      : 'bg-white border-slate-200 hover:border-sky-400 text-[#0C1B33]'
                  }`}
                >
                  <img src={item.thumb} alt={item.title} className="w-16 h-14 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs sm:text-sm truncate">{item.title}</div>
                    <div className={`text-[11px] font-medium mt-0.5 ${activeGallery.id === item.id ? 'text-sky-300' : 'text-slate-500'}`}>
                      {item.tag}
                    </div>
                  </div>
                </button>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. REVIEWS (Google Review Ready Slots — Zero Fake Ratings) */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10">
            <SectionHeading>Client Reviews</SectionHeading>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <Reveal key={n} variant="scale" delay={n * 80}>
                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 min-h-[160px] flex flex-col justify-between">
                  <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <MessageSquareQuote className="w-4 h-4" />
                    Google Review Slot 0{n}
                  </div>
                  <p className="mt-4 text-sm text-slate-500">Verified Google Reviews sync here once connected live.</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Reveal variant="up" className="mb-12">
            <SectionHeading align="center">Frequently Asked Questions</SectionHeading>
          </Reveal>
          <div className="space-y-3.5">
            {faqs.map((f, i) => (
              <Reveal key={f.id || i} variant="up" delay={i * 40}>
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#0C1B33] cursor-pointer">
                    <span>{f.question}</span>
                    <ChevronDown className={`w-5 h-5 text-sky-600 shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">{f.answer}</div>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="py-20 bg-gradient-to-br from-[#071326] via-[#0C1B33] to-[#0284C7] text-white text-center px-5">
        <Reveal variant="scale" className="max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-sky-100 text-xs font-bold mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            Free Site Visit Across Dubai
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">Ready to book your technician?</h2>
          <button
            type="button"
            onClick={() => navigate('/book')}
            className="mt-8 px-9 py-4 rounded-full bg-white text-[#0C1B33] font-bold text-sm sm:text-base shadow-2xl hover:bg-sky-50 transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Open Booking Page
          </button>
        </Reveal>
      </section>
    </div>
  );
}
