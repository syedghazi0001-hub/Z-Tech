import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SmartMarquee({
  items = [],
  renderItem,
  itemKey,
  autoScroll = true,
  speed = 42,
  trackClassName = 'gap-6 px-10 sm:px-20 py-12',
  globalKeyboard = false,
  ariaLabel = 'Scrollable cards'
}) {
  const scrollerRef = useRef(null);
  const cardRefs = useRef([]);
  const [centerIdx, setCenterIdx] = useState(0);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const centerIdxRef = useRef(0);

  const count = items.length;
  // Duplicate items for seamless continuous infinite loop whenever we have 2+ items
  const displayItems = count >= 2 ? [...items, ...items] : items;

  const updateCenterSpotlight = () => {
    const container = scrollerRef.current;
    if (!container || displayItems.length === 0) return;
    const centerPos = container.scrollLeft + container.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < displayItems.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(centerPos - elCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    if (bestIdx !== centerIdxRef.current) {
      centerIdxRef.current = bestIdx;
      setCenterIdx(bestIdx);
    }
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || displayItems.length === 0) return;

    // Initial center highlight
    requestAnimationFrame(updateCenterSpotlight);

    let rafId;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (autoScroll && !dragRef.current.active && count >= 2) {
        el.scrollLeft += speed * dt;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      updateCenterSpotlight();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoScroll, speed, count, displayItems.length]);

  const stepBy = (dir) => {
    const el = scrollerRef.current;
    if (!el || displayItems.length === 0) return;
    const stepPx = cardRefs.current[0]?.offsetWidth ? cardRefs.current[0].offsetWidth + 24 : 310;
    el.scrollBy({ left: dir * stepPx, behavior: 'smooth' });
  };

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
  }, [globalKeyboard, displayItems.length]);

  const onPointerDown = (e) => {
    const el = scrollerRef.current;
    if (!el || e.target.closest('button, a')) return;
    dragRef.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || !scrollerRef.current) return;
    const dx = e.pageX - dragRef.current.startX;
    scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - dx * 1.25;
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  if (count === 0) return null;

  return (
    <div className="relative" aria-label={ariaLabel}>
      <button
        type="button"
        onClick={() => stepBy(-1)}
        aria-label="Previous item"
        className="btn-talk flex absolute left-2 sm:left-4 lg:left-6 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <button
        type="button"
        onClick={() => stepBy(1)}
        aria-label="Next item"
        className="btn-talk flex absolute right-2 sm:right-4 lg:right-6 top-1/2 -translate-y-1/2 z-40 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
      </button>

      <div
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        onScroll={updateCenterSpotlight}
        className={`flex items-center overflow-x-auto no-scrollbar cursor-grab active:cursor-grabbing select-none ${trackClassName}`}
      >
        {displayItems.map((item, idx) => {
          const isCenter = centerIdx === idx;
          return (
            <div
              key={itemKey ? `${itemKey(item, idx)}-m${idx}` : idx}
              ref={(node) => { cardRefs.current[idx] = node; }}
              className={`shrink-0 flex transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                isCenter
                  ? 'z-30 scale-[1.09] sm:scale-[1.11] -translate-y-3 sm:-translate-y-4 opacity-100'
                  : 'z-10 scale-[0.9] sm:scale-[0.92] translate-y-1 opacity-70'
              }`}
            >
              {renderItem(item, idx % count, isCenter)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
