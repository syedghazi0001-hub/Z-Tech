import React, { useMemo, useState } from 'react';
import { MapPin, LocateFixed, CheckCircle2, Phone, Search, X } from 'lucide-react';
import { fuzzySearchServices } from '../lib/fuzzySearch.js';
import { apiFetch, buildWaLink } from '../lib/api.js';
import { findNearestDubaiArea } from '../lib/dubaiCoords.js';

function WhatsAppIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.01 3C8.83 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.72A13 13 0 0 0 16.01 29C23.18 29 29 23.18 29 16S23.18 3 16.01 3zm0 23.62c-2.05 0-4.06-.56-5.8-1.62l-.42-.25-3.96 1.02 1.06-3.86-.27-.44A10.56 10.56 0 0 1 5.4 16c0-5.85 4.76-10.61 10.61-10.61 5.84 0 10.6 4.76 10.6 10.61 0 5.85-4.76 10.62-10.6 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.73-.98-2.36-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.45 5.48 4.84.77.33 1.36.53 1.83.68.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37z" />
    </svg>
  );
}

export default function BookPage({
  categories = [],
  services = [],
  areas = [],
  settings = {},
  prefillService = '',
  prefillCategory = '',
  prefillArea = '',
  navigate
}) {
  const initialSvc = services.find((s) => s.name === prefillService || s.slug === prefillService);
  const [categorySlug, setCategorySlug] = useState(prefillCategory || initialSvc?.category_slug || '');
  const [serviceName, setServiceName] = useState(initialSvc?.name || prefillService || '');
  const [area, setArea] = useState(prefillArea || areas[0]?.name || 'Dubai Marina');
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [date, setDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [issue, setIssue] = useState('');
  const [website, setWebsite] = useState('');

  const [gps, setGps] = useState({ status: 'idle', lat: '', lng: '', url: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [result, setResult] = useState(null);
  const [svcQuery, setSvcQuery] = useState('');

  const quickMatches = useMemo(() => {
    if (!svcQuery.trim()) return [];
    return fuzzySearchServices(svcQuery, services, categories).slice(0, 6);
  }, [svcQuery, services, categories]);

  const filteredServices = useMemo(() => {
    if (!categorySlug) return services;
    return services.filter((s) => s.category_slug === categorySlug);
  }, [services, categorySlug]);

  const detectLocation = () => {
    if (!window.isSecureContext) {
      setGps({ status: 'error', lat: '', lng: '', url: '', note: 'GPS works on HTTPS sites only. Please type your exact address below.' });
      return;
    }
    if (!navigator.geolocation) {
      setGps({ status: 'error', lat: '', lng: '', url: '', note: 'GPS is not supported in this browser. Please type your exact address below.' });
      return;
    }
    setGps({ status: 'loading', lat: '', lng: '', url: '', note: 'Requesting GPS location...' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const url = `https://maps.google.com/?q=${lat},${lng}`;
        const nearest = findNearestDubaiArea(pos.coords.latitude, pos.coords.longitude, areas);
        setArea(nearest);
        setGps({ status: 'ok', lat, lng, url, note: `Location saved — nearest area selected: ${nearest}` });
      },
      (geoErr) => {
        const message =
          geoErr.code === 1
            ? 'Location permission denied. Allow location in browser settings or type your exact address below.'
            : geoErr.code === 2
            ? 'GPS signal unavailable right now. Please type your exact address below.'
            : 'Location request timed out. Please type your exact address below.';
        setGps({ status: 'error', lat: '', lng: '', url: '', note: message });
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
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

    if (!gps.url && address.trim().length < 4) {
      setErr('Please enter your exact address or capture your live GPS location.');
      return;
    }

    setBusy(true);
    try {
      const chosenService = serviceName || filteredServices[0]?.name || 'General Maintenance';
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          booking_type: 'service',
          category_slug: categorySlug,
          name,
          phone,
          alt_phone: altPhone,
          service: chosenService,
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
    `Hello ${settings.company_name || 'ZH Technical Expert'},\nName: ${name}\nPhone: ${phone}\nWhatsApp/Botim: ${altPhone}\nService: ${serviceName}\nArea: ${area}\nAddress: ${address}${gps.url ? `\nLocation: ${gps.url}` : ''}\nDate: ${date}\nDetails: ${issue}`
  );

  return (
    <section className="min-h-[calc(100svh-4rem)] py-12 sm:py-16 px-4 sm:px-6 bg-[#F8FAFC] flex items-center justify-center">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        {result ? (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="font-display font-bold text-2xl text-[#0C1B33]">Booking Confirmed</h2>
            <p className="text-sm text-slate-600">
              Reference ID: <span className="font-mono font-bold text-[#0C1B33]">{result.booking?.ref_code}</span>
            </p>
            <p className="text-xs text-slate-500">Tap the button below to share this booking summary on WhatsApp.</p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={result.whatsapp_url || fallbackWa}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-6 rounded-xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5" />
                Open WhatsApp
              </a>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="h-12 px-6 rounded-xl border border-slate-300 bg-white text-sm font-bold text-[#0C1B33] hover:bg-slate-50 cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />

            <div className="border-b border-slate-200 pb-4">
              <h1 className="font-display font-bold text-2xl text-[#0C1B33]">Book a Service</h1>
              <p className="text-xs text-slate-500 mt-1">All fields marked * are required for fast dispatch.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Date *</label>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary Phone (Call) *</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+971 50 123 4567"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">WhatsApp / Botim Number *</label>
                <input
                  required
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="+971 55 000 0000"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
                />
              </div>
            </div>

            {/* Quick Fuzzy Service Search */}
            <div className="relative">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Quick Search Service</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={svcQuery}
                  onChange={(e) => setSvcQuery(e.target.value)}
                  placeholder="Type e.g. ac repair, leak, painting, db board..."
                  className="w-full h-11 pl-10 pr-9 rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white text-sm text-[#0C1B33] focus:border-sky-500 outline-none"
                />
                {svcQuery && (
                  <button
                    type="button"
                    onClick={() => setSvcQuery('')}
                    className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Clear service search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {svcQuery.trim() && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto">
                  {quickMatches.length > 0 ? quickMatches.map((m) => (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => {
                        setServiceName(m.name);
                        setCategorySlug(m.category_slug || '');
                        setSvcQuery('');
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-sky-50 border-b border-slate-100 last:border-b-0 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-[#0C1B33]">{m.name}</span>
                      <span className="text-[10px] font-semibold text-sky-700">{m.category_name || 'Service'}</span>
                    </button>
                  )) : (
                    <div className="px-3.5 py-3 text-xs text-slate-500">No exact match — select a service below.</div>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Category</label>
                <select
                  value={categorySlug}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Service *</label>
                <select
                  required
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
                >
                  <option value="">Select service</option>
                  {filteredServices.map((s) => (
                    <option key={s.slug} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">Dubai Area *</label>
                <button
                  type="button"
                  onClick={detectLocation}
                  className="text-xs font-semibold text-sky-700 hover:text-sky-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  {gps.status === 'loading' ? 'Locating...' : gps.status === 'ok' ? 'Location Captured' : 'Use Live GPS'}
                </button>
              </div>
              <select
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
              >
                {areas.map((a) => (
                  <option key={a.slug} value={a.name}>{a.name}</option>
                ))}
              </select>
              {gps.note && (
                <p className={`mt-1.5 text-[11px] font-medium flex items-center justify-between gap-2 ${gps.status === 'ok' ? 'text-emerald-700' : 'text-amber-700'}`}>
                  <span>{gps.note}</span>
                  {gps.url && (
                    <a href={gps.url} target="_blank" rel="noreferrer" className="underline inline-flex items-center gap-0.5 shrink-0">
                      <MapPin className="w-3 h-3" /> Map
                    </a>
                  )}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Exact Address {gps.url ? '(Optional — GPS attached)' : '*'}
              </label>
              <input
                required={!gps.url}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Building / Villa no., Street, Floor, Apartment"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Issue Details (Optional)</label>
              <textarea
                rows={3}
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                placeholder="Brief description of the issue or preferred time window"
                className="w-full p-3.5 rounded-lg border border-slate-300 text-sm text-[#0C1B33] focus:border-[#0C1B33] outline-none"
              />
            </div>

            {err && (
              <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {err}
              </div>
            )}
            {cooldown > 0 && (
              <div className="text-xs font-semibold text-amber-700">Please retry in {cooldown}s.</div>
            )}

            <div className="pt-2 flex items-center gap-3">
              <button
                disabled={busy || cooldown > 0}
                type="submit"
                className="btn-talk flex-1 h-14 px-6 rounded-2xl bg-gradient-to-r from-[#0C1B33] via-[#0F2A4F] to-sky-700 hover:from-sky-600 hover:to-[#0C1B33] text-white font-extrabold text-[15px] shadow-[0_12px_28px_-8px_rgba(12,27,51,0.45)] cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Saving Booking...' : 'Book Now'}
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
    </section>
  );
}
