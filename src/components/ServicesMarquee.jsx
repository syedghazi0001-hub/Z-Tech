import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight, Tag } from 'lucide-react';
import ServiceIcon from './IconMap.jsx';

export default function ServicesMarquee({ services, navigate }) {
  const scrollerRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const items = services.length > 0 ? [...services, ...services] : [];

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || services.length === 0) return;

    let rafId;
    let last = performance.now();
    const speed = 38; // px per second

    const step = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused && !dragRef.current.active && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += speed * dt;
        const half = el.scrollWidth / 2;
        if (el.scrollLeft >= half) el.scrollLeft -= half;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [paused, services.length]);

  const scrollByAmount = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByAmount(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByAmount(-1);
    }
  };

  const onPointerDown = (e) => {
    const el = scrollerRef.current;
    if (!el || e.target.closest('button, a')) return;
    dragRef.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
    setPaused(true);
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || !scrollerRef.current) return;
    const dx = e.pageX - dragRef.current.startX;
    if (Math.abs(dx) > 4) dragRef.current.moved = true;
    scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - dx * 1.15;
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
    setPaused(false);
  };

  if (!services.length) return null;

  return (
    <div
      className="relative group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => { setPaused(false); dragRef.current.active = false; }}
    >
      {/* Left / Right Control Arrows */}
      <button
        type="button"
        onClick={() => scrollByAmount(-1)}
        aria-label="Scroll services left"
        className="hidden sm:flex absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center transition-all micro-press focus-ring cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => scrollByAmount(1)}
        aria-label="Scroll services right"
        className="hidden sm:flex absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center transition-all micro-press focus-ring cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div
        ref={scrollerRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Featured technical services carousel (use arrow keys or drag)"
        className="flex gap-6 overflow-x-auto no-scrollbar px-5 sm:px-14 py-4 cursor-grab active:cursor-grabbing select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl"
      >
        {items.map((s, idx) => (
          <article
            key={`${s.slug}-${idx}`}
            className="w-[295px] sm:w-[345px] shrink-0 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm card-3d flex flex-col"
          >
            <button
              type="button"
              onClick={() => navigate(`/service/${s.slug}`)}
              className="aspect-[16/10] overflow-hidden bg-slate-100 photo-zoom w-full focus-ring cursor-pointer"
            >
              <img
                src={s.image_url || '/images/service-ac.jpg'}
                alt={s.page_title}
                draggable={false}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
            <div className="p-5 flex flex-col flex-1">
              <div className="flex items-start gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0C1B33] to-sky-700 text-sky-200 flex items-center justify-center shrink-0 shadow-sm">
                  <ServiceIcon name={s.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-base text-[#0C1B33] truncate">
                    <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-left hover:text-sky-600 transition-colors focus-ring rounded cursor-pointer">
                      {s.name}
                    </button>
                  </h3>
                  <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[10px] font-bold">
                    <Tag className="w-2.5 h-2.5" />
                    {s.category_name || 'General'}
                  </div>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">{s.short_desc}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="icon-nudge text-xs font-bold text-sky-700 inline-flex items-center gap-1 hover:text-sky-900 focus-ring rounded cursor-pointer">
                  Explore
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
        ))}
      </div>

      {/* Subtle hint for mobile swipe / desktop arrows */}
      <div className="mt-1 flex items-center justify-center gap-2 sm:hidden">
        <button type="button" onClick={() => scrollByAmount(-1)} className="w-9 h-9 rounded-full bg-slate-100 text-[#0C1B33] flex items-center justify-center micro-press">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[11px] font-medium text-slate-400">Swipe or tap arrows</span>
        <button type="button" onClick={() => scrollByAmount(1)} className="w-9 h-9 rounded-full bg-slate-100 text-[#0C1B33] flex items-center justify-center micro-press">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
