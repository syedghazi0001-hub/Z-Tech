import React, { useRef, useState, useEffect } from 'react';
import { MoveHorizontal } from 'lucide-react';

export default function BeforeAfterSlider({
  beforeSrc = '/images/renovation-before.jpg',
  afterSrc = '/images/renovation-after.jpg',
  title = 'Repainting & AC Vent Finish',
  description = 'Drag slider to compare before and after'
}) {
  const [pct, setPct] = useState(50);
  const [width, setWidth] = useState(600);
  const boxRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const sync = () => {
      if (boxRef.current) setWidth(boxRef.current.offsetWidth);
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const move = (clientX) => {
    if (!boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPct(Math.max(5, Math.min(95, next)));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-md flex flex-col">
      <div
        ref={boxRef}
        onPointerDown={(e) => { draggingRef.current = true; move(e.clientX); }}
        onPointerMove={(e) => { if (draggingRef.current) move(e.clientX); }}
        onPointerUp={() => { draggingRef.current = false; }}
        onPointerLeave={() => { draggingRef.current = false; }}
        className="relative aspect-[4/3] w-full bg-slate-200 overflow-hidden cursor-ew-resize select-none touch-pan-y"
      >
        <img src={afterSrc} alt={`${title} — after`} className="w-full h-full object-cover" draggable={false} />
        <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pct}%` }}>
          <img src={beforeSrc} alt={`${title} — before`} className="h-full max-w-none object-cover" style={{ width }} draggable={false} />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-sky-400 pointer-events-none" style={{ left: `${pct}%` }}>
          <div className="w-10 h-10 rounded-full bg-sky-500 text-white shadow-lg border-2 border-white flex items-center justify-center absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform">
            <MoveHorizontal className="w-5 h-5" />
          </div>
        </div>
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#0C1B33]/85 text-white text-xs font-bold">Before</div>
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-sky-500 text-white text-xs font-bold">After</div>
      </div>
      <div className="px-5 py-4 flex items-center justify-between gap-4 border-t border-slate-100">
        <div className="min-w-0">
          <div className="font-display font-bold text-[#0C1B33] text-sm sm:text-base truncate">{title}</div>
          <div className="text-xs text-slate-500 truncate">{description || 'Drag slider to compare before and after'}</div>
        </div>
        <input type="range" min="5" max="95" value={pct} onChange={(e) => setPct(Number(e.target.value))} aria-label="Before and after slider" className="w-28 sm:w-36 accent-sky-500 cursor-pointer shrink-0" />
      </div>
    </div>
  );
}
