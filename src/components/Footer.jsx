import React from 'react';
import { Phone, MessageCircle, Instagram } from 'lucide-react';
import { buildWaLink } from '../lib/api.js';

export default function Footer({ settings, services, areas, navigate }) {
  const featured = services.filter((s) => s.featured).slice(0, 6);
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need maintenance service in Dubai.`);

  return (
    <footer className="bg-[#071326] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-lg bg-sky-500 flex items-center justify-center">
                <span className="font-display font-extrabold text-white text-sm">ZH</span>
              </div>
              <span className="font-display font-extrabold text-white text-lg">{settings.company_name}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">24/7 home, villa, and commercial technical maintenance across Dubai.</p>
            <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-sky-400 hover:text-sky-300">
              <Instagram className="w-4 h-4" />
              instagram.com/zhexperts
            </a>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-4">Core Services</h4>
            <ul className="space-y-2.5 text-sm">
              {featured.map((s) => (
                <li key={s.slug}>
                  <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="hover:text-sky-300 text-left">
                    {s.page_title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-4">Top Dubai Areas</h4>
            <ul className="space-y-2.5 text-sm">
              {areas.slice(0, 6).map((a) => (
                <li key={a.slug}>
                  <button type="button" onClick={() => navigate(`/area/${a.slug}`)} className="hover:text-sky-300 text-left">
                    {a.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider mb-4">24/7 Dispatch</h4>
            <div className="space-y-3 text-sm">
              <a href={`tel:+${settings.phone_raw}`} className="flex items-center gap-2 text-white font-semibold hover:text-sky-300">
                <Phone className="w-4 h-4 text-sky-400" />
                {settings.phone_display}
              </a>
              <a href={waHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-emerald-400 font-semibold hover:text-emerald-300">
                <MessageCircle className="w-4 h-4" />
                WhatsApp Support
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>&copy; 2026 {settings.company_name}. All rights reserved.</div>
          <div className="font-medium text-slate-300">{settings.footer_credit}</div>
        </div>
      </div>
    </footer>
  );
}
