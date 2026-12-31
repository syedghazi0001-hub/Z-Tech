import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MobileStickyBar from './components/MobileStickyBar.jsx';
import FloatingActions from './components/FloatingActions.jsx';
import HomePage from './pages/HomePage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import BookPage from './pages/BookPage.jsx';
import AmcPage from './pages/AmcPage.jsx';
import ServicePage from './pages/ServicePage.jsx';
import AreaPage from './pages/AreaPage.jsx';
import LegalPage from './pages/LegalPage.jsx';
const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));
import { apiFetch } from './lib/api.js';

const FALLBACK = {
  settings: {
    company_name: 'ZH Technical Expert',
    topbar_text: '24/7 Service in Dubai',
    hero_headline: 'One Call, We Do It All',
    hero_subtext: 'Licensed 24/7 AC, plumbing & electrical services across Dubai',
    services_heading: 'Complete Technical Services',
    phone_display: '+971 50 000 0000',
    phone_raw: '971500000000',
    whatsapp_raw: '971500000000',
    instagram_url: 'https://www.instagram.com/zhexperts',
    facebook_url: '',
    tiktok_url: '',
    youtube_url: '',
    linkedin_url: '',
    twitter_url: '',
    snapchat_url: '',
    footer_credit: 'Demo preview by Syed Ghazi'
  },
  categories: [],
  services: [],
  areas: [],
  faqs: [],
  technicians: [],
  amc_plans: [],
  projects: []
};

export default function App() {
  const [loc, setLoc] = useState(() => ({
    pathname: window.location.pathname || '/',
    search: window.location.search || ''
  }));
  const BOOTSTRAP_CACHE_KEY = 'zh_bootstrap_v1';
  const normalizeBootstrap = (res) => ({
    ...FALLBACK,
    ...res,
    settings: { ...FALLBACK.settings, ...(res?.settings || {}) },
    categories: Array.isArray(res?.categories) ? res.categories : [],
    technicians: Array.isArray(res?.technicians) ? res.technicians : [],
    amc_plans: Array.isArray(res?.amc_plans) ? res.amc_plans : [],
    projects: Array.isArray(res?.projects) ? res.projects : []
  });

  const [data, setData] = useState(() => {
    try {
      const cached = sessionStorage.getItem(BOOTSTRAP_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed?.data?.settings) return normalizeBootstrap(parsed.data);
      }
    } catch {}
    return FALLBACK;
  });

  const versionRef = useRef(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navTimerRef = useRef(null);

  const loadBootstrap = async (force = false, versionHint = 0) => {
    try {
      const url = versionHint ? `/api/bootstrap?v=${versionHint}` : `/api/bootstrap${force ? `?t=${Date.now()}` : ''}`;
      const res = await apiFetch(url);
      if (res?.settings) {
        const nextVer = Number(res.data_version) || 1;
        versionRef.current = nextVer;
        const normalized = normalizeBootstrap(res);
        setData(normalized);
        try {
          sessionStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify({
            version: nextVer,
            ts: Date.now(),
            data: res
          }));
        } catch {}
      }
    } catch {
      // Keeps cached/fallback data during local preview or offline blip
    }
  };

  const checkLiveState = async () => {
    if (document.visibilityState !== 'visible') return;
    try {
      const s = await apiFetch('/api/state');
      const serverVer = Number(s?.data_version) || 0;
      if (serverVer && serverVer !== versionRef.current) {
        await loadBootstrap(true, serverVer);
      }
    } catch {}
  };

  useEffect(() => {
    try {
      const cachedRaw = sessionStorage.getItem(BOOTSTRAP_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        versionRef.current = Number(cached?.version) || 0;
      }
    } catch {}

    loadBootstrap(false, versionRef.current);

    const onPop = () => setLoc({ pathname: window.location.pathname || '/', search: window.location.search || '' });
    const onFocusOrVis = () => { if (document.visibilityState === 'visible') checkLiveState(); };
    window.addEventListener('popstate', onPop);
    window.addEventListener('focus', onFocusOrVis);
    document.addEventListener('visibilitychange', onFocusOrVis);
    const syncTimer = setInterval(checkLiveState, 10000);

    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('focus', onFocusOrVis);
      document.removeEventListener('visibilitychange', onFocusOrVis);
      clearInterval(syncTimer);
    };
  }, []);

  const navigate = (to) => {
    const [rawPath, rawSearch] = to.split('?');
    const pathname = rawPath || '/';
    const search = rawSearch ? `?${rawSearch}` : '';
    if (pathname === loc.pathname && search === loc.search) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    setIsTransitioning(true);
    navTimerRef.current = setTimeout(() => {
      window.history.pushState({}, '', to);
      setLoc({ pathname, search });
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => setIsTransitioning(false));
    }, 145);
  };

  const params = new URLSearchParams(loc.search);
  const isHome = loc.pathname === '/' || loc.pathname === '';
  const isAdmin = loc.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-[#F1F5F9]">
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-medium text-slate-500">Loading admin panel...</div>}>
          <AdminPage onRefreshPublic={() => loadBootstrap(true)} navigate={navigate} />
        </Suspense>
      </div>
    );
  }

  let view;
  if (loc.pathname === '/services' || loc.pathname === '/services/') {
    view = (
      <div className="pt-16">
        <ServicesPage
          categories={data.categories}
          services={data.services}
          navigate={navigate}
        />
      </div>
    );
  } else if (loc.pathname.startsWith('/book')) {
    view = (
      <div className="pt-16">
        <BookPage
          categories={data.categories}
          services={data.services}
          areas={data.areas}
          settings={data.settings}
          prefillService={params.get('service') || ''}
          prefillCategory={params.get('category') || ''}
          prefillArea={params.get('area') || ''}
          prefillType={params.get('type') || 'service'}
          navigate={navigate}
        />
      </div>
    );
  } else if (loc.pathname === '/privacy' || loc.pathname === '/privacy/') {
    view = <div className="pt-16"><LegalPage type="privacy" settings={data.settings} navigate={navigate} /></div>;
  } else if (loc.pathname === '/terms' || loc.pathname === '/terms/') {
    view = <div className="pt-16"><LegalPage type="terms" settings={data.settings} navigate={navigate} /></div>;
  } else if (loc.pathname === '/warranty' || loc.pathname === '/warranty/') {
    view = <div className="pt-16"><LegalPage type="warranty" settings={data.settings} navigate={navigate} /></div>;
  } else if (loc.pathname.startsWith('/amc')) {
    view = (
      <div className="pt-16">
        <AmcPage plans={data.amc_plans} areas={data.areas} navigate={navigate} />
      </div>
    );
  } else if (loc.pathname.startsWith('/service/')) {
    const slug = loc.pathname.replace('/service/', '').split('/')[0];
    const svc = data.services.find((s) => s.slug === slug);
    view = svc ? <div className="pt-20"><ServicePage service={svc} services={data.services} areas={data.areas} settings={data.settings} navigate={navigate} /></div> : <HomePage data={data} navigate={navigate} />;
  } else if (loc.pathname.startsWith('/area/')) {
    const slug = loc.pathname.replace('/area/', '').split('/')[0];
    const area = data.areas.find((a) => a.slug === slug);
    view = area ? <div className="pt-20"><AreaPage area={area} services={data.services} settings={data.settings} navigate={navigate} /></div> : <HomePage data={data} navigate={navigate} />;
  } else {
    view = <HomePage data={data} navigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header settings={data.settings} navigate={navigate} isHome={isHome} />
      {isTransitioning && (
        <div className="fixed top-0 inset-x-0 z-[100] h-[3px] bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400 animate-routeBar pointer-events-none" />
      )}
      <main
        key={`${loc.pathname}${loc.search}`}
        className={`flex-1 ${isTransitioning ? 'page-exit' : 'page-enter'}`}
      >
        {view}
      </main>
      <Footer settings={data.settings} services={data.services} areas={data.areas} navigate={navigate} />
      <MobileStickyBar settings={data.settings} navigate={navigate} />
      <FloatingActions settings={data.settings} navigate={navigate} isBookPage={loc.pathname.startsWith('/book')} />
    </div>
  );
}
