import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import ServiceIcon from './IconMap.jsx';

export default function ServicesMarquee({ services, navigate }) {
  const scrollerRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const items = services.length > 0 ? [...services, ...services] : [];

  const scrollByAmount = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 365, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || services.length === 0) return;

    let rafId;
    let last = performance.now();
    const speed = 34;

    const step = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused && hoveredIdx === null && !dragRef.current.active && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += speed * dt;
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) el.scrollLeft -= half;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [paused, hoveredIdx, services.length]);

  // Global keyboard Left/Right arrow support when not typing in a field
  useEffect(() => {
    const onGlobalKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') scrollByAmount(1);
      if (e.key === 'ArrowLeft') scrollByAmount(-1);
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const onPointerDown = (e) => {
    const el = scrollerRef.current;
    if (!el || e.target.closest('button, a')) return;
    dragRef.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft };
    setPaused(true);
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || !scrollerRef.current) return;
    const dx = e.pageX - dragRef.current.startX;
    scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - dx * 1.15;
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
    setPaused(false);
  };

  if (!services.length) return null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); setHoveredIdx(null); dragRef.current.active = false; }}
    >
      <button
        type="button"
        onClick={() => scrollByAmount(-1)}
        aria-label="Scroll services left"
        className="hidden sm:flex absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center transition-all micro-press focus-ring cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => scrollByAmount(1)}
        aria-label="Scroll services right"
        className="hidden sm:flex absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center transition-all micro-press focus-ring cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="flex gap-6 overflow-x-auto no-scrollbar px-6 sm:px-16 py-10 cursor-grab active:cursor-grabbing select-none"
      >
        {items.map((s, idx) => {
          const isHovered = hoveredIdx === idx;
          const anyHovered = hoveredIdx !== null;
          return (
            <article
              key={`${s.slug}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`relative w-[295px] sm:w-[345px] shrink-0 bg-white rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 ease-out will-change-transform ${
                isHovered
                  ? 'z-30 -translate-y-3 scale-[1.06] border-sky-400 shadow-[0_28px_60px_-15px_rgba(12,27,51,0.32)] opacity-100'
                  : anyHovered
                  ? 'z-10 scale-[0.95] opacity-60 border-slate-200 shadow-sm'
                  : 'z-10 scale-100 opacity-100 border-slate-200 shadow-sm'
              }`}
            >
              <button
                type="button"
                onClick={() => navigate(`/service/${s.slug}`)}
                className="aspect-[16/10] overflow-hidden bg-slate-100 w-full cursor-pointer"
              >
                <img
                  src={s.image_url || '/images/service-ac.jpg'}
                  alt={s.page_title}
                  draggable={false}
                  className={`w-full h-full object-cover transition-transform duration-500 ${isHovered ? 'scale-105' : ''}`}
                  loading="lazy"
                />
              </button>
              <div className="p-5 flex flex-col flex-1">
                <div className="flex items-start gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C1B33] to-sky-700 text-sky-200 flex items-center justify-center shrink-0">
                    <ServiceIcon name={s.icon} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display font-bold text-base text-[#0C1B33] truncate">
                      <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-left hover:text-sky-600 transition-colors cursor-pointer">
                        {s.name}
                      </button>
                    </h3>
                    <div className="text-[11px] font-semibold text-sky-700 mt-0.5">
                      {s.category_name || 'Technical Service'}
                    </div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">{s.short_desc}</p>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="icon-nudge text-xs font-bold text-sky-700 inline-flex items-center gap-1 hover:text-sky-900 cursor-pointer">
                    Details
                    <ArrowUpRight className="w-3.5 h-3.5 icon-nudge-target" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}&category=${encodeURIComponent(s.category_slug || '')}`)}
                    className="btn-primary-3d px-4 py-1.5 rounded-lg font-bold text-xs cursor-pointer"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
