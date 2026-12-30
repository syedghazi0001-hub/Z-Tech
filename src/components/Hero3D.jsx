import React from 'react';
import { MessageCircle, PhoneCall, ShieldCheck, Clock, ClipboardCheck, Zap, Droplets, Wind } from 'lucide-react';
import { buildWaLink } from '../lib/api.js';

export default function Hero3D({ settings }) {
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I would like to book a free site visit in Dubai.`);

  return (
    <section className="relative bg-gradient-to-br from-[#071326] via-[#0C1B33] to-[#0E2A47] text-white overflow-hidden">
      <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #38BDF8 1px, transparent 0)', backgroundSize: '36px 36px' }} />
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-sky-500/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] text-white">
              {settings.hero_headline.split(',')[0]},
              <br />
              <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                {settings.hero_headline.split(',')[1] || 'We Do It All'}
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              {settings.hero_subtext}
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3.5">
              <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d px-7 py-4 rounded-xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2.5">
                <MessageCircle className="w-5 h-5" />
                Book on WhatsApp
              </a>
              <a href={`tel:+${settings.phone_raw}`} className="btn-primary-3d px-7 py-4 rounded-xl font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2.5">
                <PhoneCall className="w-5 h-5" />
                Call Now
              </a>
            </div>

            <div className="mt-9 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-[13px] font-semibold text-slate-200">
              <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />Licensed & Insured</div>
              <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-sky-400 shrink-0" />24/7 Dispatch</div>
              <div className="flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-sky-400 shrink-0" />Free Site Visit</div>
              <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-sky-400 shrink-0" />Same-Day Service</div>
            </div>
          </div>

          <div className="lg:col-span-6 perspective-hero">
            <div className="relative mx-auto max-w-xl">
              <div className="hero-frame-3d rounded-3xl overflow-hidden bg-slate-900 border border-sky-300/20 aspect-[4/3] relative">
                <img src="/images/hero-technician.jpg" alt="ZH Technical Expert technician inspecting AC thermostat in Dubai villa" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071326]/70 via-transparent to-transparent" />
              </div>

              <div className="hidden sm:flex float-card absolute -top-5 -left-5 bg-white text-[#0C1B33] rounded-2xl px-4 py-3 shadow-2xl border border-slate-200 items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                  <Droplets className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <div className="font-display font-extrabold text-sm">Plumbing & Leaks</div>
                  <div className="text-[11px] text-slate-500 font-medium">24/7 Emergency Team</div>
                </div>
              </div>

              <div className="hidden sm:flex float-card-delay absolute -bottom-5 -right-4 bg-[#0C1B33]/95 backdrop-blur-md text-white rounded-2xl px-4 py-3 shadow-2xl border border-sky-400/35 items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                  <Wind className="w-5 h-5" />
                </div>
                <div className="leading-tight">
                  <div className="font-display font-extrabold text-sm">AC & Cooling</div>
                  <div className="text-[11px] text-sky-200 font-medium">45–90 Min Dubai Arrival</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
