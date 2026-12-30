import React, { useState } from 'react';
import { ShieldCheck, CheckCircle2, ArrowRight, Building2, Home, Sparkles, MessageCircle } from 'lucide-react';
import SectionHeading from '../components/SectionHeading.jsx';
import Reveal from '../components/Reveal.jsx';
import { apiFetch } from '../lib/api.js';

const AMC_PLANS = [
  {
    id: 'apartment-essential',
    name: 'Apartment Essential',
    subtitle: 'Studios, 1BR & 2BR Apartments',
    icon: Home,
    tone: 'from-sky-500 to-cyan-600',
    features: [
      '2 scheduled AC preventive services / year',
      '1 electrical & DB safety inspection / year',
      '1 plumbing & leak check / year',
      'Priority 24/7 emergency callout support',
      'Free labor on minor adjustments (parts extra)'
    ]
  },
  {
    id: 'villa-complete',
    name: 'Villa Complete Care',
    subtitle: 'Townhouses & Family Villas',
    icon: Sparkles,
    badge: 'Most Popular',
    tone: 'from-[#0C1B33] to-sky-700',
    features: [
      '3 scheduled AC services across all zones / year',
      '2 full electrical & plumbing inspections / year',
      '1 water tank sanitization check / year',
      '1 handyman / carpentry tune-up visit',
      'Dedicated WhatsApp coordinator & priority ETA'
    ]
  },
  {
    id: 'commercial-pro',
    name: 'Commercial & Office Pro',
    subtitle: 'Offices, Clinics & Retail Spaces',
    icon: Building2,
    tone: 'from-teal-600 to-emerald-600',
    features: [
      'Quarterly HVAC & filter deep maintenance',
      'Bi-annual DB panel load & safety testing',
      'Off-hours & weekend visit scheduling',
      'Preventive plumbing & drain flush schedule',
      'Monthly service log & warranty documentation'
    ]
  }
];

export default function AmcPage({ areas = [], settings = {}, navigate }) {
  const [selectedPlan, setSelectedPlan] = useState('Villa Complete Care');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    alt_phone: '',
    area: areas[0]?.name || 'Dubai Marina',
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
          preferred_date: form.preferred_date,
          issue: form.issue || `Interested in ${selectedPlan} annual maintenance contract.`,
          idempotency_key: crypto.randomUUID()
        })
      });
      setDone(res);
      if (res.whatsapp_url) {
        window.open(res.whatsapp_url, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      setErr(error.message || 'Could not submit request. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-24">
      <section className="pt-14 pb-16 px-5 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        <Reveal variant="up" className="mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-bold mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            Annual Maintenance Contracts (AMC)
          </div>
          <SectionHeading>Annual Maintenance Plans</SectionHeading>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
          {AMC_PLANS.map((plan) => {
            const Icon = plan.icon;
            const active = selectedPlan === plan.name;
            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-6 sm:p-7 border transition-all duration-300 flex flex-col card-3d ${
                  active
                    ? 'bg-[#0C1B33] text-white border-[#0C1B33] shadow-2xl scale-[1.01]'
                    : 'bg-white text-[#0C1B33] border-slate-200 shadow-sm'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-sky-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-md">
                    {plan.badge}
                  </span>
                )}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${plan.tone} text-white flex items-center justify-center mb-5 shadow-md`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="font-display font-extrabold text-xl">{plan.name}</h2>
                <p className={`text-xs mt-1 ${active ? 'text-sky-200' : 'text-slate-500'}`}>{plan.subtitle}</p>
                <div className={`mt-4 text-xs font-bold uppercase tracking-wider ${active ? 'text-sky-300' : 'text-sky-700'}`}>
                  Pricing: Confirm with Hassan (Custom Quote)
                </div>

                <ul className="mt-5 space-y-2.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${active ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      <span className={active ? 'text-slate-200' : 'text-slate-600'}>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(plan.name);
                    document.getElementById('amc-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-6 w-full h-11 rounded-xl font-bold text-sm inline-flex items-center justify-center gap-2 transition-all micro-press cursor-pointer ${
                    active ? 'bg-sky-400 hover:bg-sky-300 text-[#0C1B33]' : 'bg-[#0C1B33] hover:bg-sky-600 text-white'
                  }`}
                >
                  Select Plan <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* AMC INQUIRY FORM */}
        <div id="amc-form" className="max-w-2xl mx-auto">
          <div className="form-3d bg-white rounded-3xl p-6 sm:p-8">
            <h2 className="font-display font-extrabold text-2xl text-[#0C1B33]">Request AMC Quote & Free Inspection</h2>
            <p className="text-sm text-slate-500 mt-1">Selected Plan: <span className="font-bold text-sky-700">{selectedPlan}</span></p>

            {done ? (
              <div className="mt-6 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <div className="font-display font-bold text-lg text-emerald-900">Request Received! ({done.booking?.ref_code})</div>
                <p className="text-sm text-emerald-800">Our team will contact you to schedule your free property assessment.</p>
                {done.whatsapp_url && (
                  <a href={done.whatsapp_url} target="_blank" rel="noreferrer" className="btn-wa-3d px-6 h-11 rounded-xl text-sm font-bold inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" /> Open WhatsApp Summary
                  </a>
                )}
                <div>
                  <button type="button" onClick={() => navigate('/')} className="text-xs font-bold text-slate-600 hover:text-[#0C1B33] mt-2">
                    ← Back to Home
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitAmc} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Full Name *</label>
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className="input-3d w-full h-11 px-3.5 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Primary Phone *</label>
                    <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+971 50 ..." className="input-3d w-full h-11 px-3.5 rounded-xl text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">WhatsApp / Alt Phone</label>
                    <input value={form.alt_phone} onChange={(e) => setForm({ ...form, alt_phone: e.target.value })} placeholder="Optional alternate number" className="input-3d w-full h-11 px-3.5 rounded-xl text-sm" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Dubai Area *</label>
                    <select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input-3d w-full h-11 px-3 rounded-xl text-sm font-medium">
                      {areas.map((a) => <option key={a.slug} value={a.name}>{a.name}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Preferred Inspection Date *</label>
                  <input required type="date" value={form.preferred_date} onChange={(e) => setForm({ ...form, preferred_date: e.target.value })} className="input-3d w-full h-11 px-3.5 rounded-xl text-sm" />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">Property Details (Bedrooms, AC units, etc.)</label>
                  <textarea rows={3} value={form.issue} onChange={(e) => setForm({ ...form, issue: e.target.value })} placeholder="e.g. 3BR villa, 4 ducted AC units, need annual preventive plan" className="input-3d w-full p-3.5 rounded-xl text-sm" />
                </div>

                {err && <div className="text-xs font-bold text-red-600">{err}</div>}

                <button disabled={busy} type="submit" className="btn-primary-3d w-full h-12 rounded-xl font-bold text-sm cursor-pointer disabled:opacity-60">
                  {busy ? 'Submitting...' : 'Save AMC Request & Send on WhatsApp'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
