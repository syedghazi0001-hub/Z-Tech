import React, { useMemo, useState } from 'react';
import {
  MapPin, LocateFixed, CheckCircle2, Phone, Search, X,
  Layers, Sparkles, Check, ArrowRight, PackagePlus
} from 'lucide-react';
import { apiFetch, buildWaLink } from '../lib/api.js';
import { findNearestDubaiArea } from '../lib/dubaiCoords.js';
import { fuzzySearchServices } from '../lib/fuzzySearch.js';
import ServiceIcon from '../components/IconMap.jsx';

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
  prefillType = 'service',
  navigate
}) {
  const initialSvc = services.find((s) => s.name === prefillService || s.slug === prefillService);
  const [filterCat, setFilterCat] = useState(prefillCategory || '');
  const [svcQuery, setSvcQuery] = useState('');
  const [packageMode, setPackageMode] = useState(prefillType === 'package');
  const [selectedServices, setSelectedServices] = useState(() => {
    if (initialSvc?.name) return [initialSvc.name];
    if (prefillService) return [prefillService];
    return [];
  });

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

  const visibleServices = useMemo(() => {
    const base = svcQuery.trim()
      ? fuzzySearchServices(svcQuery, services, categories)
      : services;
    if (!filterCat) return base;
    return base.filter((s) => s.category_slug === filterCat);
  }, [svcQuery, services, categories, filterCat]);

  const toggleService = (svc) => {
    setErr('');
    if (packageMode) {
      setSelectedServices((prev) =>
        prev.includes(svc.name) ? prev.filter((x) => x !== svc.name) : [...prev, svc.name]
      );
    } else {
      setSelectedServices([svc.name]);
    }
  };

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
        setGps({ status: 'ok', lat, lng, url, note: `Location saved — nearest area: ${nearest}` });
      },
      (geoErr) => {
        const message =
          geoErr.code === 1
            ? 'Location permission denied. Allow location or type your exact address below.'
            : geoErr.code === 2
            ? 'GPS signal unavailable right now. Please type your exact address below.'
            : 'Location request timed out. Please type your exact address below.';
        setGps({ status: 'error', lat: '', lng: '', url: '', note: message });
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');

    if (selectedServices.length === 0) {
      setErr('Please select at least one service in Step 1.');
      return;
    }
    if (!gps.url && address.trim().length < 4) {
      setErr('Please enter your exact address or capture your live GPS location.');
      return;
    }

    const chosenService =
      selectedServices.length > 1
        ? `Custom Package: ${selectedServices.join(', ')}`
        : selectedServices[0];

    setBusy(true);
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          booking_type: packageMode || selectedServices.length > 1 ? 'package' : 'service',
          category_slug: filterCat,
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
    `Hello ${settings.company_name || 'ZH Technical Expert'},\nName: ${name}\nPhone: ${phone}\nWhatsApp/Botim: ${altPhone}\nService: ${selectedServices.join(', ')}\nArea: ${area}\nAddress: ${address}${gps.url ? `\nLocation: ${gps.url}` : ''}\nDate: ${date}\nDetails: ${issue}`
  );

  return (
    <section className="min-h-[calc(100svh-4rem)] py-10 sm:py-14 px-4 sm:px-6 bg-gradient-to-br from-sky-50 via-[#F4F7FB] to-indigo-50/70">
      <div className="max-w-3xl mx-auto">
        {result ? (
          <div className="form-3d bg-white rounded-3xl p-8 sm:p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h2 className="font-display font-extrabold text-3xl text-[#0C1B33]">Booking Confirmed!</h2>
            <p className="text-sm text-slate-600">
              Reference ID: <span className="font-mono font-bold text-sky-700">{result.booking?.ref_code}</span>
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">Tap below to share your booking summary instantly on WhatsApp for priority dispatch.</p>
            <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
              <a
                href={result.whatsapp_url || fallbackWa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-talk h-13 py-3.5 px-7 rounded-2xl bg-[#25D366] hover:bg-[#20BD5A] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-lg"
              >
                <WhatsAppIcon className="w-5 h-5" />
                Send on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-talk h-13 py-3.5 px-7 rounded-2xl border border-slate-300 bg-white text-sm font-bold text-[#0C1B33] hover:bg-slate-50 cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden="true" />

            {/* Vibrant Page Title Banner */}
            <div className="rounded-3xl bg-gradient-to-r from-[#0C1B33] via-[#0F2C59] to-[#0284C7] text-white p-6 sm:p-8 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">Book a Technician</h1>
                <p className="text-xs sm:text-sm text-sky-100/90 mt-1">Search services, build a custom package, and schedule fast Dubai dispatch.</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/amc')}
                className="btn-talk animate-softBlink self-start sm:self-auto h-10 px-4 rounded-full bg-white text-[#0C1B33] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                View All Packages
              </button>
            </div>

            {/* STEP 1 — SELECT SERVICE(S) WITH TOP FUZZY SEARCH & CUSTOM PACKAGE MODE */}
            <div className="form-3d bg-white rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white font-display font-extrabold text-sm flex items-center justify-center shadow-sm">
                    1
                  </span>
                  <h2 className="font-display font-extrabold text-lg text-[#0C1B33]">Select Service</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setPackageMode((m) => !m)}
                  className={`btn-talk h-9 px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                    packageMode
                      ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-md'
                      : 'bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100'
                  }`}
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  {packageMode ? 'Custom Package ON' : 'Build Custom Package'}
                </button>
              </div>

              {/* TOP Typo-Tolerant Search Bar */}
              <div className="relative">
                <Search className="w-5 h-5 text-sky-600 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={svcQuery}
                  onChange={(e) => setSvcQuery(e.target.value)}
                  placeholder="Search any service (even partial or misspelled, e.g. ac repir, leak, paint)..."
                  aria-label="Search service to book"
                  className="input-3d w-full h-12 pl-12 pr-10 rounded-2xl text-sm font-medium text-[#0C1B33]"
                />
                {svcQuery && (
                  <button
                    type="button"
                    onClick={() => setSvcQuery('')}
                    className="w-7 h-7 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setFilterCat('')}
                  className={`px-3.5 h-8 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    !filterCat ? 'bg-[#0C1B33] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  All ({services.length})
                </button>
                {categories.map((c) => {
                  const active = filterCat === c.slug;
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      onClick={() => setFilterCat(active ? '' : c.slug)}
                      className={`px-3.5 h-8 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        active ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-800'
                      }`}
                    >
                      <ServiceIcon name={c.icon} className="w-3 h-3" />
                      {c.name}
                    </button>
                  );
                })}
              </div>

              {/* Selected Service Chips */}
              {selectedServices.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Selected:</span>
                  {selectedServices.map((sName) => (
                    <span
                      key={sName}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {sName}
                      <button
                        type="button"
                        onClick={() => setSelectedServices((prev) => prev.filter((x) => x !== sName))}
                        className="hover:text-red-600 cursor-pointer"
                        aria-label={`Remove ${sName}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Scrollable All-Services Card Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1 pt-1">
                {visibleServices.map((s) => {
                  const chosen = selectedServices.includes(s.name);
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      onClick={() => toggleService(s)}
                      className={`text-left p-3 rounded-2xl border flex items-center gap-3 transition-all cursor-pointer ${
                        chosen
                          ? 'bg-gradient-to-r from-[#0C1B33] to-sky-700 text-white border-sky-400 shadow-lg scale-[1.01]'
                          : 'bg-slate-50 hover:bg-sky-50/70 text-[#0C1B33] border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${chosen ? 'bg-white/20 text-white' : 'bg-white text-sky-600 border border-slate-200'}`}>
                        <ServiceIcon name={s.icon} className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display font-bold text-xs sm:text-sm truncate">{s.name}</div>
                        <div className={`text-[10px] font-semibold truncate ${chosen ? 'text-sky-200' : 'text-slate-500'}`}>
                          {s.category_name || 'Technical Service'}
                        </div>
                      </div>
                      {chosen && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
                    </button>
                  );
                })}
                {visibleServices.length === 0 && (
                  <div className="col-span-full py-6 text-center text-xs text-slate-500">
                    No exact service matched "{svcQuery}". Clear search to browse all services.
                  </div>
                )}
              </div>
            </div>

            {/* STEP 2 — CONTACT, DATE & LOCATION */}
            <div className="form-3d bg-white rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-2.5 pb-1">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-display font-extrabold text-sm flex items-center justify-center shadow-sm">
                  2
                </span>
                <h2 className="font-display font-extrabold text-lg text-[#0C1B33]">Your Details & Location</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Full Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Preferred Date *</label>
                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Primary Phone (Call) *</label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+971 50 123 4567"
                    className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">WhatsApp / Botim Number *</label>
                  <input
                    required
                    type="tel"
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value)}
                    placeholder="+971 55 000 0000"
                    className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">Dubai Area *</label>
                  <button
                    type="button"
                    onClick={detectLocation}
                    className="text-xs font-bold text-sky-700 hover:text-sky-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <LocateFixed className="w-3.5 h-3.5" />
                    {gps.status === 'loading' ? 'Locating...' : gps.status === 'ok' ? 'GPS Captured' : 'Use Live GPS'}
                  </button>
                </div>
                <select
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="input-3d w-full h-11 px-3 rounded-xl text-sm font-semibold text-[#0C1B33]"
                >
                  {areas.map((a) => (
                    <option key={a.slug} value={a.name}>{a.name}</option>
                  ))}
                </select>
                {gps.note && (
                  <p className={`mt-1.5 text-[11px] font-semibold flex items-center justify-between gap-2 ${gps.status === 'ok' ? 'text-emerald-700' : 'text-amber-700'}`}>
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
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Exact Address {gps.url ? '(Optional — GPS attached)' : '*'}
                </label>
                <input
                  required={!gps.url}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Building / Villa no., Street, Floor, Apartment"
                  className="input-3d w-full h-11 px-3.5 rounded-xl text-sm text-[#0C1B33]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Issue Details (Optional)</label>
                <textarea
                  rows={2}
                  value={issue}
                  onChange={(e) => setIssue(e.target.value)}
                  placeholder="Any extra note or preferred time slot"
                  className="input-3d w-full p-3.5 rounded-xl text-sm text-[#0C1B33]"
                />
              </div>

              {err && (
                <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                  {err}
                </div>
              )}
              {cooldown > 0 && (
                <div className="text-xs font-bold text-amber-700">Please retry in {cooldown}s.</div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  disabled={busy || cooldown > 0}
                  type="submit"
                  className="btn-talk flex-1 h-14 px-6 rounded-2xl bg-gradient-to-r from-[#0C1B33] via-sky-700 to-cyan-500 text-white font-extrabold text-[15px] shadow-[0_14px_30px_-8px_rgba(2,132,199,0.5)] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <span>{busy ? 'Saving Booking...' : packageMode && selectedServices.length > 1 ? `Book Custom Package (${selectedServices.length})` : 'Confirm & Book Now'}</span>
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
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
