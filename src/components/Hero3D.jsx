import React from 'react';

export default function Hero3D({ settings }) {
  const goBook = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative w-full min-h-[580px] sm:min-h-[680px] lg:min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#B8ADA0]">
      <img
        src="/images/hero-split.jpg"
        alt="ZH Technical Expert AC and plumbing technicians working in a luxury Dubai apartment"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Soft neutral radial veil right behind centered headline for crisp white text contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 48% 44% at 50% 50%, rgba(92,82,70,0.42) 0%, rgba(92,82,70,0.18) 65%, rgba(0,0,0,0.08) 100%)'
        }}
      />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/22 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/28 to-transparent pointer-events-none" />

      <div className="relative z-10 text-center px-5 max-w-3xl mx-auto pt-16 pb-16">
        <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[62px] leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
          {settings.hero_headline || 'One Call, We Do It All'}
        </h1>

        <p className="mt-4 text-sm sm:text-lg font-medium text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.32)]">
          {settings.hero_subtext || 'Licensed 24/7 AC, plumbing & electrical services across Dubai'}
        </p>

        <div className="mt-8 flex items-center justify-center gap-3.5 sm:gap-4 flex-wrap">
          <button
            type="button"
            onClick={goBook}
            className="px-7 sm:px-8 h-12 sm:h-13 rounded-full bg-[#F8F6F2] hover:bg-white text-[#111827] font-semibold text-sm sm:text-[15px] shadow-[0_0_28px_rgba(255,255,255,0.55),0_8px_20px_rgba(0,0,0,0.12)] transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Book Now
          </button>

          <a
            href={`tel:+${settings.phone_raw}`}
            className="px-7 sm:px-8 h-12 sm:h-13 rounded-full bg-white/18 hover:bg-white/28 backdrop-blur-md border border-white/55 text-white font-semibold text-sm sm:text-[15px] inline-flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all hover:-translate-y-0.5"
          >
            Call Now
          </a>
        </div>
      </div>
    </section>
  );
}
