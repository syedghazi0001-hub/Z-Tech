import React, { useEffect, useMemo, useState } from 'react';
import {
  MapPin, LocateFixed, CheckCircle2, Phone, Search, X,
  Sparkles, Check, ArrowRight, ArrowLeft, PackagePlus, ShieldCheck, CalendarCheck2, Layers
} from 'lucide-react';
import { apiFetch, buildWaLink, getLocalDateStr } from '../lib/api.js';
import { findNearestDubaiArea } from '../lib/dubaiCoords.js';
import { fuzzySearchServices } from '../lib/fuzzySearch.js';
import ServiceIcon from '../components/IconMap.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

function WhatsAppIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.01 3C8.83 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.72A13 13 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3zm0 23.62c-2.05 0-4.06-.56-5.8-1.62l-.42-.25-3.96 1.02 1.06-3.86-.27-.44A10.56 10.56 0 0 1 5.4 16c0-5.85 4.76-10.61 10.61-10.61 5.84 0 10.6 4.76 10.6 10.61 0 5.85-4.76 10.62-10.6 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.36-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.48 4.84.77.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

const PLAN_OPTIONS = [
  { id: 'service', label: 'One-Time Service' },
  { id: 'package', label: 'Custom Package' },
  { id: 'monthly', label: 'Monthly Package' },
  { id: 'amc', label: 'Annual Plan (AMC)' }
];

export default function BookPage({
  categories = [],
  services = [],
  areas = [],
  settings = {},
  prefillService = '',
  prefillCategory = '',
  prefillArea = '',
  prefillType = 'service',
  navigate
}) {
  const initialSvc = services.find((s) => s.name === prefillService || s.slug === prefillService);
  const [step, setStep] = useState(1);
  const [svcQuery, setSvcQuery] = useState('');
  const [filterCat, setFilterCat] = useState(prefillCategory || '');
  const [customMode, setCustomMode] = useState(prefillType === 'package');
  const [selected, setSelected] = useState(() => {
    if (initialSvc) return [initialSvc];
    if (prefillService) return [{ slug: prefillService, name: prefillService, category_slug: prefillCategory || '' }];
    return [];
  });
  const [planType, setPlanType] = useState(
    ['package', 'monthly', 'amc'].includes(prefillType) ? prefillType : 'service'
  );

  const [area, setArea] = useState(prefillArea || areas[0]?.name || 'Dubai Marina');
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [date, setDate] = useState(() => getLocalDateStr(0));

  const [issue, setIssue] = useState('');
  const [website, setWebsite] = useState('');

  const [gps, setGps] = useState({ status: 'idle', lat: '', lng: '', url: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [step, result]);

  const filteredList = useMemo(() => {
    const base = svcQuery.trim()
      ? fuzzySearchServices(svcQuery, services, categories)
      : services;
    if (!filterCat) return base;
    return base.filter((s) => s.category_slug === filterCat);
  }, [svcQuery, services, categories, filterCat]);

  const groupedSections = useMemo(() => {
    const cats = filterCat
      ? categories.filter((c) => c.slug === filterCat)
      : categories;

    const groups = cats
      .map((cat) => ({
        slug: cat.slug,
        name: cat.name,
        items: filteredList.filter((s) => s.category_slug === cat.slug)
      }))
      .filter((g) => g.items.length > 0);

    // Include any services whose category wasn't in categories list
    const known = new Set(cats.map((c) => c.slug));
    const orphans = filteredList.filter((s) => !known.has(s.category_slug));
    if (orphans.length > 0 && !filterCat) {
      groups.push({ slug: 'other', name: 'Other Services', items: orphans });
    }
    // Always add dedicated Specialist Services section at the end when not filtered to a single category
    const specialists = filteredList.filter((s) => !s.featured);
    if (specialists.length > 0 && !filterCat && !svcQuery.trim()) {
      groups.push({ slug: 'specialist-services', name: 'Specialist Services', items: specialists });
    }
    return groups;
  }, [categories, filteredList, filterCat]);

  const toggleService = (svc) => {
    setErr('');
    setSelected((prev) => {
      const exists = prev.some((x) => x.name === svc.name);
      if (exists) {
        return prev.filter((x) => x.name !== svc.name);
      }
      const next = [...prev, svc];
      if (next.length >= 2 && planType === 'service') {
        setPlanType('package');
      }
      return next;
    });
  };

  const confirmSelection = () => {
    if (selected.length === 0) {
      setErr('Please tap at least one service card to continue.');
      return;
    }
    setErr('');
    if (selected.length >= 2 && planType === 'service') {
      setPlanType('package');
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Forces direct live browser geolocation prompt with clear permission status feedback
  const detectLocation = async () => {
    setErr('');
    if (!window.isSecureContext) {
      setGps({
        status: 'error',
        lat: '',
        lng: '',
        url: '',
        note: 'Browser GPS requires HTTPS. Please type your exact address below.'
      });
      return;
    }
    if (!navigator.geolocation) {
      setGps({
        status: 'error',
        lat: '',
        lng: '',
        url: '',
        note: 'Geolocation is not supported on this device. Please type your exact address below.'
      });
      return;
    }

    try {
      if (navigator.permissions?.query) {
        const perm = await navigator.permissions.query({ name: 'geolocation' });
        if (perm.state === 'denied') {
          setGps({
            status: 'error',
            lat: '',
            lng: '',
            url: '',
            note: 'Location is blocked in your browser. Tap the lock icon beside the URL → set Location to Allow → try again.'
          });
          return;
        }
      }
    } catch {
      // Proceed straight to getCurrentPosition
    }

    setGps({ status: 'loading', lat: '', lng: '', url: '', note: 'Waiting for browser location permission...' });

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const url = `https://maps.google.com/?q=${lat},${lng}`;
        const nearest = findNearestDubaiArea(pos.coords.latitude, pos.coords.longitude, areas);
        setArea(nearest);
        setGps({
          status: 'ok',
          lat,
          lng,
          url,
          note: `Live GPS captured (${lat}, ${lng}) — nearest area: ${nearest}`
        });
      },
      (geoErr) => {
        const message =
          geoErr.code === 1
            ? 'Permission denied. Tap the lock icon beside the website URL, allow Location, and click Use Live GPS again.'
            : geoErr.code === 2
            ? 'Device GPS signal is unavailable right now. Turn on Location/GPS in phone settings and retry.'
            : 'Location request timed out. Please retry or type your exact address below.';
        setGps({ status: 'error', lat: '', lng: '', url: '', note: message });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');

    if (selected.length === 0) {
      setStep(1);
      setErr('Please select at least one service.');
      return;
    }
    if (!gps.url && address.trim().length < 4) {
      setErr('Please capture your live GPS location or type your exact address.');
      return;
    }

    const serviceSummary =
      selected.length > 1
        ? selected.map((s) => s.name).join(', ')
        : selected[0].name;

    const primaryCat = selected[0]?.category_slug || filterCat || '';

    setBusy(true);
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          booking_type: planType,
          category_slug: primaryCat,
          name,
          phone,
          alt_phone: altPhone,
          service: serviceSummary,
          area,
          address: address.trim(),
          location_lat: gps.lat,
          location_lng: gps.lng,
          location_url: gps.url,
          date,
          issue,
          website,
          idempotency_key: crypto.randomUUID()
        })
      });
      setResult(res);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (error) {
      if (error.status === 429 && error.retryAfterSec) {
        setCooldown(error.retryAfterSec);
        const timer = setInterval(() => {
          setCooldown((c) => {
            if (c <= 1) { clearInterval(timer); return 0; }
            return c - 1;
          });
        }, 1000);
      }
      setErr(error.message || 'Could not save booking. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const fallbackWa = buildWaLink(
    settings.whatsapp_raw,
    `Hello ${settings.company_name || 'ZH Technical Expert'},\nPlan: ${planType.toUpperCase()}\nName: ${name}\nPhone: ${phone}\nWhatsApp/Botim: ${altPhone}\nServices: ${selected.map((s) => s.name).join(', ')}\nArea: ${area}\nAddress: ${address}${gps.url ? `\nLocation: ${gps.url}` : ''}\nDate: ${date}\nDetails: ${issue}`
  );

  if (result) {
    return (
      <section className="min-h-[calc(100svh-4rem)] py-14 px-4 sm:px-6 bg-gradient-to-br from-sky-50 via-[#F4F7FB] to-emerald-50/70 flex items-center justify-center">
        <div className="form-3d bg-white rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center mx-auto shadow-lg">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="font-display font-extrabold text-3xl text-[#0C1B33]">Booking Confirmed!</h2>
          <p className="text-sm text-slate-600">
            Reference ID: <span className="font-mono font-bold text-sky-700">{result.booking?.ref_code}</span>
          </p>
          <p className="text-xs text-slate-500">Tap below to share your booking summary instantly on WhatsApp for priority dispatch.</p>
          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={result.whatsapp_url || fallbackWa}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-talk h-12 px-7 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Send on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-talk h-12 px-7 rounded-2xl border border-slate-300 bg-white text-sm font-bold text-[#0C1B33] hover:bg-slate-50 cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100svh-4rem)] py-8 sm:py-12 pb-32 px-4 sm:px-6 lg:px-10 bg-gradient-to-br from-sky-50/80 via-[#F4F7FB] to-indigo-50/60">
      <div className="max-w-7xl mx-auto">
        {/* Top Banner + Step Indicator */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0C1B33] via-[#0F2C59] to-[#0284C7] text-white p-6 sm:p-8 shadow-xl mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-sky-200 mb-1.5">
              <CalendarCheck2 className="w-3.5 h-3.5" />
              Step {step} of 2 · {step === 1 ? 'Choose Services' : 'Details & Live Location'}
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl tracking-tight">
              {step === 1 ? 'Select Services to Book' : 'Complete Your Booking'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90 mt-1">
              {step === 1
                ? 'Tap any card to select — pick 2 or more services to build your custom package!'
                : 'Enter your contact info and capture live GPS location for rapid dispatch.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Lightning Custom Package Button */}
            <div className="relative">
              <span className="animate-radiate absolute inset-0 rounded-full bg-cyan-300 pointer-events-none" />
              <button
                type="button"
                onClick={() => {
                  setCustomMode(true);
                  setPlanType('package');
                  setStep(1);
                }}
                className="btn-talk relative h-12 px-6 rounded-full bg-gradient-to-r from-amber-300 via-yellow-300 to-sky-200 text-[#0C1B33] font-extrabold text-xs sm:text-sm shadow-[0_0_24px_rgba(125,211,252,0.55)] inline-flex items-center gap-2 cursor-pointer"
              >
                <PackagePlus className="w-4 h-4" />
                <span>{customMode ? 'Custom Package Active' : 'Build Custom Package'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('/amc')}
              className="btn-talk animate-softBlink h-12 px-5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/35 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-sky-200" />
              All Packages
            </button>
          </div>
        </div>

        {/* STAGE 1 — VISUAL SECTION-BY-SECTION SERVICE SELECTOR */}
        {step === 1 && (
          <div className="space-y-10">
            {/* TOP Fuzzy Search Bar + Category Quick Filter */}
            <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-5 shadow-md space-y-4">
              <div className="relative">
                <Search className="w-5 h-5 text-sky-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={svcQuery}
                  onChange={(e) => setSvcQuery(e.target.value)}
                  placeholder="Search services (even partial or misspelled, e.g. ac repir, leak, paint, db board)..."
                  aria-label="Search services"
                  className="input-3d w-full h-13 py-3.5 pl-12 pr-10 rounded-2xl text-sm font-semibold text-[#0C1B33]"
                />
                {svcQuery && (
                  <button
                    type="button"
                    onClick={() => setSvcQuery('')}
                    className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setFilterCat('')}
                  className={`px-4 h-9 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    !filterCat ? 'bg-[#0C1B33] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  All Categories ({services.length})
                </button>
                {categories.map((c) => {
                  const active = filterCat === c.slug;
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => setFilterCat(active ? '' : c.slug)}
                      className={`px-4 h-9 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        active ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-800'
                      }`}
                    >
                      <ServiceIcon name={c.icon} className="w-3.5 h-3.5" />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {err && (
              <div className="px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-sm font-bold text-red-700">
                {err}
              </div>
            )}

            {/* Category-by-Category Service Image Card Sections */}
            {groupedSections.map((group) => (
              <div key={group.slug} className="space-y-5">
                <SectionHeading>{group.name}</SectionHeading>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {group.items.map((s) => {
                    const isSelected = selected.some((x) => x.name === s.name);
                    return (
                      <button
                        key={s.slug}
                        type="button"
                        onClick={() => toggleService(s)}
                        className={`group text-left rounded-3xl border overflow-hidden flex flex-col transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-br from-[#0C1B33] via-[#0F2C59] to-[#0284C7] text-white border-sky-400 ring-2 ring-sky-400 shadow-[0_20px_45px_-12px_rgba(2,132,199,0.55)] -translate-y-1.5 scale-[1.02]'
                            : 'bg-white text-[#0C1B33] border-slate-200 hover:border-sky-400 hover:-translate-y-1 hover:shadow-xl shadow-sm'
                        }`}
                      >
                        <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                          <img
                            src={s.image_url || '/images/service-ac.jpg'}
                            alt={s.name}
                            className={`w-full h-full object-cover transition-transform duration-500 ${isSelected ? 'scale-105 opacity-90' : 'group-hover:scale-105'}`}
                            loading="lazy"
                          />
                          <div
                            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md transition-all ${
                              isSelected
                                ? 'bg-sky-400 text-[#0C1B33] scale-110'
                                : 'bg-white/90 text-slate-400 border border-slate-200'
                            }`}
                          >
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        </div>

                        <div className="p-4 flex flex-col flex-1 w-full">
                          <div className="flex items-center gap-2.5 mb-2">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? 'bg-white/20 text-sky-200' : 'bg-[#0C1B33] text-sky-300'}`}>
                              <ServiceIcon name={s.icon} className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-display font-bold text-sm sm:text-base leading-snug truncate">{s.name}</div>
                              <div className={`text-[10px] font-semibold ${isSelected ? 'text-sky-200' : 'text-sky-700'}`}>
                                {isSelected ? 'Selected ✓' : 'Tap to select'}
                              </div>
                            </div>
                          </div>
                          <p className={`text-xs leading-relaxed line-clamp-2 flex-1 ${isSelected ? 'text-sky-100/90' : 'text-slate-600'}`}>
                            {s.short_desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {groupedSections.length === 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                No service matched "{svcQuery}". Clear search to browse all categories.
              </div>
            )}
          </div>
        )}

        {/* STAGE 2 — CONTACT DETAILS, PLAN TYPE & LIVE BROWSER GPS */}
        {step === 2 && (
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto form-3d bg-white rounded-3xl p-6 sm:p-8 space-y-5">
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />

            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-[#0C1B33] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Change Services
              </button>
              <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4" />
                Free Site Visit & Quote
              </span>
            </div>

            {/* Selected Services Summary Chips */}
            <div className="flex flex-wrap gap-2">
              {selected.map((s) => (
                <span key={s.name} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#0C1B33] to-sky-700 text-white text-xs font-bold shadow-sm">
                  <Check className="w-3.5 h-3.5 text-sky-300" />
                  {s.name}
                </span>
              ))}
            </div>

            {/* Booking / Package Type Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">Booking / Package Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PLAN_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPlanType(opt.id)}
                    className={`h-10 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      planType === opt.id
                        ? 'bg-sky-600 text-white border-sky-600 shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Date *</label>
                <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Primary Phone (Call) *</label>
                <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 123 4567" className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">WhatsApp / Botim Number *</label>
                <input required type="tel" value={altPhone} onChange={(e) => setAltPhone(e.target.value)} placeholder="+971 55 000 0000" className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]" />
              </div>
            </div>

            {/* Live Browser GPS Location Button */}
            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-[#0C1B33]">Live Location (Browser GPS) *</label>
                <button
                  type="button"
                  onClick={detectLocation}
                  className="btn-talk h-9 px-4 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  {gps.status === 'loading' ? 'Requesting GPS...' : gps.status === 'ok' ? 'GPS Captured ✓' : 'Use Live GPS'}
                </button>
              </div>
              {gps.note && (
                <p className={`text-[11px] font-semibold flex items-center justify-between gap-2 ${gps.status === 'ok' ? 'text-emerald-700' : 'text-amber-800'}`}>
                  <span>{gps.note}</span>
                  {gps.url && (
                    <a href={gps.url} target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center gap-0.5 shrink-0">
                      <MapPin className="w-3 h-3" /> Open Map
                    </a>
                  )}
                </p>
              )}
              <select required value={area} onChange={(e) => setArea(e.target.value)} className="input-3d w-full h-11 px-3 rounded-xl text-sm font-semibold text-[#0C1B33]">
                {areas.map((a) => (
                  <option key={a.slug} value={a.name}>{a.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Exact Address {gps.url ? '(Optional — GPS attached)' : '*'}
              </label>
              <input required={!gps.url} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Building / Villa no., Street, Floor, Apartment" className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]" />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Additional Notes (Optional)</label>
              <textarea rows={2} value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="Any extra details or preferred time slot" className="input-3d w-full p-3.5 rounded-xl text-sm text-[#0C1B33]" />
            </div>

            {err && <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">{err}</div>}
            {cooldown > 0 && <div className="text-xs font-bold text-amber-700">Please retry in {cooldown}s.</div>}

            <div className="pt-2 flex items-center gap-3">
              <button
                disabled={busy || cooldown > 0}
                type="submit"
                className="btn-talk flex-1 h-14 px-6 rounded-2xl bg-gradient-to-r from-[#0C1B33] via-sky-700 to-cyan-500 text-white font-extrabold text-[15px] shadow-[0_14px_30px_-8px_rgba(2,132,199,0.5)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <span>{busy ? 'Saving Booking...' : 'Confirm & Book Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={`tel:+${settings.phone_raw}`}
                aria-label="Call Now"
                className="btn-talk h-14 px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0C1B33] font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Phone className="w-4 h-4 text-sky-600" />
                <span>Call</span>
              </a>
            </div>
          </form>
        )}
      </div>

      {/* COMPACT FLOATING CONFIRM BUTTON WITH TOP COUNT BADGE (positioned cleanly ABOVE WhatsApp — zero overlap!) */}
      {step === 1 && selected.length > 0 && (
        <div className="fixed bottom-20 md:bottom-24 right-4 md:right-6 z-50 animate-fadeInUp">
          <div className="relative">
            <span className="animate-radiate absolute inset-0 rounded-full bg-sky-400 pointer-events-none" />
            <span className="absolute -top-2.5 -right-1.5 z-20 min-w-[24px] h-6 px-1.5 rounded-full bg-emerald-400 text-[#0C1B33] font-extrabold text-xs flex items-center justify-center border-2 border-white shadow-md">
              {selected.length}
            </span>
            <button
              type="button"
              onClick={confirmSelection}
              className="btn-talk relative h-12 px-6 rounded-full bg-gradient-to-r from-[#0C1B33] via-sky-700 to-cyan-500 text-white font-extrabold text-sm shadow-[0_12px_30px_rgba(2,132,199,0.5)] inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Confirm</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
