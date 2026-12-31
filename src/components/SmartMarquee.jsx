import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SmartMarquee({
  items = [],
  renderItem,
  itemKey,
  loop = true,
  autoScroll = true,
  speed = 38,
  desktopCols = 3,
  globalKeyboard = false,
  ariaLabel = 'Scrollable cards'
}) {
  const scrollerRef = useRef(null);
  const cardRefs = useRef([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  const activeIdxRef = useRef(0);
  const isPausedRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });
  const keyLockRef = useRef(0);
  const resumeTimerRef = useRef(null);

  const count = items.length;
  const shouldLoop = Boolean(loop && count >= 2);
  const displayItems = shouldLoop ? [...items, ...items, ...items] : items;

  const setActiveSafe = (idx) => {
    if (idx !== activeIdxRef.current) {
      activeIdxRef.current = idx;
      setActiveIdx(idx);
    }
  };

  const pauseNow = (hoverFlag = false) => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    isPausedRef.current = true;
    if (hoverFlag) setIsHovering(true);
  };

  const resumeNow = (delayMs = 0) => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    if (delayMs > 0) {
      resumeTimerRef.current = setTimeout(() => {
        if (!dragRef.current.active) {
          isPausedRef.current = false;
          setIsHovering(false);
        }
      }, delayMs);
    } else {
      isPausedRef.current = false;
      setIsHovering(false);
    }
  };

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !shouldLoop) return;
    requestAnimationFrame(() => {
      const third = el.scrollWidth / 3;
      if (third > 0) {
        el.scrollLeft = third;
        setActiveSafe(count);
      }
    });
  }, [shouldLoop, count]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || !autoScroll || !shouldLoop) return;

    let rafId;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!isPausedRef.current && !dragRef.current.active && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += speed * dt;
        const third = el.scrollWidth / 3;
        if (third > 0) {
          if (el.scrollLeft >= third * 2) {
            el.scrollLeft -= third;
          } else if (el.scrollLeft < third * 0.25) {
            el.scrollLeft += third;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoScroll, shouldLoop, speed]);

  // Global release safety so touch/drag never gets stuck paused on mobile!
  useEffect(() => {
    const onGlobalRelease = () => {
      if (dragRef.current.active) {
        dragRef.current.active = false;
        resumeNow(650);
      }
    };
    window.addEventListener('pointerup', onGlobalRelease, { passive: true });
    window.addEventListener('touchend', onGlobalRelease, { passive: true });
    window.addEventListener('touchcancel', onGlobalRelease, { passive: true });
    return () => {
      window.removeEventListener('pointerup', onGlobalRelease);
      window.removeEventListener('touchend', onGlobalRelease);
      window.removeEventListener('touchcancel', onGlobalRelease);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const selectCard = (targetIdx, instant = false) => {
    const el = scrollerRef.current;
    if (!el || displayItems.length === 0) return;

    let next = targetIdx;
    if (shouldLoop) {
      if (next >= count * 2) {
        el.scrollLeft -= el.scrollWidth / 3;
        next -= count;
      } else if (next < count) {
        el.scrollLeft += el.scrollWidth / 3;
        next += count;
      }
    } else {
      next = Math.max(0, Math.min(displayItems.length - 1, next));
    }

    setActiveSafe(next);
    const node = cardRefs.current[next];
    if (node) {
      const targetLeft = node.offsetLeft - el.clientWidth / 2 + node.offsetWidth / 2;
      el.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: instant ? 'auto' : 'smooth'
      });
    }
  };

  useEffect(() => {
    if (!globalKeyboard && !isHovering) return;
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;

      const now = performance.now();
      if (e.repeat && now - keyLockRef.current < 160) return;
      keyLockRef.current = now;

      pauseNow(true);
      selectCard(activeIdxRef.current + (e.key === 'ArrowRight' ? 1 : -1), e.repeat);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [globalKeyboard, isHovering, displayItems.length, shouldLoop, count]);

  const onPointerEnter = (e) => {
    // Only pause on TRUE mouse hover — never let mobile touch stick the marquee!
    if (e.pointerType === 'mouse') pauseNow(true);
  };

  const onPointerLeave = (e) => {
    if (e.pointerType === 'mouse') {
      dragRef.current.active = false;
      resumeNow(0);
    }
  };

  const onPointerDown = (e) => {
    const el = scrollerRef.current;
    if (!el || e.target.closest('button, a')) return;
    dragRef.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft };
    pauseNow(e.pointerType === 'mouse');
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || !scrollerRef.current) return;
    const dx = e.pageX - dragRef.current.startX;
    scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - dx * 1.15;
  };

  const onPointerUp = (e) => {
    dragRef.current.active = false;
    if (e.pointerType !== 'mouse') {
      resumeNow(650);
    }
  };

  if (count === 0) return null;

  const itemWidthCls =
    desktopCols === 3
      ? 'w-[78vw] max-w-[300px] sm:w-[320px] lg:w-[calc((100%-3rem)/3)] lg:max-w-none'
      : 'w-[74vw] max-w-[270px] sm:w-[290px] lg:w-[calc((100%-3rem)/3)] lg:max-w-none';

  return (
    <div
      className="relative max-w-7xl mx-auto"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); pauseNow(false); selectCard(activeIdxRef.current - 1); resumeNow(1400); }}
        aria-label="Previous item"
        className="hidden md:flex btn-talk absolute -left-3 lg:-left-5 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); pauseNow(false); selectCard(activeIdxRef.current + 1); resumeNow(1400); }}
        aria-label="Next item"
        className="hidden md:flex btn-talk absolute -right-3 lg:-right-5 top-1/2 -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-white hover:bg-[#0C1B33] text-[#0C1B33] hover:text-white border border-slate-200 shadow-lg items-center justify-center cursor-pointer"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div
        ref={scrollerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onTouchStart={() => pauseNow(false)}
        onTouchEnd={() => resumeNow(650)}
        onTouchCancel={() => resumeNow(650)}
        className="flex items-stretch gap-5 lg:gap-6 overflow-x-auto no-scrollbar px-5 md:px-2 py-10 cursor-grab active:cursor-grabbing select-none"
      >
        {displayItems.map((item, idx) => {
          const isSelected = activeIdx === idx;
          return (
            <div
              key={itemKey ? `${itemKey(item, idx)}-m${idx}` : idx}
              ref={(node) => { cardRefs.current[idx] = node; }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') {
                  pauseNow(true);
                  setActiveSafe(idx);
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') {
                  resumeNow(0);
                }
              }}
              className={`shrink-0 flex flex-col transition-transform duration-200 ease-out will-change-transform ${itemWidthCls} ${
                isSelected && isHovering
                  ? 'z-30 -translate-y-2.5 scale-[1.03]'
                  : 'z-10 translate-y-0 scale-100'
              }`}
            >
              {renderItem(item, idx % count, isSelected && isHovering)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
