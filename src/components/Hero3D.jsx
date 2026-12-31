import React from 'react';
import { ShieldCheck, Clock, MapPin, Wrench, Award, Phone } from 'lucide-react';

const SOCIAL_CONFIG = [
  {
    key: 'instagram_url',
    label: 'Instagram',
    hover: 'hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-500 hover:to-purple-600 hover:border-transparent',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    key: 'facebook_url',
    label: 'Facebook',
    hover: 'hover:bg-[#1877F2] hover:border-transparent',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M14 9h3V5h-3c-2.8 0-5 2.2-5 5v2H6v4h3v6h4v-6h3l1-4h-4v-2c0-.6.4-1 1-1z" />
      </svg>
    )
  },
  {
    key: 'tiktok_url',
    label: 'TikTok',
    hover: 'hover:bg-black hover:border-white/40',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M16.5 3c.5 2.2 2 3.8 4.2 4.1v3.2c-1.5 0-3-.5-4.2-1.3v6.2c0 3.3-2.6 5.8-5.9 5.8S4.7 18.5 4.7 15.2c0-3.2 2.6-5.8 5.9-5.8.4 0 .8 0 1.2.1v3.3c-.4-.1-.8-.2-1.2-.2-1.4 0-2.6 1.1-2.6 2.6s1.2 2.6 2.6 2.6 2.7-1.1 2.7-2.6V3h3.2z" />
      </svg>
    )
  },
  {
    key: 'youtube_url',
    label: 'YouTube',
    hover: 'hover:bg-[#FF0000] hover:border-transparent',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />
      </svg>
    )
  },
  {
    key: 'linkedin_url',
    label: 'LinkedIn',
    hover: 'hover:bg-[#0A66C2] hover:border-transparent',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M6.5 8.5H3.5V20h3V8.5zM5 4a1.8 1.8 0 1 0 0 3.6A1.8 1.8 0 0 0 5 4zm15.5 16h-3v-6.2c0-1.5-.5-2.5-1.9-2.5-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9V20h-3V8.5h3v1.6c.4-.7 1.2-1.9 3.1-1.9 2.3 0 3.8 1.5 3.8 4.7V20z" />
      </svg>
    )
  },
  {
    key: 'twitter_url',
    label: 'X / Twitter',
    hover: 'hover:bg-neutral-900 hover:border-white/40',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M18.2 3H21l-6.1 7 7.2 11h-5.6l-4.4-6.7L6.3 21H3.5l6.5-7.5L3.1 3h5.7l4 6.1L18.2 3zm-1 16.2h1.5L7.9 4.7H6.3l10.9 14.5z" />
      </svg>
    )
  },
  {
    key: 'snapchat_url',
    label: 'Snapchat',
    hover: 'hover:bg-[#FFFC00] hover:text-black hover:border-transparent',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3c-3 0-5 2.3-5 5.4 0 1.4.2 2.4-.2 3-.4.6-1.3.7-1.8 1.1-.3.2-.2.8.4 1 .7.2 1.2.4 1.3.9.1.4-.4 1-.9 1.5-.6.5-1.2.8-1.5 1.1-.3.3 0 .8.6 1 1.1.3 2 .3 2.7 1 .7.6 1.5 1 2.4 1 .8 0 1.3-.3 2-.3s1.2.3 2 .3c.9 0 1.7-.4 2.4-1 .7-.7 1.6-.7 2.7-1 .6-.2.9-.7.6-1-.3-.3-.9-.6-1.5-1.1-.5-.5-1-1.1-.9-1.5.1-.5.6-.7 1.3-.9.6-.2.7-.8.4-1-.5-.4-1.4-.5-1.8-1.1-.4-.6-.2-1.6-.2-3C17 5.3 15 3 12 3z" />
      </svg>
    )
  }
];

const HERO_TRUST_POINTS = [
  { icon: ShieldCheck, text: 'Licensed & Insured' },
  { icon: Clock, text: '24/7 Dispatch' },
  { icon: MapPin, text: 'Free Site Visit' },
  { icon: Wrench, text: 'Same-Day Service' },
  { icon: Award, text: 'Written Warranty' }
];

export default function Hero3D({ settings, navigate }) {
  const headline = settings.hero_headline || 'One Call, We Do It All';
  const shortSub =
    settings.hero_subtext && settings.hero_subtext.length <= 82
      ? settings.hero_subtext
      : 'Licensed 24/7 AC, plumbing & electrical services across Dubai';

  const activeSocials = SOCIAL_CONFIG.filter((s) =>
    /^https?:\/\//i.test(String(settings?.[s.key] || '').trim())
  );

  return (
    <section className="relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#0C1B33]">
      {/* Simple, Crisp Original Background Image (no filters, no distortion) */}
      <picture className="absolute inset-0 w-full h-full block">
        <source media="(max-width: 767px)" srcSet="/images/hero-mobile.jpg" />
        <img
          src="/images/hero-split.jpg"
          alt="ZH Technical Expert AC and plumbing technicians working in a luxury Dubai apartment"
          fetchPriority="high"
          decoding="sync"
          loading="eager"
          className="w-full h-full object-cover object-center"
        />
      </picture>

      {/* Clean Dark Gradient for Crisp Contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(12,27,51,0.5) 0%, rgba(12,27,51,0.36) 46%, rgba(7,19,38,0.78) 100%)'
        }}
      />

      {/* Centered Buoyant 3D Floating Typography & Buttons */}
      <div className="relative z-10 text-center px-5 max-w-4xl mx-auto pt-12 pb-28 sm:pb-24">
        <div className="hero-drift-1">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0C1B33]/55 backdrop-blur-md border border-sky-300/35 text-sky-200 text-[11px] font-bold tracking-widest uppercase mb-5 shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{settings.topbar_text || '24/7 Service in Dubai'}</span>
          </div>
        </div>

        {/* Floating Colorful 3D Headline — every WORD floats independently */}
        <h1
          className="font-display font-extrabold text-[40px] sm:text-6xl lg:text-[74px] leading-[1.12] tracking-[-0.03em] flex flex-wrap items-center justify-center gap-x-[0.26em] gap-y-1"
          style={{ fontVariantNumeric: 'tabular-nums' }}
          aria-label={headline}
        >
          {headline.split(/\s+/).filter(Boolean).map((word, idx) => (
            <span
              key={`${word}-${idx}`}
              className="hero-3d-colorful inline-block hero-word-float"
              style={{
                animationDuration: `${4.4 + (idx % 4) * 0.75}s, 7s`,
                animationDelay: `${-(idx * 0.65)}s, ${-(idx * 0.5)}s`
              }}
            >
              {word}
            </span>
          ))}
        </h1>

        {/* Floating Vibrant Accent Bar */}
        <div className="hero-drift-3 mx-auto mt-4 w-28 sm:w-40 h-1.5 rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 shadow-[0_6px_20px_rgba(56,189,248,0.55)]" />

        {/* Word-by-Word Gently Floating Subtext */}
        <p
          className="mt-5 sm:mt-6 text-[15px] sm:text-lg lg:text-xl font-semibold text-white/95 max-w-xl mx-auto leading-relaxed drop-shadow-[0_3px_14px_rgba(7,19,38,0.68)] flex flex-wrap items-center justify-center gap-x-[0.28em] gap-y-0.5"
          aria-label={shortSub}
        >
          {shortSub.split(/\s+/).filter(Boolean).map((word, idx) => (
            <span
              key={`${word}-s-${idx}`}
              className="inline-block hero-subword-float"
              style={{
                animationDuration: `${4.8 + (idx % 5) * 0.6}s`,
                animationDelay: `${-(idx * 0.35)}s`
              }}
            >
              {word}
            </span>
          ))}
        </p>

        {/* Floating 3D Buttons */}
        <div className="mt-9 flex items-center justify-center gap-4 flex-wrap">
          <div className="hero-drift-btn-1">
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="btn-talk h-12 sm:h-[54px] px-8 sm:px-10 rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400 text-[#071326] font-extrabold text-sm sm:text-[15px] shadow-[0_6px_0_rgba(7,89,133,0.9),0_18px_36px_rgba(14,165,233,0.45)] cursor-pointer"
            >
              Book Now
            </button>
          </div>

          <div className="hero-drift-btn-2">
            <a
              href={`tel:+${settings.phone_raw}`}
              className="btn-talk h-12 sm:h-[54px] px-7 sm:px-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xl border border-white/55 text-white font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 shadow-[0_6px_0_rgba(12,27,51,0.55),0_16px_32px_rgba(0,0,0,0.28)]"
            >
              <Phone className="w-4 h-4 text-sky-300" />
              <span>Call Now</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom-left Social Links (Desktop) */}
      {activeSocials.length > 0 && (
        <div className="hidden xl:flex items-center gap-2 absolute left-8 bottom-24 z-20">
          {activeSocials.map((s) => (
            <a
              key={s.key}
              href={settings[s.key]}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              title={s.label}
              className={`w-10 h-10 rounded-xl bg-[#0C1B33]/55 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-all duration-200 hover:-translate-y-1 ${s.hover}`}
            >
              {s.icon}
            </a>
          ))}
        </div>
      )}

      {/* Centered Bottom Architectural Info Strip */}
      <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-24rem)]">
        <div className="hero-drift-strip flex items-stretch divide-x divide-white/15 rounded-xl bg-[#071326]/70 backdrop-blur-xl border border-white/20 shadow-[0_14px_34px_rgba(0,0,0,0.34)] overflow-hidden">
          {HERO_TRUST_POINTS.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="px-4 lg:px-5 py-3 flex items-center gap-2 text-white/95 text-[11px] lg:text-xs font-semibold tracking-wide whitespace-nowrap hover:bg-white/10 transition-colors"
            >
              <Icon className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Bottom Social Row */}
      {activeSocials.length > 0 && (
        <div className="md:hidden absolute inset-x-4 bottom-20 z-20 flex items-center justify-center gap-2.5">
          {activeSocials.map((s) => (
            <a
              key={s.key}
              href={settings[s.key]}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              className="w-9 h-9 rounded-xl bg-[#0C1B33]/60 backdrop-blur-md border border-white/25 text-white flex items-center justify-center active:scale-95 transition-transform"
            >
              {s.icon}
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
