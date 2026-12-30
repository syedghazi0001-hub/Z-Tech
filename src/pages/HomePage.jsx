import React, { useMemo, useState } from 'react';
import {
  ArrowRight, MapPin, ChevronRight, ChevronDown, MessageSquareQuote,
  Sparkles, ShieldCheck, Search, X, Tag, Home, Building2, CheckCircle2
} from 'lucide-react';
import Hero3D from '../components/Hero3D.jsx';
import ServiceIcon from '../components/IconMap.jsx';
import ServicesMarquee from '../components/ServicesMarquee.jsx';
import SmartMarquee from '../components/SmartMarquee.jsx';
import BeforeAfterSlider from '../components/BeforeAfterSlider.jsx';
import HowItWorksStory from '../components/HowItWorksStory.jsx';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { fuzzySearchServices } from '../lib/fuzzySearch.js';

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
  { id: 'ac', title: 'Split AC Servicing & Gas Check', tag: 'HVAC Project', thumb: '/images/service-ac.jpg', isPair: false },
  { id: 'plumbing', title: 'Luxury Kitchen Piping & Mixer', tag: 'Plumbing Project', thumb: '/images/service-plumbing.jpg', isPair: false },
  { id: 'electrical', title: 'DB Board Inspection & Safety Test', tag: 'Electrical Project', thumb: '/images/service-electrical.jpg', isPair: false },
  { id: 'painting', title: 'Villa Wall Matte Emulsion Finish', tag: 'Painting Project', thumb: '/images/service-painting.jpg', isPair: false }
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

const STATUS_DOT = {
  available: 'bg-emerald-500',
  busy: 'bg-amber-500',
  off_duty: 'bg-slate-400'
};

export default function HomePage({ data, navigate }) {
  const { categories = [], services = [], areas = [], faqs = [], technicians = [], amc_plans = [], projects = [], settings = {} } = data;
  const [openFaq, setOpenFaq] = useState(0);
  const galleryList = useMemo(() => {
    if (projects && projects.length > 0) {
      return projects.map((p) => ({
        id: String(p.id),
        title: p.title,
        tag: p.tag || 'Project',
        description: p.description || '',
        thumb: p.after_image_url || '/images/renovation-after.jpg',
        beforeImg: p.before_image_url || '',
        afterImg: p.after_image_url || '/images/renovation-after.jpg',
        isPair: Boolean(p.is_pair && p.before_image_url)
      }));
    }
    return GALLERY_ITEMS;
  }, [projects]);
  const [activeGalleryId, setActiveGalleryId] = useState('');
  const activeGallery = galleryList.find((g) => g.id === activeGalleryId) || galleryList[0];
  const [activeCat, setActiveCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const catMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.slug, c])),
    [categories]
  );

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return fuzzySearchServices(searchQuery, services, categories);
  }, [searchQuery, services, categories]);

  const visibleServices = useMemo(() => {
    if (activeCat === 'all') return services;
    return services.filter((s) => s.category_slug === activeCat);
  }, [services, activeCat]);

  const featured = visibleServices.filter((s) => s.featured);
  const more = visibleServices.filter((s) => !s.featured);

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

      {/* 2. SERVICES — FUZZY SEARCH BAR + 4 CATEGORY TABS + DRAGGABLE MARQUEE */}
      <section id="services" className="py-16 sm:py-24 bg-white overflow-hidden">
        <Reveal variant="up">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        {/* Intelligent Typo-Tolerant Search Bar */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mb-6">
          <div className="relative max-w-2xl">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any service or issue (e.g. ac repair, leak, db board, sofa clean)..."
              aria-label="Search technical services"
              className="input-3d w-full h-13 py-3.5 pl-12 pr-10 rounded-2xl text-sm font-medium text-[#0C1B33]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Instant Fuzzy Search Results */}
            {searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-full mt-2 z-40 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-fadeInUp max-h-96 overflow-y-auto">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {searchResults.slice(0, 6).map((s) => (
                      <div key={s.slug} className="p-3.5 hover:bg-sky-50/60 flex items-center justify-between gap-3 transition-colors">
                        <button
                          type="button"
                          onClick={() => { setSearchQuery(''); navigate(`/service/${s.slug}`); }}
                          className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                        >
                          <div className="w-9 h-9 rounded-xl bg-[#0C1B33] text-sky-300 flex items-center justify-center shrink-0">
                            <ServiceIcon name={s.icon} className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display font-bold text-sm text-[#0C1B33] truncate">{s.name}</div>
                            <div className="text-[11px] font-semibold text-sky-700">{s.category_name || catMap[s.category_slug]?.name || 'Service'}</div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            navigate(`/book?service=${encodeURIComponent(s.name)}&category=${encodeURIComponent(s.category_slug || '')}`);
                          }}
                          className="btn-primary-3d px-3.5 h-8 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer"
                        >
                          Book
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-5 text-center text-sm text-slate-500">
                    No exact match found. <button type="button" onClick={() => navigate('/book')} className="text-sky-700 font-bold underline">Book a free site visit</button> and we will handle it.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4 Main Category Filter Tabs */}
          {categories.length > 0 && (
            <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setActiveCat('all')}
                className={`px-4 h-10 rounded-full text-xs font-bold whitespace-nowrap transition-all micro-press focus-ring cursor-pointer ${
                  activeCat === 'all'
                    ? 'bg-[#0C1B33] text-white shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                All Categories ({services.length})
              </button>
              {categories.map((c) => {
                const count = services.filter((s) => s.category_slug === c.slug).length;
                const active = activeCat === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setActiveCat(c.slug)}
                    className={`px-4 h-10 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition-all micro-press focus-ring cursor-pointer ${
                      active
                        ? 'bg-sky-600 text-white shadow-md'
                        : 'bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-800'
                    }`}
                  >
                    <ServiceIcon name={c.icon} className="w-3.5 h-3.5" />
                    <span>{c.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'}`}>{count}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Draggable / Arrow / Keyboard Scrollable Featured Marquee */}
        {featured.length > 0 && <ServicesMarquee services={featured} navigate={navigate} />}

        {/* Specialist Services Marquee (Mobile & Desktop) + Link to Dedicated /services Page */}
        {more.length > 0 && (
          <div className="mt-14 pt-12 border-t border-slate-200">
            <Reveal variant="up" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <SectionHeading>
                {activeCat === 'all' ? 'Specialist Services' : `${catMap[activeCat]?.name || 'Category'} Services`}
              </SectionHeading>
              <button
                type="button"
                onClick={() => navigate('/services')}
                className="icon-nudge text-sm font-bold text-[#0C1B33] hover:text-sky-600 inline-flex items-center gap-1.5 border-b-2 border-sky-500 pb-1 self-start sm:self-auto micro-press focus-ring cursor-pointer"
              >
                View all services
                <ArrowRight className="w-4 h-4 icon-nudge-target" />
              </button>
            </Reveal>

            <SmartMarquee
              items={more}
              loop={true}
              autoScroll={true}
              ariaLabel="Specialist services"
              itemKey={(s, idx) => `${s.slug}-${idx}`}
              renderItem={(s, idx, isSelected) => (
                <article
                  className={`w-full h-full rounded-2xl border overflow-hidden flex flex-col transition-all duration-300 ${
                    isSelected
                      ? 'bg-[#0C1B33] text-white border-sky-400 shadow-[0_24px_50px_-14px_rgba(12,27,51,0.38)]'
                      : 'bg-[#F4F7FB] text-[#0C1B33] border-slate-200 shadow-sm'
                  }`}
                >
                  {s.image_url && (
                    <button
                      type="button"
                      onClick={() => navigate(`/service/${s.slug}`)}
                      className="aspect-[16/9] w-full bg-slate-200 overflow-hidden cursor-pointer"
                    >
                      <img src={s.image_url} alt={s.name} draggable={false} className="w-full h-full object-cover" loading="lazy" />
                    </button>
                  )}
                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm transition-colors ${isSelected ? 'bg-sky-500 text-white border-sky-400' : 'bg-white text-sky-600 border-slate-200'}`}>
                        <ServiceIcon name={s.icon} className="w-5 h-5" />
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isSelected ? 'bg-white/10 text-sky-200 border-white/15' : 'bg-white text-sky-700 border-slate-200'}`}>
                        <Tag className="w-2.5 h-2.5" />
                        {s.category_name || catMap[s.category_slug]?.name || 'General'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/service/${s.slug}`)}
                      className={`text-left font-display font-bold text-sm transition-colors cursor-pointer ${isSelected ? 'text-sky-300' : 'text-[#0C1B33] hover:text-sky-600'}`}
                    >
                      {s.name}
                    </button>
                    <p className={`mt-1.5 text-xs leading-relaxed line-clamp-2 flex-1 ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>{s.short_desc}</p>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/service/${s.slug}`)}
                        className={`flex-1 h-9 rounded-xl text-xs font-bold border transition-all cursor-pointer ${isSelected ? 'bg-white/15 text-white border-white/20 hover:bg-white/25' : 'bg-white text-[#0C1B33] border-slate-200 hover:bg-slate-100'}`}
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}&category=${encodeURIComponent(s.category_slug || '')}`)}
                        className={`flex-1 h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${isSelected ? 'bg-sky-400 text-[#0C1B33] hover:bg-sky-300' : 'bg-[#0C1B33] text-white hover:bg-sky-600'}`}
                      >
                        Book
                      </button>
                    </div>
                  </div>
                </article>
              )}
            />
          </div>
        )}
      </section>

      {/* 3. ANNUAL MAINTENANCE CONTRACTS (AMC) SECTION ON HOMEPAGE */}
      <section id="amc" className="py-20 sm:py-24 bg-[#F4F7FB] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeading>Annual Maintenance Contracts</SectionHeading>
            <button
              type="button"
              onClick={() => navigate('/amc')}
              className="btn-talk animate-softBlink px-5 h-10 rounded-full bg-[#0C1B33] hover:bg-sky-600 text-white text-xs font-extrabold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <span>View All Packages</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </Reveal>

        </div>
        <div className="mt-4">
          <SmartMarquee
            items={amc_plans.length > 0 ? amc_plans : [
              { id: 1, name: 'Apartment Essential', subtitle: 'Studios, 1BR & 2BR', features: ['2 AC preventive services / yr', 'Electrical & DB safety check', 'Priority 24/7 dispatch'], is_popular: false },
              { id: 2, name: 'Villa Complete Care', subtitle: 'Townhouses & Villas', features: ['3 AC services across all zones', '2 plumbing & electrical audits', 'Water tank sanitization check'], is_popular: true },
              { id: 3, name: 'Commercial Pro', subtitle: 'Offices & Retail', features: ['Quarterly HVAC deep service', 'Off-hours visit scheduling', 'Monthly maintenance report'], is_popular: false }
            ]}
            loop={true}
            autoScroll={true}
            ariaLabel="Annual maintenance contract plans"
            itemKey={(p, idx) => p.id || `${p.name}-${idx}`}
            renderItem={(p, idx, isSelected) => {
              const Icon = idx === 1 ? Sparkles : idx === 2 ? Building2 : Home;
              const dark = Boolean(p.is_popular);
              const items = Array.isArray(p.features) ? p.features.slice(0, 4) : [];
              return (
                <div
                  className={`w-full h-full rounded-3xl p-5 sm:p-6 border flex flex-col transition-all duration-300 ${
                    dark
                      ? 'bg-[#0C1B33] text-white border-[#0C1B33] shadow-xl'
                      : 'bg-white text-[#0C1B33] border-slate-200 shadow-sm'
                  } ${isSelected ? 'ring-2 ring-sky-400 shadow-2xl' : ''}`}
                >
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center mb-3.5 ${dark ? 'bg-sky-500 text-white' : 'bg-sky-50 text-sky-600'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg">{p.name}</h3>
                  <p className={`text-xs mt-0.5 ${dark ? 'text-sky-200' : 'text-slate-500'}`}>{p.subtitle}</p>
                  <ul className="mt-3.5 space-y-2 flex-1">
                    {items.map((it) => (
                      <li key={it} className="flex items-start gap-2 text-xs sm:text-sm">
                        <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${dark ? 'text-emerald-400' : 'text-emerald-600'}`} />
                        <span className={dark ? 'text-slate-200' : 'text-slate-600'}>{it}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => navigate('/amc')}
                    className={`mt-5 w-full h-10 rounded-xl text-xs font-bold transition-all micro-press cursor-pointer ${
                      dark ? 'bg-sky-400 hover:bg-sky-300 text-[#0C1B33]' : 'bg-[#0C1B33] hover:bg-sky-600 text-white'
                    }`}
                  >
                    Explore Plan
                  </button>
                </div>
              );
            }}
          />
        </div>
      </section>

      {/* 4. WHY HOMEOWNERS CHOOSE US — ZERO AI-SLOP EDITORIAL ARCHITECTURE */}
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

      {/* 5. HOW IT WORKS — COLORFUL 2D ANIMATED VECTOR STORY */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-12">
            <SectionHeading>How It Works</SectionHeading>
          </Reveal>
          <HowItWorksStory />
        </div>
      </section>

      {/* 6. OUR FIELD SPECIALISTS / TECHNICIANS (LIVE FROM D1 — CLOUDINARY PHOTO OR INITIAL AVATAR) */}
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

          </div>
          <SmartMarquee
            items={technicians}
            loop={true}
            autoScroll={true}
            ariaLabel="Our field specialists"
            itemKey={(t, idx) => t.id || `${t.name}-${idx}`}
            renderItem={(t, idx, isSelected) => {
              const catLabel = t.category_slug === 'all'
                ? 'All-Rounder'
                : (catMap[t.category_slug]?.name || 'Specialist');
              const statusCls = STATUS_DOT[t.availability_status] || STATUS_DOT.available;
              return (
                <article
                  className={`w-full h-full rounded-2xl border p-5 flex flex-col items-start transition-all duration-300 ${
                    isSelected
                      ? 'bg-white border-sky-400 shadow-[0_24px_50px_-14px_rgba(12,27,51,0.28)]'
                      : 'bg-[#F8FAFC] border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between w-full mb-4">
                    {t.image_url ? (
                      <img
                        src={t.image_url}
                        alt={t.name}
                        draggable={false}
                        className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shadow-sm"
                      />
                    ) : (
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${AVATAR_TONES[idx % AVATAR_TONES.length]} text-white font-display font-extrabold text-sm flex items-center justify-center shadow-sm`}>
                        {getInitials(t.name)}
                      </div>
                    )}
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusCls}`} />
                      {t.availability_status === 'busy' ? 'Busy' : t.availability_status === 'off_duty' ? 'Off Duty' : 'Ready'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0C1B33] leading-snug">{t.name}</h3>
                  <p className="mt-1 text-xs font-semibold text-sky-700">{t.specialty}</p>
                  <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 text-[10px] font-bold">
                    <Tag className="w-2.5 h-2.5" />
                    {catLabel}
                  </span>
                  {t.assigned_areas && (
                    <p className="mt-2.5 text-[11px] text-slate-500 flex items-center gap-1 w-full">
                      <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                      <span className="truncate">{t.assigned_areas}</span>
                    </p>
                  )}
                  <div className="mt-auto pt-3 border-t border-slate-200/80 w-full space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        Verified
                      </span>
                      <span>{t.experience || 'Dubai Crew'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/book?category=${encodeURIComponent(t.category_slug === 'all' ? '' : (t.category_slug || ''))}`)}
                      className="btn-talk w-full h-9 rounded-xl bg-[#0C1B33] hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Book Now
                    </button>
                  </div>
                </article>
              );
            }}
          />
        </section>
      )}

      {/* 7. AREAS WE SERVE */}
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

      {/* 8. OUR RECENT WORK */}
      <section id="gallery" className="py-20 sm:py-28 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10">
            <SectionHeading>Our Recent Work</SectionHeading>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <Reveal variant="left" className="lg:col-span-8">
              {activeGallery.isPair ? (
                <BeforeAfterSlider beforeSrc={activeGallery.beforeImg} afterSrc={activeGallery.afterImg} title={activeGallery.title} description={activeGallery.description} />
              ) : (
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg">
                  <div className="aspect-[4/3] w-full bg-slate-100 relative overflow-hidden">
                    <img src={activeGallery.thumb} alt={activeGallery.title} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setActiveGalleryId(galleryList.find((g) => g.isPair)?.id || galleryList[0]?.id || '')}
                      className="absolute bottom-4 right-4 px-4 py-2 rounded-full bg-[#0C1B33]/90 hover:bg-sky-600 text-white text-xs font-bold shadow-lg micro-press focus-ring cursor-pointer"
                    >
                      Open Before / After Pair
                    </button>
                  </div>
                  <div className="px-6 py-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-display font-bold text-[#0C1B33] text-base">{activeGallery.title}</div>
                      <div className="text-xs text-slate-500">{activeGallery.description || 'Completed project by ZH Technical Expert'}</div>
                    </div>
                    <span className="text-xs font-bold text-sky-700 shrink-0">{activeGallery.tag}</span>
                  </div>
                </div>
              )}
            </Reveal>

            <Reveal variant="right" className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3.5">
              {galleryList.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveGalleryId(item.id)}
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

      {/* 9. REVIEWS */}
      <section className="py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <Reveal variant="up" className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <SectionHeading>Client Reviews</SectionHeading>
            <a
              href={settings.google_reviews_url || 'https://www.google.com/search?q=ZH+Technical+Expert+Dubai+reviews'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-talk self-start sm:self-auto px-5 h-10 rounded-full bg-gradient-to-r from-[#0C1B33] to-sky-600 text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-md"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Rate Us on Google
            </a>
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

      {/* 10. FAQ */}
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

      {/* 11. FINAL CTA */}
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
