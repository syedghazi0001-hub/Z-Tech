import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Header({ settings, navigate, isHome }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = !isHome || scrolled;

  const jumpSection = (id) => {
    setOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const goBook = () => {
    setOpen(false);
    navigate('/book');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 lg:px-10 pt-3 sm:pt-5 pointer-events-none">
      <div
        className={`pointer-events-auto max-w-6xl mx-auto h-14 sm:h-16 px-4 sm:px-6 rounded-full flex items-center justify-between gap-4 transition-all duration-300 ${
          solid
            ? 'bg-white/95 backdrop-blur-xl border border-slate-200 shadow-lg shadow-slate-900/15 text-[#0C1B33]'
            : 'bg-white/25 backdrop-blur-xl border border-white/45 shadow-[0_8px_32px_rgba(0,0,0,0.12)] text-[#0C1B33]'
        }`}
      >
        <button type="button" onClick={() => navigate('/')} className="flex items-center gap-2.5 shrink-0 text-left">
          <svg width="26" height="22" viewBox="0 0 28 24" fill="none" aria-hidden="true">
            <path d="M2 5H13L3.5 19H13" stroke="#111827" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M16 5V19M25 5V19M16 12H25" stroke="#111827" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-display font-bold text-sm sm:text-[16px] tracking-tight text-[#111827] whitespace-nowrap">
            {settings.company_name || 'ZH Technical Expert'}
          </span>
        </button>

        <nav
          className={`hidden md:flex items-center gap-6 lg:gap-8 text-[14px] font-medium transition-colors ${
            solid ? 'text-slate-700' : 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]'
          }`}
        >
          <button type="button" onClick={() => jumpSection('services')} className="hover:text-sky-600 transition-colors">Services</button>
          <button type="button" onClick={() => jumpSection('why-us')} className="hover:text-sky-600 transition-colors">Why Us</button>
          <button type="button" onClick={() => jumpSection('areas')} className="hover:text-sky-600 transition-colors">Areas</button>
          <button type="button" onClick={() => jumpSection('gallery')} className="hover:text-sky-600 transition-colors">Our Work</button>
          <button type="button" onClick={() => jumpSection('faq')} className="hover:text-sky-600 transition-colors">FAQ</button>
          <button type="button" onClick={() => navigate('/admin')} className="hover:text-sky-600 transition-colors opacity-85">Admin</button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={goBook}
            className={`px-5 sm:px-6 h-10 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              solid
                ? 'bg-[#0C1B33] text-white hover:bg-sky-600 shadow-md'
                : 'bg-[#F8F6F2] text-[#111827] hover:bg-white shadow-[0_2px_12px_rgba(255,255,255,0.45)]'
            }`}
          >
            Book Now
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden w-10 h-10 rounded-full bg-white/85 text-[#111827] flex items-center justify-center"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="pointer-events-auto md:hidden max-w-6xl mx-auto mt-2 bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-2xl p-3 space-y-1">
          {[
            ['services', 'Services'],
            ['why-us', 'Why Us'],
            ['areas', 'Areas'],
            ['gallery', 'Our Work'],
            ['faq', 'FAQ']
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => jumpSection(id)} className="block w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm text-[#0C1B33] hover:bg-slate-100">
              {label}
            </button>
          ))}
          <button type="button" onClick={goBook} className="block w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm text-white bg-[#0C1B33]">
            Book Now
          </button>
          <button type="button" onClick={() => { setOpen(false); navigate('/admin'); }} className="block w-full text-left px-4 py-2.5 rounded-xl font-semibold text-sm text-sky-700 bg-sky-50">
            Admin Panel
          </button>
        </div>
      )}
    </header>
  );
}
