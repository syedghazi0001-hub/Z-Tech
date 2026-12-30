import React, { useEffect, useState } from 'react';
import { Send, CheckCircle2, MessageCircle, Lock, Database } from 'lucide-react';
import { apiFetch } from '../lib/api.js';

function makeIdemKey() {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID();
  } catch {}
  return `bk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function BookingForm({ services, areas, prefillService = '', prefillArea = '', navigate }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    name: '',
    phone: '',
    service: prefillService || services[0]?.name || 'AC Repair & Maintenance',
    area: prefillArea || areas[0]?.name || 'Dubai Marina',
    date: today,
    issue: '',
    website_url: ''
  });
  const [idemKey, setIdemKey] = useState(makeIdemKey);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [done, setDone] = useState(null);

  useEffect(() => {
    if (prefillService) setForm((f) => ({ ...f, service: prefillService }));
  }, [prefillService]);

  useEffect(() => {
    if (prefillArea) setForm((f) => ({ ...f, area: prefillArea }));
  }, [prefillArea]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy || cooldown > 0) return;
    setError('');
    setBusy(true);
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({ ...form, idempotency_key: idemKey })
      });
      setDone(res);
      setForm((f) => ({ ...f, name: '', phone: '', issue: '', website_url: '' }));
      setIdemKey(makeIdemKey());
    } catch (err) {
      if (err.status === 429 && err.retryAfterSec) {
        setCooldown(err.retryAfterSec);
      }
      setError(err.message || 'Could not submit booking.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="booking" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#0C1B33]">Book a Free Site Visit</h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base leading-relaxed">
              Your booking is saved directly in the secure Cloudflare D1 Admin Panel and prepares an instant WhatsApp message with your reference code.
            </p>
            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 border border-sky-100 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-[#0C1B33] text-sm">Day-1 Security Shield</div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">Protected by D1 sliding-window rate limits, honeypot bot trap, spam sanitizer, and idempotency keys.</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 border border-teal-100 flex items-center justify-center shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-[#0C1B33] text-sm">Ready for 100+ Concurrent Visitors</div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">Indexed Cloudflare D1 SQLite queries with atomic writes and instant admin sync.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#F4F7FB] rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="hidden" aria-hidden="true">
                <input type="text" name="website_url" tabIndex={-1} autoComplete="off" value={form.website_url} onChange={(e) => setForm({ ...form, website_url: e.target.value })} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Full Name *</label>
                  <input required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Tariq Al Mansoori" className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Phone / WhatsApp *</label>
                  <input required type="tel" maxLength={20} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+971 5X XXX XXXX" className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Service *</label>
                  <select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
                    {services.map((s) => <option key={s.slug} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Dubai Area *</label>
                  <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500">
                    {areas.map((a) => <option key={a.slug} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Preferred Date *</label>
                <input required type="date" min={today} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full h-12 px-3.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Issue Details *</label>
                <textarea required rows={3} maxLength={500} value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} placeholder="Describe the issue briefly..." className="w-full p-3.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500" />
              </div>

              {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}
              {cooldown > 0 && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-bold text-amber-800">Rate limit active — retry in {cooldown}s</div>}

              <button type="submit" disabled={busy || cooldown > 0} className="btn-primary-3d w-full h-12 rounded-xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 disabled:opacity-60">
                <Send className="w-4 h-4" />
                {busy ? 'Saving to database...' : 'Save Booking & Open WhatsApp'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {done && (
        <div className="fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-display font-extrabold text-xl text-[#0C1B33]">Booking Confirmed</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Saved with reference <span className="font-bold text-[#0C1B33]">{done.booking?.ref_code}</span>. Send the ready WhatsApp message below for instant dispatch confirmation.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              {done.whatsapp_url && (
                <a href={done.whatsapp_url} target="_blank" rel="noreferrer" className="btn-wa-3d w-full h-12 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Open WhatsApp Message
                </a>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button type="button" onClick={() => { setDone(null); navigate('/admin'); }} className="h-11 rounded-xl border border-slate-300 text-[#0C1B33] font-semibold text-sm">Admin Panel</button>
                <button type="button" onClick={() => setDone(null)} className="h-11 rounded-xl bg-slate-100 text-slate-700 font-semibold text-sm">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
