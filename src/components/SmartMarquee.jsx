import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SmartMarquee({
  items = [],
  renderItem,
  itemKey,
  autoScroll = true,
  cardStep = 340,
  trackClassName = 'gap-5 px-5 sm:px-14 py-9',
  globalKeyboard = false,
  ariaLabel = 'Scrollable cards'
}) {
  const scrollerRef = useRef(null);
  const cardRefs = useRef([]);
  const [paused, setPaused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const count = items.length;

  const focusCard = (idx) => {
    if (count === 0) return;
    const next = ((idx % count) + count) % count;
    setActiveIdx(next);
    setPaused(true);
    const el = cardRefs.current[next];
    const container = scrollerRef.current;
    if (el && container) {
      const targetLeft = el.offsetLeft - container.clientWidth / 2 + el.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  };

  const stepBy = (dir) => {
    if (count === 0) return;
    if (activeIdx === null) {
      focusCard(dir > 0 ? 1 : count - 1);
    } else {
      focusCard(activeIdx + dir);
    }
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !autoScroll || count === 0) return;

    let rafId;
    let last = performance.now();
    const speed = 26;

    const tick = (now) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused && activeIdx === null && !dragRef.current.active && el.scrollWidth > el.clientWidth + 8) {
        el.scrollLeft += speed * dt;
        if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2) {
          el.scrollLeft = 0;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [paused, activeIdx, autoScroll, count]);

  useEffect(() => {
    if (!globalKeyboard) return;
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') stepBy(1);
      if (e.key === 'ArrowLeft') stepBy(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [globalKeyboard, activeIdx, count]);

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
  };

  if (count === 0) return null;

  return (
    <div
      className="relative"
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        dragRef.current.active = false;
      }}
    >
      <button
        type="button"
        onClick={() => stepBy(-1)}
        aria-label="Previous item"
        className="flex absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center transition-all micro-press focus-ring cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <button
        type="button"
        onClick={() => stepBy(1)}
        aria-label="Next item"
        className="flex absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center transition-all micro-press focus-ring cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <div
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`flex items-stretch overflow-x-auto no-scrollbar cursor-grab active:cursor-grabbing select-none ${trackClassName}`}
      >
        {items.map((item, idx) => {
          const isSelected = activeIdx === idx;
          const anySelected = activeIdx !== null;
          return (
            <div
              key={itemKey ? itemKey(item, idx) : idx}
              ref={(node) => { cardRefs.current[idx] = node; }}
              onMouseEnter={() => { setActiveIdx(idx); setPaused(true); }}
              className={`shrink-0 flex transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                isSelected
                  ? 'z-30 -translate-y-3 scale-[1.05] opacity-100'
                  : anySelected
                  ? 'z-10 scale-[0.95] opacity-65'
                  : 'z-10 scale-100 opacity-100'
              }`}
              style={{ scrollSnapAlign: 'center' }}
            >
              {renderItem(item, idx, isSelected)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
