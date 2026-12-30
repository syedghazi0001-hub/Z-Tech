import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SmartMarquee({
  items = [],
  renderItem,
  itemKey,
  loop = false,
  autoScroll = false,
  speed = 32,
  desktopCols = 3,
  globalKeyboard = false,
  ariaLabel = 'Scrollable cards'
}) {
  const scrollerRef = useRef(null);
  const cardRefs = useRef([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeIdxRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const rafScrollRef = useRef(null);

  const count = items.length;
  const shouldLoop = Boolean(loop && count >= 2);
  const displayItems = shouldLoop ? [...items, ...items] : items;

  const setActiveSafe = (idx) => {
    if (idx !== activeIdxRef.current) {
      activeIdxRef.current = idx;
      setActiveIdx(idx);
    }
  };

  // Throttled center detection (only runs on scroll event via rAF — ZERO idle lag!)
  const scheduleCenterCheck = () => {
    if (rafScrollRef.current) return;
    rafScrollRef.current = requestAnimationFrame(() => {
      rafScrollRef.current = null;
      const el = scrollerRef.current;
      if (!el || displayItems.length === 0) return;
      const center = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < displayItems.length; i++) {
        const node = cardRefs.current[i];
        if (!node) continue;
        const dist = Math.abs(center - (node.offsetLeft + node.offsetWidth / 2));
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      setActiveSafe(best);
    });
  };

  // Gentle auto-scroll ONLY for looping marquees (pauses immediately on hover or drag)
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !autoScroll || !shouldLoop) return;

    let rafId;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!isPaused && !dragRef.current.active && el.scrollWidth > el.clientWidth + 4) {
        el.scrollLeft += speed * dt;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoScroll, shouldLoop, isPaused, speed]);

  const selectCard = (targetIdx) => {
    const el = scrollerRef.current;
    if (!el || displayItems.length === 0) return;
    const total = displayItems.length;
    const clamped = shouldLoop
      ? ((targetIdx % total) + total) % total
      : Math.max(0, Math.min(total - 1, targetIdx));
    setActiveSafe(clamped);
    setIsPaused(true);
    const node = cardRefs.current[clamped];
    if (node) {
      const left = node.offsetLeft - el.clientWidth / 2 + node.offsetWidth / 2;
      el.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  };

  // Keyboard arrow navigation (only active while hovered or when globalKeyboard is enabled)
  useEffect(() => {
    if (!globalKeyboard && !isPaused) return;
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key === 'ArrowRight') {
        selectCard(activeIdxRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        selectCard(activeIdxRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [globalKeyboard, isPaused, displayItems.length, shouldLoop]);

  const onPointerDown = (e) => {
    const el = scrollerRef.current;
    if (!el || e.target.closest('button, a')) return;
    dragRef.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft };
    setIsPaused(true);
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

  // On laptop/desktop show exactly 3 cards at a time cleanly; on mobile show compact swipeable card (~82vw)
  const itemWidthCls =
    desktopCols === 3
      ? 'w-[78vw] max-w-[300px] sm:w-[320px] lg:w-[calc((100%-3rem)/3)] lg:max-w-none'
      : 'w-[74vw] max-w-[270px] sm:w-[290px] lg:w-[calc((100%-3rem)/3)] lg:max-w-none';

  return (
    <div
      className="relative max-w-7xl mx-auto"
      aria-label={ariaLabel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        dragRef.current.active = false;
      }}
    >
      {/* Desktop-ONLY Arrow Buttons (HIDDEN completely on mobile!) */}
      <button
        type="button"
        onClick={() => selectCard(activeIdxRef.current - 1)}
        aria-label="Previous item"
        className="hidden md:flex btn-talk absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => selectCard(activeIdxRef.current + 1)}
        aria-label="Next item"
        className="hidden md:flex btn-talk absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div
        ref={scrollerRef}
        onScroll={scheduleCenterCheck}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="flex items-stretch gap-5 lg:gap-6 overflow-x-auto no-scrollbar px-5 md:px-2 py-10 cursor-grab active:cursor-grabbing select-none snap-x snap-mandatory md:snap-none"
      >
        {displayItems.map((item, idx) => {
          const isSelected = activeIdx === idx;
          return (
            <div
              key={itemKey ? `${itemKey(item, idx)}-i${idx}` : idx}
              ref={(node) => { cardRefs.current[idx] = node; }}
              onMouseEnter={() => {
                setIsPaused(true);
                setActiveSafe(idx);
              }}
              className={`shrink-0 snap-center flex flex-col transition-transform duration-300 ease-out will-change-transform ${itemWidthCls} ${
                isSelected
                  ? 'z-30 -translate-y-2.5 scale-[1.03] opacity-100'
                  : 'z-10 translate-y-0 scale-[0.97] opacity-85'
              }`}
            >
              {renderItem(item, idx % count, isSelected)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
