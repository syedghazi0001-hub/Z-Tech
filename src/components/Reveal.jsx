import React, { useEffect, useRef, useState } from 'react';

export default function Reveal({ children, variant = 'up', delay = 0, className = '' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setShown(entry.isIntersecting);
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const hiddenMap = {
    up: 'opacity-0 translate-y-9',
    left: 'opacity-0 -translate-x-9',
    right: 'opacity-0 translate-x-9',
    scale: 'opacity-0 scale-95'
  };

  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        shown ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : hiddenMap[variant] || hiddenMap.up
      } ${className}`}
    >
      {children}
    </div>
  );
}
