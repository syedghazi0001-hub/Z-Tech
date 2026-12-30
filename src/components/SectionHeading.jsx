import React, { useEffect, useRef, useState } from 'react';

export default function SectionHeading({ children, align = 'left', light = false }) {
  const ref = useRef(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Hysteresis prevents edge-flickering or blurring when heading partially leaves screen
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.15) {
          setSettled(true);
        } else if (!entry.isIntersecting) {
          setSettled(false);
        }
      },
      { threshold: [0, 0.15] }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const alignCls = align === 'center' ? 'text-center' : 'text-left';

  return (
    <div ref={ref} className={`${alignCls} py-2`}>
      <h2
        className={`inline-block font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl px-5 sm:px-7 py-2.5 sm:py-3 rounded-2xl tracking-tight shadow-lg transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          light
            ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-sky-500/25'
            : 'bg-gradient-to-r from-[#0C1B33] to-[#0284C7] text-white shadow-sky-900/20'
        } ${
          settled
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-85 scale-[1.12] sm:scale-[1.18] translate-y-2'
        }`}
        style={{
          transformOrigin: align === 'center' ? 'center center' : 'left center'
        }}
      >
        {children}
      </h2>
    </div>
  );
}
