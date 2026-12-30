import React, { useState } from 'react';
import { Phone, MessageCircle, Menu, X, ShieldCheck, Instagram } from 'lucide-react';
import Logo from './Logo.jsx';
import { buildWaLink } from '../lib/api.js';

export default function Header({ settings, navigate }) {
  const [open, setOpen] = useState(false);
  const waHref = buildWaLink(settings.whatsapp_raw, `Hello ${settings.company_name}, I need technical maintenance service in Dubai.`);

  const jumpSection = (id) => {
    setOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div className="sticky top-0 z-50">
      <div className="bg-[#071326] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between text-xs sm:text-[13px]">
          <div className="flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            <span>{settings.topbar_text}</span>
          </div>
          <div className="flex items-center gap-4">
            <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1.5 text-slate-300 hover:text-sky-300">
              <Instagram className="w-3.5 h-3.5" />
              @zhexperts
            </a>
            <a href={`tel:+${settings.phone_raw}`} className="inline-flex items-center gap-1.5 font-semibold text-sky-300 hover:text-sky-200">
              <Phone className="w-3.5 h-3.5" />
              {settings.phone_display}
            </a>
          </div>
        </div>
      </div>

      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <button type="button" onClick={() => navigate('/')} className="text-left">
            <Logo />
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-700">
            <button type="button" onClick={() => jumpSection('services')} className="hover:text-sky-600">Services</button>
            <button type="button" onClick={() => jumpSection('why-us')} className="hover:text-sky-600">Why Us</button>
            <button type="button" onClick={() => jumpSection('areas')} className="hover:text-sky-600">Areas</button>
            <button type="button" onClick={() => jumpSection('gallery')} className="hover:text-sky-600">Our Work</button>
            <button type="button" onClick={() => jumpSection('faq')} className="hover:text-sky-600">FAQ</button>
            <button type="button" onClick={() => navigate('/admin')} className="inline-flex items-center gap-1 text-slate-500 hover:text-[#0C1B33]">
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              Admin
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <a href={waHref} target="_blank" rel="noreferrer" className="btn-wa-3d px-4 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Menu" className="lg:hidden w-11 h-11 rounded-xl border border-slate-200 flex items-center justify-center text-[#0C1B33]">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-xl">
            {['services', 'why-us', 'how-it-works', 'areas', 'gallery', 'faq', 'booking'].map((id) => (
              <button key={id} type="button" onClick={() => jumpSection(id)} className="block w-full text-left px-3 py-2.5 rounded-lg font-semibold text-slate-800 hover:bg-slate-50 capitalize">
                {id.replace('-', ' ')}
              </button>
            ))}
            <button type="button" onClick={() => { setOpen(false); navigate('/admin'); }} className="block w-full text-left px-3 py-2.5 rounded-lg font-bold text-sky-700 bg-sky-50">
              Admin Panel
            </button>
          </div>
        )}
      </header>
    </div>
  );
}
