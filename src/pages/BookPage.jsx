import React, { useMemo, useState } from 'react';
import {
  MapPin, LocateFixed, CheckCircle2, MessageCircle, Calendar, Wrench, ShieldCheck, Phone
} from 'lucide-react';
import { apiFetch, buildWaLink } from '../lib/api.js';
import { findNearestDubaiArea } from '../lib/dubaiCoords.js';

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
  const [bookingType, setBookingType] = useState(
    ['service', 'site_visit', 'amc'].includes(prefillType) ? prefillType : 'service'
  );
  const [categorySlug, setCategorySlug] = useState(
    prefillCategory || initialSvc?.category_slug || ''
  );
  const [serviceName, setServiceName] = useState(initialSvc?.name || prefillService || '');
  const [area, setArea] = useState(prefillArea || areas[0]?.name || 'Dubai Marina');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [issue, setIssue] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot

  const [gps, setGps] = useState({ status: 'idle', lat: '', lng: '', url: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [result, setResult] = useState(null);

  const filteredServices = useMemo(() => {
    if (!categorySlug) return services;
    return services.filter((s) => s.category_slug === categorySlug);
  }, [services, categorySlug]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGps({ status: 'error', lat: '', lng: '', url: '', note: 'GPS not supported on this browser.' });
      return;
    }
    setGps((g) => ({ ...g, status: 'loading', note: 'Detecting your exact location...' }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const url = `https://maps.google.com/?q=${lat},${lng}`;
        const nearest = findNearestDubaiArea(pos.coords.latitude, pos.coords.longitude, areas);
        setArea(nearest);
        setGps({ status: 'ok', lat, lng, url, note: `Location captured! Nearest area auto-selected: ${nearest}` });
      },
      () => {
        setGps({ status: 'error', lat: '', lng: '', url: '', note: 'Could not read GPS permission. Please select your area below.' });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCategoryChange = (slug) => {
    setCategorySlug(slug);
    const list = slug ? services.filter((s) => s.category_slug === slug) : services;
    if (list.length > 0 && !list.some((s) => s.name === serviceName)) {
      setServiceName(list[0].name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const chosenService =
        bookingType === 'amc'
          ? 'Annual Maintenance Contract'
          : bookingType === 'site_visit'
          ? (serviceName || 'Free Site Visit')
          : (serviceName || filteredServices[0]?.name || 'General Maintenance');

      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          booking_type: bookingType,
          category_slug: categorySlug,
          name,
          phone,
          alt_phone: altPhone,
          service: chosenService,
          area,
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
      if (res.whatsapp_url) {
        window.open(res.whatsapp_url, '_blank', 'noopener,noreferrer');
      }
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

  const directWaUrl = buildWaLink(
    settings.whatsapp_raw,
    `Hello ${settings.company_name || 'ZH Technical Expert'}, I want to book ${serviceName || 'maintenance'} in ${area}${gps.url ? `\nLocation: ${gps.url}` : ''}`
  );

  return (
    <section className="min-h-[calc(100svh-4rem)] py-10 sm:py-16 px-4 sm:px-6 bg-gradient-to-br from-[#EEF4FB] via-[#F8FAFC] to-[#E2EEF9] flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* PURE 3D FORM CARD — ZERO HERO BANNER */}
        <div className="form-3d bg-white rounded-[28px] p-6 sm:p-9 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0C1B33] via-sky-500 to-cyan-400" />

          {result ? (
            <div className="py-8 text-center space-y-4 animate-fadeInUp">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="font-display font-extrabold text-2xl text-[#0C1B33]">Booking Saved Live!</h2>
              <p className="text-sm text-slate-600">
                Reference: <span className="font-mono font-bold text-[#0C1B33]">{result.booking?.ref_code}</span>
              </p>
              {gps.url && (
                <a href={gps.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:underline">
                  <MapPin className="w-3.5 h-3.5" /> Live GPS Location Attached
                </a>
              )}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                {result.whatsapp_url && (
                  <a href={result.whatsapp_url} target="_blank" rel="noreferrer" className="btn-wa-3d px-6 h-12 rounded-xl text-sm font-bold inline-flex items-center gap-2 w-full sm:w-auto justify-center">
                    <MessageCircle className="w-4 h-4" /> Send on WhatsApp
                  </a>
                )}
                <button type="button" onClick={() => navigate('/')} className="h-12 px-6 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0C1B33] hover:bg-slate-50 w-full sm:w-auto micro-press cursor-pointer">
                  Back to Home
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Honeypot */}
              <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />

              {/* Booking Type 3D Segmented Toggle */}
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#EEF3F9] border border-slate-200/80 shadow-inner">
                {[
                  ['service', 'Service', Wrench],
                  ['site_visit', 'Free Site Visit', MapPin],
                  ['amc', 'Annual Plan', ShieldCheck]
                ].map(([id, label, Icon]) => {
                  const active = bookingType === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBookingType(id)}
                      className={`h-11 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-all micro-press cursor-pointer ${
                        active
                          ? 'bg-[#0C1B33] text-white shadow-[0_6px_14px_-4px_rgba(12,27,51,0.45)]'
                          : 'text-slate-600 hover:text-[#0C1B33] hover:bg-white/60'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Category -> Service Selection */}
              {bookingType !== 'amc' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
                    <select
                      value={categorySlug}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="input-3d w-full h-12 px-3.5 rounded-xl text-sm font-semibold text-[#0C1B33]"
                    >
                      <option value="">All Categories</option>
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Service *</label>
                    <select
                      required
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="input-3d w-full h-12 px-3.5 rounded-xl text-sm font-semibold text-[#0C1B33]"
                    >
                      <option value="">Select a service</option>
                      {filteredServices.map((s) => (
                        <option key={s.slug} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Live GPS Location Tracker + Nearest Area Auto-Select */}
              <div className="rounded-2xl bg-[#F4F8FD] border border-sky-200/80 p-4 space-y-3 shadow-[inset_0_2px_6px_rgba(14,165,233,0.06)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs font-bold text-[#0C1B33] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-sky-600" />
                    Location & Dubai Area
                  </div>
                  <button
                    type="button"
                    onClick={detectLocation}
                    className="h-9 px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm micro-press cursor-pointer"
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    {gps.status === 'loading' ? 'Locating...' : gps.status === 'ok' ? 'Location Captured' : 'Track My Live Location'}
                  </button>
                </div>

                {gps.note && (
                  <div className={`text-[11px] font-semibold flex items-center justify-between gap-2 ${gps.status === 'ok' ? 'text-emerald-700' : gps.status === 'error' ? 'text-amber-700' : 'text-sky-700'}`}>
                    <span>{gps.note}</span>
                    {gps.url && (
                      <a href={gps.url} target="_blank" rel="noreferrer" className="underline shrink-0">View Map</a>
                    )}
                  </div>
                )}

                <select
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="input-3d w-full h-11 px-3.5 rounded-xl text-sm font-semibold text-[#0C1B33] bg-white"
                >
                  {areas.map((a) => (
                    <option key={a.slug} value={a.name}>{a.name}</option>
                  ))}
                </select>
              </div>

              {/* Name & Phones */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Full Name *</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="input-3d w-full h-12 px-3.5 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Preferred Date *</label>
                  <div className="relative">
                    <input required type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-3d w-full h-12 px-3.5 rounded-xl text-sm" />
                    <Calendar className="w-4 h-4 text-slate-400 pointer-events-none hidden" />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Primary Phone / Call *</label>
                  <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+971 50 123 4567" className="input-3d w-full h-12 px-3.5 rounded-xl text-sm" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">WhatsApp / Alternate Phone *</label>
                  <input required type="tel" value={altPhone} onChange={(e) => setAltPhone(e.target.value)} placeholder="+971 55 000 0000" className="input-3d w-full h-12 px-3.5 rounded-xl text-sm" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Issue / Property Details *</label>
                <textarea required rows={3} value={issue} onChange={(e) => setIssue(e.target.value)} placeholder="Describe the issue, villa/apartment number, or preferred time window..." className="input-3d w-full p-3.5 rounded-xl text-sm" />
              </div>

              {err && <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">{err}</div>}
              {cooldown > 0 && <div className="text-xs font-bold text-amber-700">Rate limit active — please retry in {cooldown}s</div>}

              {/* Bottom Dual Actions: Save + WhatsApp & Direct Call */}
              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <button
                  disabled={busy || cooldown > 0}
                  type="submit"
                  className="btn-primary-3d flex-1 h-12 sm:h-13 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4" />
                  {busy ? 'Saving...' : 'Confirm Booking & Open WhatsApp'}
                </button>
                <a
                  href={directWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-wa-3d h-12 px-5 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <Phone className="w-4 h-4" /> WhatsApp Direct
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
