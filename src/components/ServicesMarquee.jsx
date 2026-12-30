import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import ServiceIcon from './IconMap.jsx';
import SmartMarquee from './SmartMarquee.jsx';

export default function ServicesMarquee({ services, navigate }) {
  if (!services.length) return null;

  return (
    <SmartMarquee
      items={services}
      autoScroll
      globalKeyboard
      ariaLabel="Featured technical services"
      trackClassName="gap-5 sm:gap-6 px-5 sm:px-14 py-9"
      itemKey={(s, idx) => `${s.slug}-${idx}`}
      renderItem={(s, idx, isSelected) => (
        <article
          className={`relative w-[270px] sm:w-[335px] bg-white rounded-3xl border overflow-hidden flex flex-col transition-all duration-300 ${
            isSelected
              ? 'border-sky-400 shadow-[0_28px_60px_-16px_rgba(12,27,51,0.32)]'
              : 'border-slate-200 shadow-sm'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate(`/service/${s.slug}`)}
            className="aspect-[16/10] overflow-hidden bg-slate-100 w-full cursor-pointer"
          >
            <img
              src={s.image_url || '/images/service-ac.jpg'}
              alt={s.page_title}
              draggable={false}
              className={`w-full h-full object-cover transition-transform duration-500 ${isSelected ? 'scale-105' : ''}`}
              loading="lazy"
            />
          </button>
          <div className="p-4 sm:p-5 flex flex-col flex-1">
            <div className="flex items-start gap-3 mb-2">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#0C1B33] to-sky-700 text-sky-200 flex items-center justify-center shrink-0">
                <ServiceIcon name={s.icon} className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-bold text-sm sm:text-base text-[#0C1B33] truncate">
                  <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-left hover:text-sky-600 transition-colors cursor-pointer">
                    {s.name}
                  </button>
                </h3>
                <div className="text-[11px] font-semibold text-sky-700 mt-0.5">
                  {s.category_name || 'Technical Service'}
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">{s.short_desc}</p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="icon-nudge text-xs font-bold text-sky-700 inline-flex items-center gap-1 hover:text-sky-900 cursor-pointer">
                Details
                <ArrowUpRight className="w-3.5 h-3.5 icon-nudge-target" />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}&category=${encodeURIComponent(s.category_slug || '')}`)}
                className="btn-primary-3d px-3.5 sm:px-4 py-1.5 rounded-lg font-bold text-xs cursor-pointer"
              >
                Book Now
              </button>
            </div>
          </div>
        </article>
      )}
    />
  );
}
