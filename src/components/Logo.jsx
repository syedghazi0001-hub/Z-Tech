import React from 'react';

export default function Logo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <div className={`${compact ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl'} bg-[#0C1B33] flex items-center justify-center shadow-md shadow-sky-900/20 border border-sky-400/25`}>
        <svg width={compact ? 18 : 22} height={compact ? 18 : 22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 6.5H13.5L6 17.5H13.5" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 6.5V17.5M20 6.5V17.5M15.5 12H20" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="font-display font-extrabold text-base sm:text-lg text-[#0C1B33]">ZH Technical Expert</div>
          <div className="text-[11px] font-medium text-sky-700 hidden sm:block">AC · Plumbing · Electrical Dubai</div>
        </div>
      )}
    </div>
  );
}
