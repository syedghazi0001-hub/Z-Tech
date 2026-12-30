import React from 'react';
import { ArrowLeft, ShieldCheck, FileText, RefreshCw } from 'lucide-react';

const DOCS = {
  privacy: {
    icon: ShieldCheck,
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    sections: [
      ['Information We Collect', 'When you submit a booking, call, or WhatsApp message, we collect only the details needed to dispatch a technician: your full name, phone number, WhatsApp or Botim number, selected service, Dubai community, street/building address, optional GPS coordinates, and issue notes.'],
      ['How We Use Your Details', 'Your information is used strictly to confirm appointments, share written estimates, assign the nearest qualified technician, and follow up on completed jobs. We never sell or rent customer data to third parties.'],
      ['Location & GPS Permission', 'Capturing live GPS coordinates is completely optional. It is used solely to pinpoint your villa, tower, or office for faster arrival. You may always type your exact address manually instead.'],
      ['Data Retention & Security', 'Booking records are stored securely on Cloudflare infrastructure with encrypted transit (HTTPS). If you would like your booking details corrected or deleted, contact us via phone or WhatsApp at any time.']
    ]
  },
  terms: {
    icon: FileText,
    title: 'Terms & Conditions',
    updated: 'Last updated: December 2026',
    sections: [
      ['Free Site Visit & Written Quote', 'Standard inspection visits within Dubai communities are free. After checking the issue on site, our technician shares a clear written estimate before any repair or installation begins.'],
      ['Approval & Pricing', 'No chargeable work starts without your confirmation. Final pricing reflects the agreed scope, spare parts, and materials required for the job.'],
      ['Payment Terms', 'For standard maintenance and repair visits, payment is collected only after work is completed and checked with you. Larger renovation or multi-day fit-out projects follow agreed milestone schedules.'],
      ['Scheduling & Access', 'Please ensure building security or community access permits (where required in Dubai towers and gated communities) are arranged ahead of the confirmed visit slot.']
    ]
  },
  warranty: {
    icon: RefreshCw,
    title: 'Warranty & Refund Policy',
    updated: 'Last updated: December 2026',
    sections: [
      ['Workmanship Warranty', 'Every completed repair and installation is backed by a workmanship guarantee covering the specific work performed. Exact coverage duration is confirmed on your written quote depending on the trade and parts supplied.'],
      ['Spare Parts Coverage', 'Genuine replacement parts and appliances carry their respective manufacturer warranty where applicable. Damage caused by misuse, third-party tampering, or power surges outside normal conditions is excluded.'],
      ['Follow-Up & Rectification', 'If the same covered issue reappears within your warranty window, message us on WhatsApp with your booking reference and we will arrange a priority inspection and rectification visit.'],
      ['Cancellations', 'You may reschedule or cancel a standard booking ahead of dispatch at no charge via phone or WhatsApp.']
    ]
  }
};

export default function LegalPage({ type = 'privacy', settings = {}, navigate }) {
  const doc = DOCS[type] || DOCS.privacy;
  const Icon = doc.icon;

  return (
    <section className="min-h-[calc(100svh-4rem)] bg-[#F8FAFC] py-12 sm:py-16 px-5 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0C1B33] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
          <div className="flex items-center gap-3.5 pb-6 border-b border-slate-200">
            <div className="w-12 h-12 rounded-2xl bg-[#0C1B33] text-sky-300 flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33]">{doc.title}</h1>
              <p className="text-xs text-slate-500 mt-0.5">{settings.company_name || 'ZH Technical Expert'} · {doc.updated}</p>
            </div>
          </div>

          <div className="mt-7 space-y-6">
            {doc.sections.map(([heading, body]) => (
              <div key={heading}>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#0C1B33]">{heading}</h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap gap-3 text-xs font-bold">
            <button type="button" onClick={() => navigate('/privacy')} className={`px-3.5 py-2 rounded-full cursor-pointer ${type === 'privacy' ? 'bg-[#0C1B33] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>Privacy Policy</button>
            <button type="button" onClick={() => navigate('/terms')} className={`px-3.5 py-2 rounded-full cursor-pointer ${type === 'terms' ? 'bg-[#0C1B33] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>Terms & Conditions</button>
            <button type="button" onClick={() => navigate('/warranty')} className={`px-3.5 py-2 rounded-full cursor-pointer ${type === 'warranty' ? 'bg-[#0C1B33] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>Warranty & Refunds</button>
          </div>
        </div>
      </div>
    </section>
  );
}
