import React from 'react';
import { ShieldCheck, Clock, MapPin, Award, ArrowUpRight, Phone } from 'lucide-react';

const LEFT_REEL = [
  {
    src: '/images/service-ac.jpg',
    label: 'AC Repair & Cooling',
    slug: 'ac-repair'
  },
  {
    src: '/images/service-plumbing.jpg',
    label: 'Plumbing & Leaks',
    slug: 'plumbing'
  },
  {
    src: '/images/renovation-after.jpg',
    label: 'Carpentry & Finishing',
    slug: 'carpentry'
  }
];

const RIGHT_REEL = [
  {
    src: '/images/service-electrical.jpg',
    label: 'Electrical & DB',
    slug: 'electrical'
  },
  {
    src: '/images/service-painting.jpg',
    label: 'Villa Painting',
    slug: 'painting'
  },
  {
    src: '/images/hero-technician.jpg',
    label: 'Deep Cleaning',
    slug: 'deep-cleaning'
  }
];

const TRUST_ITEMS = [
  { icon: ShieldCheck, text: 'Licensed & Insured' },
  { icon: Clock, text: '24/7 Dispatch' },
  { icon: MapPin, text: 'Free Site Visit' },
  { icon: Award, text: 'Written Warranty' }
];

const SOCIAL_CONFIG = [
  {
    key: 'instagram_url',
    label: 'Instagram',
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
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M14 9h3V5h-3c-2.8 0-5 2.2-5 5v2H6v4h3v6h4v-6h3l1-4h-4v-2c0-.6.4-1 1-1z" />
      </svg>
    )
  },
  {
    key: 'tiktok_url',
    label: 'TikTok',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M16.5 3c.5 2.2 2 3.8 4.2 4.1v3.2c-1.5 0-3-.5-4.2-1.3v6.2c0 3.3-2.6 5.8-5.9 5.8S4.7 18.5 4.7 15.2c0-3.2 2.6-5.8 5.9-5.8.4 0 .8 0 1.2.1v3.3c-.4-.1-.8-.2-1.2-.2-1.4 0-2.6 1.1-2.6 2.6s1.2 2.6 2.6 2.6 2.7-1.1 2.7-2.6V3h3.2z" />
      </svg>
    )
  },
  {
    key: 'youtube_url',
    label: 'YouTube',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />
      </svg>
    )
  },
  {
    key: 'linkedin_url',
    label: 'LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M6.5 8.5H3.5V20h3V8.5zM5 4a1.8 1.8 0 1 0 0 3.6A1.8 1.8 0 0 0 5 4zm15.5 16h-3v-6.2c0-1.5-.5-2.5-1.9-2.5-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9V20h-3V8.5h3v1.6c.4-.7 1.2-1.9 3.1-1.9 2.3 0 3.8 1.5 3.8 4.7V20z" />
      </svg>
    )
  },
  {
    key: 'twitter_url',
    label: 'X / Twitter',
    icon: (
      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
        <path d="M18.2 3H21l-6.1 7 7.2 11h-5.6l-4.4-6.7L6.3 21H3.5l6.5-7.5L3.1 3h5.7l4 6.1L18.2 3zm-1 16.2h1.5L7.9 4.7H6.3l10.9 14.5z" />
      </svg>
    )
  }
];

function ReelCard({ item, navigate, priority = false }) {
  return (
    <button
      type="button"
      onClick={() => navigate(`/service/${item.slug}`)}
      className="group relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200/80 shadow-[0_10px_28px_-14px_rgba(12,27,51,0.22)] text-left cursor-pointer shrink-0 block"
    >
      <img
        src={item.src}
        alt={item.label}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#071326]/75 via-[#071326]/10 to-transparent" />
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
        <span className="text-white text-xs font-bold tracking-tight drop-shadow-sm">
          {item.label}
        </span>
        <span className="w-6 h-6 rounded-full bg-white/90 text-[#0C1B33] flex items-center justify-center opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 shrink-0">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </button>
  );
}

export default function Hero3D({ settings, navigate }) {
  const headline = settings.hero_headline || 'One Call, We Do It All';
  const shortSub =
    settings.hero_subtext && settings.hero_subtext.length <= 92
      ? settings.hero_subtext
      : 'Licensed 24/7 AC, plumbing, electrical & home maintenance across Dubai.';

  const activeSocials = SOCIAL_CONFIG.filter((s) => /^https?:\/\//i.test(String(settings?.[s.key] || '').trim()));

  return (
    <section className="relative w-full min-h-[100svh] bg-gradient-to-br from-[#F8FAFC] via-white to-[#EEF5FC] text-[#0C1B33] overflow-hidden flex items-center">
      {/* Subtle architectural grid backdrop */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.16) 1px, transparent 1px)',
          backgroundSize: '64px 64px'
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-24 pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Calm, Decent, Executive Typography & Clear Actions */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 shadow-sm text-[11px] font-bold tracking-wide text-[#0C1B33] uppercase mb-5 animate-heroRise">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{settings.topbar_text || '24/7 Service in Dubai'}</span>
            </div>

            <h1
              className="font-display font-extrabold text-[38px] sm:text-5xl lg:text-[62px] leading-[1.06] tracking-[-0.03em] text-[#0C1B33] animate-heroRise"
              style={{ animationDelay: '70ms' }}
            >
              {headline}
            </h1>

            <p
              className="mt-4 sm:mt-5 text-[15px] sm:text-lg text-slate-600 max-w-lg mx-auto lg:mx-0 leading-relaxed animate-heroRise"
              style={{ animationDelay: '140ms' }}
            >
              {shortSub}
            </p>

            {/* Primary Actions */}
            <div
              className="mt-8 flex items-center justify-center lg:justify-start gap-3 sm:gap-3.5 flex-wrap animate-heroRise"
              style={{ animationDelay: '210ms' }}
            >
              <button
                type="button"
                onClick={() => navigate('/book')}
                className="btn-talk h-12 sm:h-[52px] px-7 sm:px-8 rounded-xl bg-[#0C1B33] hover:bg-[#13294B] text-white font-bold text-sm sm:text-[15px] shadow-[0_12px_28px_-10px_rgba(12,27,51,0.5)] cursor-pointer"
              >
                Book Now
              </button>

              <a
                href={`tel:+${settings.phone_raw}`}
                className="btn-talk h-12 sm:h-[52px] px-6 sm:px-7 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-[#0C1B33] font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <Phone className="w-4 h-4 text-sky-600" />
                <span>Call Now</span>
              </a>
            </div>

            {/* Clean Architectural Trust Boxes */}
            <div
              className="mt-9 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-xl mx-auto lg:mx-0 animate-heroRise"
              style={{ animationDelay: '280ms' }}
            >
              {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="px-3 py-2.5 rounded-xl bg-white/85 backdrop-blur-sm border border-slate-200/80 flex items-center gap-2 text-left"
                >
                  <Icon className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="text-[11px] font-semibold text-slate-700 leading-tight">{text}</span>
                </div>
              ))}
            </div>

            {/* Subtle Social Links */}
            {activeSocials.length > 0 && (
              <div className="mt-6 flex items-center justify-center lg:justify-start gap-2">
                {activeSocials.map((s) => (
                  <a
                    key={s.key}
                    href={settings[s.key]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#0C1B33] hover:border-slate-300 flex items-center justify-center transition-colors shadow-sm"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT (Desktop): Quiet Dual Opposite-Scroll Photo Filmstrip */}
          <div className="hidden lg:grid lg:col-span-6 grid-cols-2 gap-4 h-[calc(100svh-8rem)] max-h-[640px] min-h-[480px] overflow-hidden relative hero-reel-mask group/reel">
            <div className="flex flex-col gap-4 animate-reelUp group-hover/reel:[animation-play-state:paused]">
              {[...LEFT_REEL, ...LEFT_REEL].map((item, i) => (
                <ReelCard key={`l-${i}`} item={item} navigate={navigate} priority={i < 2} />
              ))}
            </div>
            <div className="flex flex-col gap-4 animate-reelDown group-hover/reel:[animation-play-state:paused] -mt-16">
              {[...RIGHT_REEL, ...RIGHT_REEL].map((item, i) => (
                <ReelCard key={`r-${i}`} item={item} navigate={navigate} priority={i < 2} />
              ))}
            </div>
          </div>

          {/* Mobile: Crisp Single Vertical Hero Photo Preview Strip */}
          <div className="lg:hidden">
            <div className="relative rounded-2xl overflow-hidden shadow-[0_18px_40px_-18px_rgba(12,27,51,0.3)] border border-slate-200/80 aspect-[4/3]">
              <img
                src="/images/hero-mobile.jpg"
                alt="ZH Technical Expert technician in Dubai"
                fetchPriority="high"
                decoding="sync"
                loading="eager"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#071326]/70 to-transparent flex items-end p-4">
                <span className="text-white text-xs font-semibold tracking-wide">
                  Tap any service below to book instantly
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
