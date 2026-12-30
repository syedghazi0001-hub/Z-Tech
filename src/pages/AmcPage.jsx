import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import { apiFetch } from '../lib/api.js';

export default function AmcPage({ plans = [], areas = [], navigate }) {
  const [selectedPlan, setSelectedPlan] = useState(plans[1]?.name || plans[0]?.name || 'Annual Maintenance Plan');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    alt_phone: '',
    area: areas[0]?.name || 'Dubai Marina',
    address: '',
    preferred_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    issue: ''
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(null);

  const submitAmc = async (e) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const res = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          booking_type: 'amc',
          category_slug: 'all',
          name: form.name,
          phone: form.phone,
          alt_phone: form.alt_phone,
          service: `AMC: ${selectedPlan}`,
          area: form.area,
          address: form.address,
          preferred_date: form.preferred_date,
          issue: form.issue || `Interested in ${selectedPlan}.`,
          idempotency_key: crypto.randomUUID()
        })
      });
      setDone(res);
    } catch (error) {
      setErr(error.message || 'Could not submit request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <section className="pt-14 pb-16 px-5 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 uppercase tracking-wider mb-3">
            <ShieldCheck className="w-4 h-4" />
            Annual Maintenance Contracts
          </div>
          <SectionHeading>All Packages & Annual Plans</SectionHeading>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
          {plans.map((plan) => {
            const active = selectedPlan === plan.name;
            const features = Array.isArray(plan.features) ? plan.features : [];
            return (
              <div
                key={plan.id || plan.slug}
                className={`relative rounded-2xl p-6 sm:p-7 border flex flex-col transition-all duration-250 hover:-translate-y-1.5 hover:shadow-xl ${
                  active || plan.is_popular
                    ? 'bg-[#0C1B33] text-white border-[#0C1B33]'
                    : 'bg-white text-[#0C1B33] border-slate-200'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-sky-500 text-white text-[10px] font-bold uppercase tracking-wider">
                    {plan.badge}
                  </span>
                )}
                <h2 className="font-display font-bold text-xl">{plan.name}</h2>
                <p className={`text-xs mt-1 ${active || plan.is_popular ? 'text-sky-200' : 'text-slate-500'}`}>{plan.subtitle}</p>
                <div className={`mt-4 text-xs font-bold uppercase tracking-wider ${active || plan.is_popular ? 'text-sky-300' : 'text-sky-700'}`}>
                  {plan.price_note || 'Confirm with Hassan'}
                </div>

                <ul className="mt-5 space-y-2.5 flex-1">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${active || plan.is_popular ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      <span className={active || plan.is_popular ? 'text-slate-200' : 'text-slate-600'}>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(plan.name);
                    document.getElementById('amc-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-6 w-full h-11 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    active || plan.is_popular ? 'bg-sky-400 hover:bg-sky-300 text-[#0C1B33]' : 'bg-[#0C1B33] hover:bg-sky-600 text-white'
                  }`}
                >
                  Choose Plan <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div id="amc-form" className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-display font-bold text-2xl text-[#0C1B33]">Request AMC Quote</h2>
          <p className="text-xs text-slate-500 mt-1">Selected Plan: <span className="font-bold text-[#0C1B33]">{selectedPlan}</span></p>

          {done ? (
            <div className="mt-6 py-4 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <div className="font-display font-bold text-lg text-[#0C1B33]">Request Saved ({done.booking?.ref_code})</div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                {done.whatsapp_url && (
                  <a href={done.whatsapp_url} target="_blank" rel="noopener noreferrer" className="h-11 px-6 rounded-lg bg-[#25D366] text-white text-sm font-bold inline-flex items-center justify-center">
                    Open WhatsApp
                  </a>
                )}
                <button type="button" onClick={() => navigate('/')} className="h-11 px-6 rounded-lg border border-slate-300 text-sm font-bold text-[#0C1B33]">Back to Home</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submitAmc} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Primary Phone *</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+971 50 ..." className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">WhatsApp / Botim *</label>
                  <input required value={form.alt_phone} onChange={(e) => setForm({ ...form, alt_phone: e.target.value })} placeholder="+971 55 ..." className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Dubai Area *</label>
                  <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm">
                    {areas.map((a) => <option key={a.slug} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Exact Address *</label>
                  <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Villa / Building, Street" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Inspection Date *</label>
                  <input required type="date" value={form.preferred_date} onChange={(e) => setForm({ ...form, preferred_date: e.target.value })} className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Property Details</label>
                <textarea rows={2} value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} placeholder="e.g. 3BR villa, 4 ducted AC units" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
              </div>
              {err && <div className="text-xs font-semibold text-red-600">{err}</div>}
              <button disabled={busy} type="submit" className="w-full h-12 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60">
                {busy ? 'Saving...' : 'Request AMC Quote'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
