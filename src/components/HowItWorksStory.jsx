import React, { useEffect, useState } from 'react';
import { Check, CheckCheck, MapPin, CreditCard, ShieldCheck, ClipboardCheck, MessageCircle } from 'lucide-react';

export default function HowItWorksStory() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % 3), 4200);
    return () => clearInterval(t);
  }, []);

  const steps = [
    { id: 0, num: '1', title: 'Message on WhatsApp', desc: 'Send your issue & Dubai area — instant dispatch reply.', color: 'bg-emerald-500' },
    { id: 1, num: '2', title: 'Free Site Visit & Quote', desc: 'Technician visits for free and shares a written price upfront.', color: 'bg-sky-500' },
    { id: 2, num: '3', title: 'Work Done, Pay After', desc: 'Inspect finished work first, then pay with zero advance risk.', color: 'bg-indigo-600' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Left Interactive Step Controls */}
      <div className="lg:col-span-5 space-y-4">
        {steps.map((st) => {
          const active = step === st.id;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStep(st.id)}
              className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-4 ${
                active
                  ? 'bg-white border-slate-300 shadow-lg translate-x-1'
                  : 'bg-transparent border-slate-200/80 hover:bg-white/70 opacity-75 hover:opacity-100'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl ${active ? st.color + ' text-white shadow-md' : 'bg-slate-200 text-slate-600'} font-display font-extrabold text-sm flex items-center justify-center shrink-0 transition-colors`}>
                {st.num}
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-[#0C1B33]">{st.title}</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{st.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Colorful 2D Animated Motion Stage */}
      <div className="lg:col-span-7">
        <div className="relative bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden min-h-[360px] sm:min-h-[400px] flex items-center justify-center p-6 sm:p-10">
          {/* Subtle colorful animated stage tint */}
          <div
            className={`absolute inset-0 transition-colors duration-700 ${
              step === 0
                ? 'bg-gradient-to-br from-emerald-50 via-white to-teal-50'
                : step === 1
                ? 'bg-gradient-to-br from-sky-50 via-white to-cyan-50'
                : 'bg-gradient-to-br from-indigo-50 via-white to-emerald-50'
            }`}
          />

          {/* SCENE 1: WHATSAPP PHONE CHAT */}
          {step === 0 && (
            <div className="relative z-10 w-full max-w-[300px] bg-[#0B141A] rounded-[2.2rem] p-2.5 shadow-2xl border-4 border-slate-800 animate-[fadeIn_0.4s_ease]">
              <div className="bg-[#EFEAE2] rounded-[1.7rem] overflow-hidden">
                <div className="bg-[#075E54] text-white px-4 py-3 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-400 text-[#075E54] font-bold text-xs flex items-center justify-center">ZH</div>
                  <div className="leading-tight">
                    <div className="text-xs font-bold">ZH Technical Expert</div>
                    <div className="text-[10px] text-emerald-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                      online
                    </div>
                  </div>
                  <MessageCircle className="w-4 h-4 ml-auto text-emerald-200" />
                </div>

                <div className="p-3.5 space-y-2.5 text-[11px] min-h-[210px]">
                  <div className="ml-auto max-w-[85%] bg-[#D9FDD3] text-slate-900 rounded-xl rounded-tr-sm px-3 py-2 shadow-sm">
                    Salam! AC cooling slow hai in Dubai Marina.
                    <div className="flex justify-end mt-0.5 text-sky-600"><CheckCheck className="w-3.5 h-3.5" /></div>
                  </div>
                  <div className="mr-auto max-w-[88%] bg-white text-slate-800 rounded-xl rounded-tl-sm px-3 py-2 shadow-sm">
                    <span className="font-bold text-emerald-700">Free Site Visit Booked!</span>
                    <div className="text-slate-600 mt-0.5">Our technician can reach in 45–90 mins.</div>
                    <div className="text-[9px] text-slate-400 text-right mt-0.5">Just now</div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-sm text-[10px] font-semibold text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.3s]" />
                    Dispatching technician
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 2: FREE SITE VISIT & QUOTE */}
          {step === 1 && (
            <div className="relative z-10 w-full max-w-md space-y-4">
              <div className="bg-white rounded-2xl border border-sky-200 shadow-lg p-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-500 text-white flex items-center justify-center shrink-0 shadow-md">
                  <MapPin className="w-7 h-7 animate-bounce" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-600">Technician Arrived</div>
                  <div className="font-display font-extrabold text-lg text-[#0C1B33]">Dubai Marina Villa Inspection</div>
                  <div className="text-xs text-slate-500">Checking AC unit, coils & gas pressure</div>
                </div>
              </div>

              <div className="bg-[#0C1B33] text-white rounded-2xl p-5 shadow-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-sky-300">
                    <ClipboardCheck className="w-4 h-4" />
                    Written Estimate
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">Site Visit: FREE</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300"><span>Diagnostic & Inspection</span><span className="font-bold text-emerald-400">AED 0</span></div>
                  <div className="flex justify-between text-slate-300"><span>Work Scope & Parts</span><span className="font-bold text-white">Approved Before Start</span></div>
                  <div className="flex justify-between text-slate-300"><span>Hidden Charges</span><span className="font-bold text-sky-300">Zero</span></div>
                </div>
              </div>
            </div>
          )}

          {/* SCENE 3: WORK DONE, PAY AFTER */}
          {step === 2 && (
            <div className="relative z-10 w-full max-w-md space-y-4">
              <div className="bg-white rounded-2xl border border-emerald-200 shadow-lg p-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Check className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">Quality Checked</div>
                  <div className="font-display font-extrabold text-lg text-[#0C1B33]">Work Completed Cleanly</div>
                  <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                    Backed by workmanship warranty
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-indigo-600 via-sky-600 to-teal-600 text-white rounded-2xl p-5 shadow-xl flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-white/80">Step 3 Payment</div>
                  <div className="font-display font-extrabold text-xl mt-0.5">Pay After Approval</div>
                  <div className="text-[11px] text-white/85 mt-1">Cash, Card, or Bank Transfer</div>
                </div>
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 animate-pulse">
                  <CreditCard className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          )}

          {/* Bottom step progress dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-20">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show step ${i + 1}`}
                onClick={() => setStep(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${step === i ? 'w-7 bg-[#0C1B33]' : 'w-2 bg-slate-300'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
