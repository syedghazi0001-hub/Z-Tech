import React, { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MobileStickyBar from './components/MobileStickyBar.jsx';
import HomePage from './pages/HomePage.jsx';
import ServicePage from './pages/ServicePage.jsx';
import AreaPage from './pages/AreaPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import { apiFetch } from './lib/api.js';

const FALLBACK = {
  settings: {
    company_name: 'ZH Technical Expert',
    topbar_text: '24/7 Service in Dubai',
    hero_headline: 'One Call, We Do It All',
    hero_subtext: 'Licensed 24/7 AC repair, plumbing, electrical, carpentry, deep cleaning, and painting across Dubai communities.',
    phone_display: '+971 50 000 0000',
    phone_raw: '971500000000',
    whatsapp_raw: '971500000000',
    instagram_url: 'https://www.instagram.com/zhexperts',
    footer_credit: 'Demo preview by Syed Ghazi'
  },
  services: [],
  areas: [],
  faqs: []
};

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname || '/');
  const [data, setData] = useState(FALLBACK);

  const loadBootstrap = async () => {
    try {
      const res = await apiFetch('/api/bootstrap');
      if (res?.settings) setData(res);
    } catch {
      // Keeps fallback during pure local Vite preview before Cloudflare D1 binding
    }
  };

  useEffect(() => {
    loadBootstrap();
    const onPop = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (to) => {
    if (to !== window.location.pathname) {
      window.history.pushState({}, '', to);
      setPath(to);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  let view;
  if (path.startsWith('/admin')) {
    view = <AdminPage onRefreshPublic={loadBootstrap} navigate={navigate} />;
  } else if (path.startsWith('/service/')) {
    const slug = path.replace('/service/', '').split('/')[0];
    const svc = data.services.find((s) => s.slug === slug);
    view = svc ? <ServicePage service={svc} areas={data.areas} settings={data.settings} navigate={navigate} /> : <HomePage data={data} navigate={navigate} />;
  } else if (path.startsWith('/area/')) {
    const slug = path.replace('/area/', '').split('/')[0];
    const area = data.areas.find((a) => a.slug === slug);
    view = area ? <AreaPage area={area} services={data.services} settings={data.settings} navigate={navigate} /> : <HomePage data={data} navigate={navigate} />;
  } else {
    view = <HomePage data={data} navigate={navigate} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header settings={data.settings} navigate={navigate} />
      <main className="flex-1">{view}</main>
      <Footer settings={data.settings} services={data.services} areas={data.areas} navigate={navigate} />
      <MobileStickyBar settings={data.settings} navigate={navigate} />
    </div>
  );
}
