import React from 'react';

export default function Hero3D({ settings, navigate }) {
  const shortSub =
    settings.hero_subtext && settings.hero_subtext.length <= 72
      ? settings.hero_subtext
      : 'Licensed 24/7 AC, plumbing & electrical services across Dubai';

  return (
    <section className="relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#B8ADA0]">
      <img
        src="/images/hero-split.jpg"
        alt="ZH Technical Expert AC and plumbing technicians working in a luxury Dubai apartment"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 50% 42% at 50% 50%, rgba(84,74,64,0.40) 0%, rgba(84,74,64,0.16) 65%, rgba(0,0,0,0.06) 100%)'
        }}
      />
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/22 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

      <div className="relative z-10 text-center px-5 max-w-3xl mx-auto">
        <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[64px] leading-[1.06] tracking-tight text-white drop-shadow-[0_2px_20px_rgba(0,0,0,0.28)]">
          {settings.hero_headline || 'One Call, We Do It All'}
        </h1>

        <p className="mt-4 text-sm sm:text-lg font-medium text-white/95 drop-shadow-[0_1px_12px_rgba(0,0,0,0.34)]">
          {shortSub}
        </p>

        <div className="mt-8 flex items-center justify-center gap-3.5 sm:gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate('/book')}
            className="px-7 sm:px-8 h-12 sm:h-[52px] rounded-full bg-[#F8F6F2] hover:bg-white text-[#111827] font-semibold text-sm sm:text-[15px] shadow-[0_0_28px_rgba(255,255,255,0.55),0_8px_20px_rgba(0,0,0,0.12)] transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            Book Now
          </button>

          <a
            href={`tel:+${settings.phone_raw}`}
            className="px-7 sm:px-8 h-12 sm:h-[52px] rounded-full bg-white/18 hover:bg-white/28 backdrop-blur-md border border-white/55 text-white font-semibold text-sm sm:text-[15px] inline-flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all hover:-translate-y-0.5"
          >
            Call Now
          </a>
        </div>
      </div>
    </section>
  );
}
