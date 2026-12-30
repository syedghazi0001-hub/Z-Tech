import React, { useState } from 'react';
import {
  ArrowRight, MapPin, ChevronRight, ChevronDown, MessageSquareQuote, ArrowUpRight, Sparkles, ShieldCheck
} from 'lucide-react';
import Hero3D from '../components/Hero3D.jsx';
import ServiceIcon from '../components/IconMap.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import HowItWorksStory from '../components/HowItWorksStory.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

const GALLERY_ITEMS = [
  {
    id: 'renovation',
    title: 'Repainting & AC Vent Finish',
    tag: 'Before / After Pair',
    thumb: '/images/renovation-after.jpg',
    beforeImg: '/images/renovation-before.jpg',
    afterImg: '/images/renovation-after.jpg',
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

function getInitials(name) {
  return String(name || 'ZH')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

const AVATAR_TONES = [
  'from-sky-500 to-cyan-600',
  'from-[#0C1B33] to-sky-700',
  'from-teal-500 to-emerald-600',
  'from-indigo-500 to-blue-700',
  'from-slate-700 to-[#0C1B33]'
];

export default function HomePage({ data, navigate }) {
  const { services = [], areas = [], faqs = [], technicians = [], settings = {} } = data;
  const [openFaq, setOpenFaq] = useState(0);
  const [activeGallery, setActiveGallery] = useState(GALLERY_ITEMS[0]);

  const featured = services.filter((s) => s.featured);
  const more = services.filter((s) => !s.featured);
  const featuredLoop = [...featured, ...featured];

  const whyPoints = [
    ['Licensed & Insured', 'Vetted crews working to Dubai safety standards across villas, apartments, and commercial spaces.'],
    ['Experienced Team', 'Dedicated AC, plumbing, electrical, and finishing specialists equipped for first-visit fixes.'],
    ['Premium Materials', 'Genuine spare parts, washable paints, and fittings chosen for the UAE climate.'],
    ['Always On Time', 'Clear arrival windows with direct WhatsApp updates on every dispatch.'],
    ['Fair, Upfront Pricing', 'Written estimate delivered after a free site inspection — before work starts.'],
    ['100% Satisfaction', 'Clean handover and final walkthrough approval before payment is collected.']
  ];

  return (
    <div className="overflow-x-clip">
      {/* 1. FULL-BLEED HERO WITH DYNAMIC SOCIALS & TRUST BULLETS */}
      <Hero3D settings={settings} navigate={navigate} />

      {/* 2. SERVICES — SINGLE SLEEK MARQUEE + CLEAN STATIC SPECIALIST GRID */}
      <section id="services" className="py-16 sm:py-24 bg-white overflow-hidden">
        <Reveal variant="up">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeading>{settings.services_heading || 'Complete Technical Services'}</SectionHeading>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="icon-nudge text-sm font-bold text-[#0C1B33] hover:text-sky-600 inline-flex items-center gap-1.5 border-b-2 border-sky-500 pb-1 self-start sm:self-auto micro-press focus-ring cursor-pointer"
            >
              Book a technician
              <ArrowRight className="w-4 h-4 icon-nudge-target" />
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
                  <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="aspect-[16/10] overflow-hidden bg-slate-100 photo-zoom w-full focus-ring">
                    <img src={s.image_url || '/images/service-ac.jpg'} alt={s.page_title} className="w-full h-full object-cover" loading="lazy" />
                  </button>
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C1B33] to-sky-700 text-sky-200 flex items-center justify-center shrink-0 shadow-sm">
                        <ServiceIcon name={s.icon} className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-bold text-base text-[#0C1B33] truncate">
                        <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-left hover:text-sky-600 transition-colors focus-ring rounded">
                          {s.name}
                        </button>
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">{s.short_desc}</p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="icon-nudge text-xs font-bold text-sky-700 inline-flex items-center gap-1 hover:text-sky-900 focus-ring rounded">
                        Explore
                        <ArrowUpRight className="w-3.5 h-3.5 icon-nudge-target" />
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
                    className="mt-4 w-full h-9 rounded-xl bg-white group-hover:bg-sky-400 text-[#0C1B33] text-xs font-bold border border-slate-200 group-hover:border-transparent transition-all micro-press focus-ring cursor-pointer"
                  >
                    Book Now
                  </button>
                </article>
              ))}
            </div>
          </Reveal>
        )}
      </section>

      {/* 3. WHY HOMEOWNERS CHOOSE US — ZERO AI-SLOP EDITORIAL ARCHITECTURE */}
      <section id="why-us" className="py-20 sm:py-28 bg-[#0B172A] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="left" className="mb-14">
            <SectionHeading light>Why Homeowners Choose Us</SectionHeading>
          </Reveal>

          <div className="border-t border-white/15 divide-y divide-white/15">
            {whyPoints.map(([title, desc], idx) => (
              <Reveal key={title} variant="up" delay={idx * 50}>
                <div className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 py-6 sm:py-7 items-baseline hover:pl-2 transition-all duration-300">
                  <div className="md:col-span-1 text-sm font-mono font-bold text-sky-400">
                    0{idx + 1}
                  </div>
                  <h3 className="md:col-span-4 font-display font-bold text-xl sm:text-2xl text-white group-hover:text-sky-300 transition-colors">
                    {title}
                  </h3>
                  <p className="md:col-span-7 text-sm sm:text-base text-slate-300 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. HOW IT WORKS — COLORFUL 2D ANIMATED VECTOR STORY */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-12">
            <SectionHeading>How It Works</SectionHeading>
          </Reveal>
          <HowItWorksStory />
        </div>
      </section>

      {/* 5. OUR SPECIALISTS / TECHNICIANS (LIVE FROM D1 — CLEAN INITIAL AVATARS) */}
      {technicians.length > 0 && (
        <section id="team" className="py-20 sm:py-24 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
            <Reveal variant="up" className="mb-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <SectionHeading>Our Field Specialists</SectionHeading>
              <button
                type="button"
                onClick={() => navigate('/book')}
                className="icon-nudge inline-flex items-center gap-1.5 text-sm font-bold text-[#0C1B33] hover:text-sky-600 micro-press focus-ring self-start sm:self-auto"
              >
                Request a specialist
                <ArrowRight className="w-4 h-4 icon-nudge-target" />
              </button>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {technicians.map((t, idx) => (
                <Reveal key={t.id || t.name} variant="scale" delay={idx * 45}>
                  <article className="h-full bg-[#F8FAFC] hover:bg-white rounded-2xl border border-slate-200 p-5 flex flex-col items-start card-3d">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${AVATAR_TONES[idx % AVATAR_TONES.length]} text-white font-display font-extrabold text-sm flex items-center justify-center shadow-sm mb-4`}>
                      {getInitials(t.name)}
                    </div>
                    <h3 className="font-display font-bold text-base text-[#0C1B33] leading-snug">{t.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-sky-700">{t.specialty}</p>
                    <div className="mt-4 pt-3 border-t border-slate-200/80 w-full flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Verified Crew
                      </span>
                      <span>{t.experience || 'Dubai Crew'}</span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. AREAS WE SERVE — HIGH-CONTRAST DUBAI MATRIX */}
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
                    className="group icon-nudge w-full bg-white/[0.08] hover:bg-gradient-to-r hover:from-sky-500 hover:to-cyan-500 backdrop-blur-md border border-white/15 hover:border-sky-300 rounded-2xl px-4 py-4 flex items-center justify-between gap-2 transition-all duration-300 card-3d micro-press focus-ring text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-sky-300 group-hover:text-white shrink-0" />
                      <span className="font-display font-bold text-sm text-white truncate">{a.name}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-sky-300/70 group-hover:text-white icon-nudge-target shrink-0" />
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR RECENT WORK — CLICKABLE SWITCHER (Before/After Pair Ready) */}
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
                      className="absolute bottom-4 right-4 px-4 py-2 rounded-full bg-[#0C1B33]/90 hover:bg-sky-600 text-white text-xs font-bold shadow-lg micro-press focus-ring cursor-pointer"
                    >
                      Open Before / After Pair
                    </button>
                  </div>
                  <div className="px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-display font-bold text-[#0C1B33] text-base">{activeGallery.title}</div>
                      <div className="text-xs text-slate-500">Upload Before & After photos in Admin when Cloudinary is connected</div>
                    </div>
                    <span className="text-xs font-bold text-sky-700 shrink-0">{activeGallery.tag}</span>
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
                  className={`group text-left flex items-center gap-3.5 p-2.5 rounded-2xl border transition-all micro-press focus-ring cursor-pointer ${
                    activeGallery.id === item.id
                      ? 'bg-[#0C1B33] border-[#0C1B33] text-white shadow-lg'
                      : 'bg-white border-slate-200 hover:border-sky-400 text-[#0C1B33]'
                  }`}
                >
                  <img src={item.thumb} alt={item.title} className="w-16 h-14 rounded-xl object-cover shrink-0 transition-transform duration-300 group-hover:scale-105" />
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

      {/* 8. REVIEWS */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10">
            <SectionHeading>Client Reviews</SectionHeading>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <Reveal key={n} variant="scale" delay={n * 80}>
                <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 min-h-[160px] flex flex-col justify-between hover:border-sky-400 transition-colors">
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

      {/* 9. FAQ */}
      <section id="faq" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <Reveal variant="up" className="mb-12">
            <SectionHeading align="center">Frequently Asked Questions</SectionHeading>
          </Reveal>
          <div className="space-y-3.5">
            {faqs.map((f, i) => (
              <Reveal key={f.id || i} variant="up" delay={i * 40}>
                <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-sky-300 transition-colors">
                  <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-sm sm:text-base text-[#0C1B33] focus-ring cursor-pointer">
                    <span>{f.question}</span>
                    <ChevronDown className={`w-5 h-5 text-sky-600 shrink-0 transition-transform duration-200 ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed animate-fadeInUp">{f.answer}</div>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA */}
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
            className="mt-8 px-9 py-4 rounded-full bg-white text-[#0C1B33] font-bold text-sm sm:text-base shadow-2xl hover:bg-sky-50 transition-all hover:-translate-y-0.5 micro-press focus-ring cursor-pointer"
          >
            Open Booking Page
          </button>
        </Reveal>
      </section>
    </div>
  );
}
