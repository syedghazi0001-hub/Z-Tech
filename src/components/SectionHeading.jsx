import React from 'react';

export default function SectionHeading({ children, align = 'left', light = false }) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      <h2
        className={`inline-block font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl tracking-tight shadow-lg ${
          light
            ? 'bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-sky-500/25'
            : 'bg-gradient-to-r from-[#0C1B33] to-[#0284C7] text-white shadow-sky-900/20'
        }`}
      >
        {children}
      </h2>
    </div>
  );
}
