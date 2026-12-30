import React, { useMemo, useState } from 'react';
import { Search, X, Tag, ArrowLeft, ArrowUpRight } from 'lucide-react';
import ServiceIcon from '../components/IconMap.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { fuzzySearchServices } from '../lib/fuzzySearch.js';

export default function ServicesPage({ categories = [], services = [], navigate }) {
  const [activeCat, setActiveCat] = useState('all');
  const [query, setQuery] = useState('');

  const catMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.slug, c])),
    [categories]
  );

  const filtered = useMemo(() => {
    const base = query.trim()
      ? fuzzySearchServices(query, services, categories)
      : services;
    if (activeCat === 'all') return base;
    return base.filter((s) => s.category_slug === activeCat);
  }, [services, categories, query, activeCat]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 sm:py-14 px-5 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0C1B33] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>

        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <SectionHeading>All Specialist Services</SectionHeading>
          <span className="text-xs font-bold text-slate-500">
            Showing {filtered.length} service{filtered.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Search & Category Filters */}
        <div className="mb-8 space-y-4">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services (e.g. ac gas, plumbing leak, painting)..."
              className="w-full h-11 pl-11 pr-10 rounded-xl bg-white border border-slate-300 text-sm text-[#0C1B33] focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              className={`px-4 h-9 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                activeCat === 'all' ? 'bg-[#0C1B33] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All ({services.length})
            </button>
            {categories.map((c) => {
              const count = services.filter((s) => s.category_slug === c.slug).length;
              const active = activeCat === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setActiveCat(c.slug)}
                  className={`px-4 h-9 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active ? 'bg-sky-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:border-sky-400'
                  }`}
                >
                  <ServiceIcon name={c.icon} className="w-3.5 h-3.5" />
                  <span>{c.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Responsive Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((s) => (
              <article
                key={s.slug}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-sky-400 hover:-translate-y-1.5 hover:shadow-xl transition-all duration-300"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/service/${s.slug}`)}
                  className="aspect-[16/10] w-full bg-slate-100 overflow-hidden cursor-pointer"
                >
                  <img
                    src={s.image_url || '/images/service-ac.jpg'}
                    alt={s.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                </button>
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 text-[10px] font-bold">
                      <Tag className="w-2.5 h-2.5" />
                      {s.category_name || catMap[s.category_slug]?.name || 'Service'}
                    </span>
                    <div className="w-7 h-7 rounded-lg bg-[#0C1B33] text-sky-300 flex items-center justify-center shrink-0">
                      <ServiceIcon name={s.icon} className="w-3.5 h-3.5" />
                    </div>
                  </div>
                  <h3 className="font-display font-bold text-sm sm:text-base text-[#0C1B33] leading-snug">
                    <button type="button" onClick={() => navigate(`/service/${s.slug}`)} className="text-left hover:text-sky-600 cursor-pointer">
                      {s.name}
                    </button>
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed line-clamp-2 flex-1">
                    {s.short_desc}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/service/${s.slug}`)}
                      className="flex-1 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0C1B33] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Details
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/book?service=${encodeURIComponent(s.name)}&category=${encodeURIComponent(s.category_slug || '')}`)}
                      className="flex-1 h-9 rounded-xl bg-[#0C1B33] hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            No matching services found. Try another keyword or{' '}
            <button type="button" onClick={() => navigate('/book')} className="text-sky-700 font-bold underline cursor-pointer">
              book a free site visit
            </button>.
          </div>
        )}
      </div>
    </div>
  );
}
