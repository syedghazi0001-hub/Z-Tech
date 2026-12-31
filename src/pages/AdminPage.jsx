import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck, LogOut, RefreshCw, Download, Trash2, MessageCircle, Plus, Save,
  CalendarCheck2, Users, Wrench, MapPin, HelpCircle, Phone, FileText, Layers,
  PanelLeftClose, PanelLeftOpen, Menu, X, ExternalLink, Eye, Pencil, CheckCircle2, ClipboardList, Image as ImageIcon, Package
} from 'lucide-react';
import { apiFetch, buildWaLink, getLocalDateStr } from '../lib/api.js';
import ImageUploadField from '../components/ImageUploadField.jsx';

const SIDEBAR_ITEMS = [
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck2 },
  { id: 'package_clients', label: 'Package Clients', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'technicians', label: 'Technicians', icon: Users },
  { id: 'amc', label: 'AMC Plans', icon: ClipboardList },
  { id: 'projects', label: 'Recent Work', icon: ImageIcon },
  { id: 'areas', label: 'Areas', icon: MapPin },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'contact', label: 'Contact & Logo', icon: Phone },
  { id: 'audit', label: 'Audit Logs', icon: FileText }
];

const STATUS_TEMPLATES = [
  { id: 'accepted', label: 'Your service request has been accepted', nextStatus: 'confirmed', header: 'Your service request has been accepted!' },
  { id: 'on_the_way', label: 'Your technician is on the way', nextStatus: 'assigned', header: 'Your technician is on the way!' },
  { id: 'completed', label: 'Completed — Thank you!', nextStatus: 'completed', header: 'Your service is completed — Thank you for choosing ZH Technical Expert!' }
];

const ETA_OPTIONS = ['30 mins', '45 mins', '60 mins', '90 mins', '2 hours', 'As scheduled'];

function safeParseList(jsonStr) {
  try {
    const arr = JSON.parse(jsonStr || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export default function AdminPage({ onRefreshPublic, navigate }) {
  const [auth, setAuth] = useState({ checked: false, user: null });
  const [login, setLogin] = useState({ email: 'admin@zhexperts.local', password: '' });
  const [loginErr, setLoginErr] = useState('');
  const [loginCooldown, setLoginCooldown] = useState(0);

  const [tab, setTab] = useState('bookings');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [pkgCatFilter, setPkgCatFilter] = useState('');
  const [pkgTypeFilter, setPkgTypeFilter] = useState('all');
  const [pkgSearch, setPkgSearch] = useState('');
  const [pkgNameFilter, setPkgNameFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, byStatus: {}, logs: [] });
  const [settings, setSettings] = useState({});
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [amcPlans, setAmcPlans] = useState([]);
  const [projects, setProjects] = useState([]);
  const [areas, setAreas] = useState([]);
  const [faqs, setFaqs] = useState([]);

  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilterMode, setDateFilterMode] = useState('all'); // all | today | yesterday | week | custom
  const [customDate, setCustomDate] = useState('');
  const [liveVersion, setLiveVersion] = useState(0);
  const [lastSynced, setLastSynced] = useState('');

  // Clean Pop-out Form Modals
  const [viewBooking, setViewBooking] = useState(null);
  const [waModal, setWaModal] = useState(null);
  const [waTemplate, setWaTemplate] = useState('accepted');
  const [waTechId, setWaTechId] = useState('');
  const [waEta, setWaEta] = useState('45 mins');
  const [waCustomText, setWaCustomText] = useState('');
  const [waAutoStatus, setWaAutoStatus] = useState(true);
  const [waRecipient, setWaRecipient] = useState('primary');

  const [editor, setEditor] = useState(null); // { type: 'category'|'service'|'technician'|'amc'|'area'|'faq', data: {...}, isNew: bool }

  const toast = (text) => { setErrMsg(''); setMsg(text); setTimeout(() => setMsg(''), 3200); };
  const fail = (text) => { setMsg(''); setErrMsg(text || 'Action failed'); setTimeout(() => setErrMsg(''), 4500); };

  useEffect(() => {
    apiFetch('/api/admin/me')
      .then((r) => setAuth({ checked: true, user: r.user }))
      .catch(() => setAuth({ checked: true, user: null }));
  }, []);

  useEffect(() => {
    if (loginCooldown <= 0) return;
    const t = setInterval(() => setLoginCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [loginCooldown]);

  const loadAll = async () => {
    const [bRes, sRes, stRes, cRes, svRes, tRes, pRes, prRes, aRes, fRes] = await Promise.all([
      apiFetch('/api/admin/bookings'),
      apiFetch('/api/admin/stats'),
      apiFetch('/api/admin/settings'),
      apiFetch('/api/admin/categories'),
      apiFetch('/api/admin/services'),
      apiFetch('/api/admin/technicians'),
      apiFetch('/api/admin/amc-plans'),
      apiFetch('/api/admin/projects'),
      apiFetch('/api/admin/areas'),
      apiFetch('/api/admin/faqs')
    ]);
    setBookings(bRes.bookings || []);
    setStats(sRes || { total: 0, byStatus: {}, logs: [] });
    setSettings(stRes.settings || {});
    setCategories(cRes.categories || []);
    setServices(svRes.services || []);
    setTechnicians(tRes.technicians || []);
    setAmcPlans(pRes.plans || []);
    setProjects(prRes.projects || []);
    setAreas(aRes.areas || []);
    setFaqs(fRes.faqs || []);
    setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  };

  const syncSigRef = useRef('');
  useEffect(() => {
    if (!auth.user) return;
    loadAll().catch(() => {});
    let active = true;
    const poll = async () => {
      if (!active || document.visibilityState !== 'visible') return;
      try {
        const s = await apiFetch('/api/admin/sync');
        const sig = `${s?.data_version || 0}:${s?.booking_count || 0}:${s?.booking_updated_at || 0}`;
        if (!syncSigRef.current) {
          syncSigRef.current = sig;
          setLiveVersion(Number(s?.data_version) || 0);
        } else if (sig !== syncSigRef.current) {
          syncSigRef.current = sig;
          setLiveVersion(Number(s?.data_version) || 0);
          loadAll().catch(() => {});
        }
      } catch {}
    };
    const onFocusOrVis = () => { if (document.visibilityState === 'visible') poll(); };
    window.addEventListener('focus', onFocusOrVis);
    document.addEventListener('visibilitychange', onFocusOrVis);
    const timer = setInterval(poll, 5000);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', onFocusOrVis);
      document.removeEventListener('visibilitychange', onFocusOrVis);
    };
  }, [auth.user]);

  const activeTechs = useMemo(() => technicians.filter((t) => t.is_active !== 0), [technicians]);
  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c.name])), [categories]);

  const filteredBookings = useMemo(() => {
    const todayStr = getLocalDateStr(0);
    const yestStr = getLocalDateStr(-1);
    const weekAgoStr = getLocalDateStr(-7);
    const q = search.toLowerCase();

    return bookings.filter((b) => {
      const d = String(b.preferred_date || '');
      if (dateFilterMode === 'today' && d !== todayStr) return false;
      if (dateFilterMode === 'yesterday' && d !== yestStr) return false;
      if (dateFilterMode === 'week' && d < weekAgoStr) return false;
      if (dateFilterMode === 'custom' && customDate && d !== customDate) return false;
      if (!q) return true;
      return `${b.ref_code} ${b.name} ${b.phone} ${b.alt_phone} ${b.service} ${b.area} ${b.address} ${b.issue}`.toLowerCase().includes(q);
    });
  }, [bookings, search, dateFilterMode, customDate]);

  const getRankedTechsForBooking = (booking) => {
    if (!booking) return [];
    const bCat = booking.category_slug || services.find((s) => s.name === booking.service)?.category_slug || '';
    const bArea = String(booking.area || '').toLowerCase();
    return activeTechs
      .map((t) => {
        const catMatch = t.category_slug === 'all' || (bCat && t.category_slug === bCat);
        const areaStr = String(t.assigned_areas || '').toLowerCase();
        const areaMatch = areaStr.includes('all dubai') || (bArea && areaStr.includes(bArea));
        let score = 0;
        let tag = 'Other';
        if (catMatch && areaMatch) { score = 3; tag = 'Best Match'; }
        else if (catMatch) { score = 2; tag = 'Category Match'; }
        else if (areaMatch) { score = 1; tag = 'Area Match'; }
        if (t.availability_status === 'available') score += 0.5;
        return { ...t, matchScore: score, matchTag: tag };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  };

  const buildStructuredWaMessage = (booking, tplId, techId, eta) => {
    const tpl = STATUS_TEMPLATES.find((x) => x.id === tplId) || STATUS_TEMPLATES[0];
    const tech = activeTechs.find((t) => String(t.id) === String(techId));
    const lines = [
      `Hello ${booking.name},`,
      '',
      `*${tpl.header}*`,
      '',
      `• Ref: ${booking.ref_code}`,
      `• Name: ${booking.name}`,
      `• Phone: ${booking.phone}`,
      booking.alt_phone ? `• WhatsApp / Botim: ${booking.alt_phone}` : null,
      `• Service: ${booking.service}`,
      `• Area: ${booking.area}`,
      booking.address ? `• Address: ${booking.address}` : null,
      booking.location_url ? `• Live Location: ${booking.location_url}` : null,
      `• Date: ${booking.preferred_date || 'Flexible'}`,
      booking.issue ? `• Details: ${booking.issue}` : null
    ].filter(Boolean);
    if (tech) {
      lines.push(`• Technician: ${tech.name} (${tech.specialty})`);
      if (tech.phone) lines.push(`• Tech Phone: ${tech.phone}`);
    }
    if (tplId !== 'completed' && eta) lines.push(`• Arrival ETA: ${eta}`);
    lines.push('', `— ${settings.company_name || 'ZH Technical Expert'}`);
    return lines.join('\n');
  };

  const openWaModal = (booking) => {
    const ranked = getRankedTechsForBooking(booking);
    const defaultTechId = ranked[0]?.id ? String(ranked[0].id) : '';
    const defaultTpl = booking.status === 'assigned' ? 'on_the_way' : booking.status === 'completed' ? 'completed' : 'accepted';
    setWaModal(booking);
    setWaRecipient(booking?.alt_phone ? 'alt' : 'primary');
    setWaTemplate(defaultTpl);
    setWaTechId(defaultTechId);
    setWaEta('45 mins');
    setWaAutoStatus(true);
    setWaCustomText(buildStructuredWaMessage(booking, defaultTpl, defaultTechId, '45 mins'));
  };

  const refreshWaPreview = (nextTpl, nextTech, nextEta) => {
    if (!waModal) return;
    setWaCustomText(buildStructuredWaMessage(waModal, nextTpl, nextTech, nextEta));
  };

  const handleDispatchStatusAfterLink = async () => {
    if (waModal && waAutoStatus) {
      const tpl = STATUS_TEMPLATES.find((x) => x.id === waTemplate);
      if (tpl?.nextStatus) {
        try {
          await apiFetch('/api/admin/bookings', {
            method: 'PATCH',
            body: JSON.stringify({ id: waModal.id, status: tpl.nextStatus, admin_notes: waModal.admin_notes || '' })
          });
          toast(`WhatsApp opened & ${waModal.ref_code} updated to ${tpl.nextStatus}`);
          loadAll();
        } catch (err) { fail(err.message); }
      }
    }
    setWaModal(null);
  };

  const doLogin = async (e) => {
    e.preventDefault();
    setLoginErr('');
    try {
      const r = await apiFetch('/api/admin/login', { method: 'POST', body: JSON.stringify(login) });
      setAuth({ checked: true, user: r.user });
    } catch (err) {
      if (err.status === 429 && err.retryAfterSec) setLoginCooldown(err.retryAfterSec);
      setLoginErr(err.message);
    }
  };

  const doLogout = async () => {
    await apiFetch('/api/admin/logout', { method: 'POST' });
    setAuth({ checked: true, user: null });
  };

  const updateStatus = async (b, status) => {
    try {
      await apiFetch('/api/admin/bookings', { method: 'PATCH', body: JSON.stringify({ id: b.id, status, admin_notes: b.admin_notes || '' }) });
      toast(`Updated ${b.ref_code} → ${status}`);
      loadAll();
      if (viewBooking?.id === b.id) setViewBooking({ ...viewBooking, status });
    } catch (err) { fail(err.message); }
  };

  const saveEditor = async (e) => {
    e.preventDefault();
    if (!editor) return;
    const { type, data, isNew } = editor;
    const endpointMap = {
      category: '/api/admin/categories',
      service: '/api/admin/services',
      technician: '/api/admin/technicians',
      amc: '/api/admin/amc-plans',
      project: '/api/admin/projects',
      area: '/api/admin/areas',
      faq: '/api/admin/faqs'
    };
    try {
      await apiFetch(endpointMap[type], {
        method: isNew ? 'POST' : 'PUT',
        body: JSON.stringify(data)
      });
      toast(`${isNew ? 'Added' : 'Updated'} successfully!`);
      setEditor(null);
      loadAll();
      onRefreshPublic();
    } catch (err) { fail(err.message); }
  };

  const deleteRow = async (endpoint, id, label) => {
    try {
      await apiFetch(`${endpoint}?id=${id}`, { method: 'DELETE' });
      toast(`${label} deleted`);
      loadAll();
      onRefreshPublic();
    } catch (err) { fail(err.message); }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
      toast('Settings & logo saved live!');
      onRefreshPublic();
    } catch (err) { fail(err.message); }
  };

  const exportCsv = () => {
    if (!filteredBookings.length) return;
    const cols = ['preferred_date', 'ref_code', 'name', 'phone', 'alt_phone', 'service', 'area', 'address', 'location_url', 'status', 'issue'];
    const csv = [cols.join(',')].concat(
      filteredBookings.map((b) => cols.map((c) => `"${String(b[c] || '').replace(/"/g, '""')}"`).join(','))
    ).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'zh-bookings.csv';
    a.click();
  };

  if (!auth.checked) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9] text-sm font-medium text-slate-500">Checking session...</div>;
  }

  if (!auth.user) {
    return (
      <section className="min-h-screen px-4 bg-[#0C1B33] flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-2xl p-8">
          <div className="w-11 h-11 rounded-xl bg-[#0C1B33] text-sky-300 flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[#0C1B33]">ZH Admin Login</h1>
          <form onSubmit={doLogin} className="mt-6 space-y-4">
            <input required type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} placeholder="Admin email" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
            <input required type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} placeholder="Password (ADMIN_PASSWORD)" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
            {loginErr && <div className="text-xs font-semibold text-red-600">{loginErr}</div>}
            {loginCooldown > 0 && <div className="text-xs font-bold text-amber-700">Locked — retry in {loginCooldown}s</div>}
            <button disabled={loginCooldown > 0} type="submit" className="w-full h-11 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white font-bold text-sm cursor-pointer">Sign In</button>
          </form>
          <button type="button" onClick={() => navigate('/')} className="block w-full text-center mt-4 text-xs font-semibold text-slate-500 hover:text-[#0C1B33]">← Back to Website</button>
        </div>
      </section>
    );
  }

  const activeNav = SIDEBAR_ITEMS.find((i) => i.id === tab) || SIDEBAR_ITEMS[0];
  const rankedModalTechs = waModal ? getRankedTechsForBooking(waModal) : [];
  const waTargetPhone = waModal ? (waRecipient === 'alt' && waModal.alt_phone ? waModal.alt_phone : waModal.phone) : '';
  const waHref = waModal ? buildWaLink(waTargetPhone, waCustomText) : '#';

  const renderSidebarNav = (compact = false) => (
    <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
      {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            title={compact ? label : undefined}
            onClick={() => { setTab(id); setMobileDrawer(false); }}
            className={`w-full flex items-center gap-3 px-3 h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              active ? 'bg-sky-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            } ${compact ? 'justify-center px-0' : ''}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!compact && <span className="truncate">{label}</span>}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F1F5F9]">
      {/* WORDPRESS-STYLE LEFT SIDEBAR */}
      <aside className={`hidden md:flex flex-col shrink-0 bg-[#0C1B33] text-white sticky top-0 h-screen transition-all ${sidebarOpen ? 'w-56' : 'w-[66px]'}`}>
        <div className={`h-16 px-4 flex items-center border-b border-white/10 ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
          {sidebarOpen && <span className="font-display font-bold text-sm">ZH Admin</span>}
          <button type="button" onClick={() => setSidebarOpen((v) => !v)} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer">
            {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>
        </div>
        {renderSidebarNav(!sidebarOpen)}
        <div className="p-2.5 border-t border-white/10 space-y-1">
          <button type="button" onClick={() => navigate('/')} className={`w-full flex items-center gap-3 px-3 h-9 rounded-lg text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer ${!sidebarOpen ? 'justify-center px-0' : ''}`}>
            <ExternalLink className="w-4 h-4 shrink-0" />{sidebarOpen && <span>Live Site</span>}
          </button>
          <button type="button" onClick={doLogout} className={`w-full flex items-center gap-3 px-3 h-9 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer ${!sidebarOpen ? 'justify-center px-0' : ''}`}>
            <LogOut className="w-4 h-4 shrink-0" />{sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawer(false)} />
          <aside className="relative w-64 max-w-[82vw] bg-[#0C1B33] text-white flex flex-col h-full z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <span className="font-display font-bold text-sm">ZH Admin</span>
              <button type="button" onClick={() => setMobileDrawer(false)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            {renderSidebarNav(false)}
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileDrawer(true)} className="md:hidden w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center"><Menu className="w-5 h-5" /></button>
            <div>
              <h1 className="font-display font-bold text-lg text-[#0C1B33]">{activeNav.label}</h1>
              <p className="text-[11px] text-slate-500">Live Sync v{liveVersion || 1}{lastSynced ? ` · ${lastSynced}` : ''}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={loadAll} className="h-9 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0C1B33] inline-flex items-center gap-1.5 cursor-pointer">
              <RefreshCw className="w-3.5 h-3.5" /><span className="hidden sm:inline">Refresh</span>
            </button>
            {tab === 'bookings' && (
              <button type="button" onClick={exportCsv} className="h-9 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0C1B33] inline-flex items-center gap-1.5 cursor-pointer">
                <Download className="w-3.5 h-3.5" /><span className="hidden sm:inline">CSV</span>
              </button>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          {msg && <div className="mb-4 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{msg}</div>}
          {errMsg && <div className="mb-4 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">{errMsg}</div>}

          {/* TAB: BOOKINGS — FLAT, CLEAN, DATE-FILTERABLE TABLE */}
          {tab === 'bookings' && (
            <div className="space-y-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search client, phone, service, area..."
                  className="w-full md:max-w-sm h-10 px-3.5 rounded-lg border border-slate-300 text-sm"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={dateFilterMode}
                    onChange={(e) => setDateFilterMode(e.target.value)}
                    className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs font-bold text-[#0C1B33]"
                  >
                    <option value="all">All Dates</option>
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="week">Last 7 Days</option>
                    <option value="custom">Pick Date...</option>
                  </select>
                  {dateFilterMode === 'custom' && (
                    <input
                      type="date"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-slate-300 text-xs font-semibold"
                    />
                  )}
                  <span className="text-xs font-bold text-slate-500 pl-2">{filteredBookings.length} Bookings</span>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0C1B33] text-white text-xs uppercase tracking-wider">
                        <th className="px-5 py-3.5 font-bold">Date</th>
                        <th className="px-5 py-3.5 font-bold">Client Name</th>
                        <th className="px-5 py-3.5 font-bold">Phone</th>
                        <th className="px-5 py-3.5 font-bold">Service</th>
                        <th className="px-5 py-3.5 font-bold">Area</th>
                        <th className="px-5 py-3.5 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50">
                          <td className="px-5 py-4 font-bold text-[#0C1B33] whitespace-nowrap">{b.preferred_date}</td>
                          <td className="px-5 py-4 font-semibold text-[#0C1B33]">{b.name}</td>
                          <td className="px-5 py-4 font-medium text-slate-700 whitespace-nowrap">{b.phone}</td>
                          <td className="px-5 py-4 font-medium text-slate-800">{b.service}</td>
                          <td className="px-5 py-4 text-slate-600">{b.area}</td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button type="button" onClick={() => setViewBooking(b)} className="h-9 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#0C1B33] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                                <Eye className="w-3.5 h-3.5" /> View
                              </button>
                              <button type="button" onClick={() => openWaModal(b)} className="h-9 px-3 rounded-lg bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                                <MessageCircle className="w-3.5 h-3.5" /> Dispatch
                              </button>
                              <button type="button" onClick={() => deleteRow('/api/admin/bookings', b.id, 'Booking')} className="h-9 w-9 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!filteredBookings.length && (
                        <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">No bookings match your filter.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditor({ type: 'category', isNew: true, data: { name: '', short_desc: '', keywords: '', image_url: '', icon: 'layers' } })} className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add New Category
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Image</th>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Description</th>
                      <th className="px-5 py-3.5">Hidden Keywords</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {categories.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">{c.image_url ? <img src={c.image_url} alt="" className="w-12 h-9 rounded object-cover border" /> : <span className="text-xs text-slate-400">—</span>}</td>
                        <td className="px-5 py-3 font-bold text-[#0C1B33]">{c.name}</td>
                        <td className="px-5 py-3 text-xs text-slate-600 max-w-xs">{c.short_desc}</td>
                        <td className="px-5 py-3 text-xs text-slate-500 max-w-xs truncate">{c.keywords || '—'}</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditor({ type: 'category', isNew: false, data: { ...c } })} className="h-8 px-3 rounded-lg border border-slate-300 text-xs font-bold text-[#0C1B33] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                            <button type="button" onClick={() => deleteRow('/api/admin/categories', c.id, 'Category')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: SERVICES */}
          {tab === 'services' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditor({ type: 'service', isNew: true, data: { name: '', page_title: '', category_slug: categories[0]?.slug || 'cooling-mep', price_note: 'Confirm with Hassan', short_desc: '', keywords: '', image_url: '', icon: 'wrench', featured: 0, is_active: 1 } })} className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add New Service
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Image</th>
                      <th className="px-5 py-3.5">Service</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Price Note</th>
                      <th className="px-5 py-3.5">Featured</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {services.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">{s.image_url ? <img src={s.image_url} alt="" className="w-12 h-9 rounded object-cover border" /> : <span className="text-xs text-slate-400">—</span>}</td>
                        <td className="px-5 py-3 font-bold text-[#0C1B33]">{s.name}</td>
                        <td className="px-5 py-3 text-xs font-semibold text-slate-700">{catMap[s.category_slug] || s.category_slug}</td>
                        <td className="px-5 py-3 text-xs text-slate-600">{s.price_note}</td>
                        <td className="px-5 py-3 text-xs font-bold">{s.featured ? 'Yes' : 'No'}</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditor({ type: 'service', isNew: false, data: { ...s } })} className="h-8 px-3 rounded-lg border border-slate-300 text-xs font-bold text-[#0C1B33] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                            <button type="button" onClick={() => deleteRow('/api/admin/services', s.id, 'Service')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: TECHNICIANS */}
          {tab === 'technicians' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditor({ type: 'technician', isNew: true, data: { name: '', specialty: '', category_slug: 'all', assigned_areas: 'All Dubai', availability_status: 'available', image_url: '', phone: '', experience: '', is_active: 1 } })} className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add New Technician
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Photo</th>
                      <th className="px-5 py-3.5">Name</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Assigned Areas</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {technicians.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">{t.image_url ? <img src={t.image_url} alt="" className="w-10 h-10 rounded-full object-cover border" /> : <span className="text-xs text-slate-400">—</span>}</td>
                        <td className="px-5 py-3"><div className="font-bold text-[#0C1B33]">{t.name}</div><div className="text-xs text-slate-500">{t.specialty}</div></td>
                        <td className="px-5 py-3 text-xs font-semibold text-slate-700">{t.category_slug === 'all' ? 'All-Rounder' : (catMap[t.category_slug] || t.category_slug)}</td>
                        <td className="px-5 py-3 text-xs text-slate-600">{t.assigned_areas}</td>
                        <td className="px-5 py-3 text-xs font-bold capitalize text-slate-700">{t.availability_status}</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditor({ type: 'technician', isNew: false, data: { ...t } })} className="h-8 px-3 rounded-lg border border-slate-300 text-xs font-bold text-[#0C1B33] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                            <button type="button" onClick={() => deleteRow('/api/admin/technicians', t.id, 'Technician')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* TAB: PACKAGE CLIENTS (MONTHLY / ANNUAL / CUSTOM PACKAGES CATEGORY-WISE) */}
          {tab === 'package_clients' && (() => {
            const allPkg = bookings.filter((b) => ['package', 'monthly', 'amc'].includes(b.booking_type));
            const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.name]));
            const filteredPkg = allPkg.filter((b) => {
              if (pkgTypeFilter !== 'all' && b.booking_type !== pkgTypeFilter) return false;
              if (pkgNameFilter !== 'all' && !String(b.service || '').toLowerCase().includes(pkgNameFilter.toLowerCase())) return false;
              if (pkgCatFilter && b.category_slug !== pkgCatFilter) return false;
              if (pkgSearch.trim()) {
                const q = pkgSearch.toLowerCase();
                return [b.name, b.phone, b.area, b.service, b.ref_code].some((v) => String(v || '').toLowerCase().includes(q));
              }
              return true;
            });
            const countMonthly = allPkg.filter((b) => b.booking_type === 'monthly').length;
            const countAnnual = allPkg.filter((b) => b.booking_type === 'amc').length;
            const countCustom = allPkg.filter((b) => b.booking_type === 'package').length;
            const pkgNameOptions = Array.from(new Set([...amcPlans.map((p) => p.name), ...allPkg.map((b) => b.service)].filter(Boolean)));

            return (
              <div className="space-y-5">
                {/* Summary KPI Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[
                    ['Total Package Clients', allPkg.length, 'bg-[#0C1B33] text-white'],
                    ['Monthly Packages', countMonthly, 'bg-sky-600 text-white'],
                    ['Annual Plans (AMC)', countAnnual, 'bg-emerald-600 text-white'],
                    ['Custom Packages', countCustom, 'bg-indigo-600 text-white']
                  ].map(([label, val, cls]) => (
                    <div key={label} className={`rounded-2xl p-4 shadow-sm ${cls}`}>
                      <div className="text-[11px] font-bold opacity-85 uppercase tracking-wide">{label}</div>
                      <div className="font-display font-extrabold text-3xl mt-1">{val}</div>
                    </div>
                  ))}
                </div>

                {/* Search + Plan Type + Category Filters */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={pkgSearch}
                      onChange={(e) => setPkgSearch(e.target.value)}
                      placeholder="Search client, phone, area, or service..."
                      className="flex-1 h-10 px-3.5 rounded-lg border border-slate-300 text-sm"
                    />
                    <select
                      value={pkgTypeFilter}
                      onChange={(e) => setPkgTypeFilter(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                    >
                      <option value="all">All Plan Types</option>
                      <option value="monthly">Monthly Package</option>
                      <option value="amc">Annual Plan (AMC)</option>
                      <option value="package">Custom Package</option>
                    </select>
                    <select
                      value={pkgNameFilter}
                      onChange={(e) => setPkgNameFilter(e.target.value)}
                      className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold max-w-[220px]"
                    >
                      <option value="all">All Package Names</option>
                      {pkgNameOptions.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                    <button
                      type="button"
                      onClick={() => setPkgCatFilter('')}
                      className={`px-3.5 h-8 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${!pkgCatFilter ? 'bg-[#0C1B33] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                    >
                      All Categories ({allPkg.length})
                    </button>
                    {categories.map((c) => {
                      const cnt = allPkg.filter((b) => b.category_slug === c.slug).length;
                      const active = pkgCatFilter === c.slug;
                      return (
                        <button
                          key={c.slug}
                          type="button"
                          onClick={() => setPkgCatFilter(active ? '' : c.slug)}
                          className={`px-3.5 h-8 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${active ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-sky-50'}`}
                        >
                          {c.name} ({cnt})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clean Tabular View */}
                <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Client</th>
                        <th className="px-4 py-3.5">Plan Type</th>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Area</th>
                        <th className="px-4 py-3.5">Services</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {filteredPkg.length === 0 ? (
                        <tr><td colSpan={7} className="px-4 py-8 text-center text-xs text-slate-500">No package clients match the current filter yet.</td></tr>
                      ) : filteredPkg.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 text-xs font-mono text-slate-600 whitespace-nowrap">{b.preferred_date}</td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#0C1B33]">{b.name}</div>
                            <div className="text-[11px] text-slate-500">{b.phone}</div>
                          </td>
                          <td className="px-4 py-3 text-xs font-bold uppercase text-sky-700 whitespace-nowrap">
                            {b.booking_type === 'amc' ? 'Annual (AMC)' : b.booking_type === 'monthly' ? 'Monthly' : 'Custom Pkg'}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-slate-700 whitespace-nowrap">
                            {catMap[b.category_slug] || 'Multi-Category'}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">{b.area}</td>
                          <td className="px-4 py-3 text-xs text-slate-600 max-w-[240px] truncate" title={b.service}>{b.service}</td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-2">
                              <button type="button" onClick={() => setViewBooking(b)} className="h-8 px-2.5 rounded-lg border border-slate-300 text-xs font-bold text-[#0C1B33] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"><Eye className="w-3.5 h-3.5" /> View</button>
                              <button type="button" onClick={() => openWaModal(b)} className="h-8 px-2.5 rounded-lg bg-[#25D366] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"><MessageCircle className="w-3.5 h-3.5" /> Dispatch</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* TAB: AMC PLANS */}
          {tab === 'amc' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditor({ type: 'amc', isNew: true, data: { name: '', subtitle: '', price_note: 'Confirm with Hassan', badge: '', billing_cycle: 'annual', features_text: '', is_popular: 0, is_active: 1 } })} className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add New AMC Plan
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Plan Name</th>
                      <th className="px-5 py-3.5">Cycle</th>
                      <th className="px-5 py-3.5">Subtitle</th>
                      <th className="px-5 py-3.5">Price Note</th>
                      <th className="px-5 py-3.5">Features</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {amcPlans.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-bold text-[#0C1B33]">{p.name}</td>
                        <td className="px-5 py-3 text-xs font-bold uppercase text-sky-700">{p.billing_cycle || 'annual'}</td>
                        <td className="px-5 py-3 text-xs text-slate-600">{p.subtitle}</td>
                        <td className="px-5 py-3 text-xs font-semibold text-slate-700">{p.price_note}</td>
                        <td className="px-5 py-3 text-xs text-slate-500">{safeParseList(p.features_json).length} items</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditor({ type: 'amc', isNew: false, data: { ...p, features_text: safeParseList(p.features_json).join('\n') } })} className="h-8 px-3 rounded-lg border border-slate-300 text-xs font-bold text-[#0C1B33] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                            <button type="button" onClick={() => deleteRow('/api/admin/amc-plans', p.id, 'AMC Plan')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}


          {/* TAB: RECENT WORK (BEFORE / AFTER GALLERY) */}
          {tab === 'projects' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setEditor({ type: 'project', isNew: true, data: { title: '', tag: 'Before / After Pair', description: '', before_image_url: '', after_image_url: '', is_pair: 1, sort_order: 10, is_active: 1 } })}
                  className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add New Project
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Before</th>
                      <th className="px-5 py-3.5">After / Main</th>
                      <th className="px-5 py-3.5">Title</th>
                      <th className="px-5 py-3.5">Tag</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {projects.map((pr) => (
                      <tr key={pr.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          {pr.before_image_url ? (
                            <img src={pr.before_image_url} alt="Before" className="w-16 h-11 rounded-lg object-cover border border-slate-200" />
                          ) : (
                            <span className="text-[11px] text-slate-400">Single</span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <img src={pr.after_image_url || '/images/renovation-after.jpg'} alt="After" className="w-16 h-11 rounded-lg object-cover border border-slate-200" />
                        </td>
                        <td className="px-5 py-3 font-bold text-[#0C1B33]">
                          <div>{pr.title}</div>
                          {pr.description && <div className="text-[11px] font-normal text-slate-500 line-clamp-1">{pr.description}</div>}
                        </td>
                        <td className="px-5 py-3 text-xs font-semibold text-sky-700">{pr.tag}</td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setEditor({ type: 'project', isNew: false, data: { ...pr } })} className="h-8 px-3 rounded-lg border border-slate-300 text-xs font-bold text-[#0C1B33] hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"><Pencil className="w-3.5 h-3.5" /> Edit</button>
                            <button type="button" onClick={() => deleteRow('/api/admin/projects', pr.id, 'Project')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: AREAS */}
          {tab === 'areas' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditor({ type: 'area', isNew: true, data: { name: '', note: '' } })} className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add New Area
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Area Name</th>
                      <th className="px-5 py-3.5">URL Slug</th>
                      <th className="px-5 py-3.5">Description</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {areas.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-bold text-[#0C1B33]">{a.name}</td>
                        <td className="px-5 py-3 text-xs font-mono text-slate-500">/area/{a.slug}</td>
                        <td className="px-5 py-3 text-xs text-slate-600 max-w-md">{a.note}</td>
                        <td className="px-5 py-3 text-right">
                          <button type="button" onClick={() => deleteRow('/api/admin/areas', a.id, 'Area')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white inline-flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: FAQS */}
          {tab === 'faqs' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button type="button" onClick={() => setEditor({ type: 'faq', isNew: true, data: { question: '', answer: '' } })} className="h-10 px-4 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-4 h-4" /> Add New FAQ
                </button>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#0C1B33] text-white text-xs uppercase">
                      <th className="px-5 py-3.5">Question</th>
                      <th className="px-5 py-3.5">Answer</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {faqs.map((f) => (
                      <tr key={f.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-bold text-[#0C1B33]">{f.question}</td>
                        <td className="px-5 py-3 text-xs text-slate-600 max-w-lg">{f.answer}</td>
                        <td className="px-5 py-3 text-right">
                          <button type="button" onClick={() => deleteRow('/api/admin/faqs', f.id, 'FAQ')} className="h-8 w-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white inline-flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: CONTACT, SOCIAL & LOGO */}
          {tab === 'contact' && (
            <form onSubmit={saveSettings} className="space-y-5 max-w-4xl">
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-[#0C1B33]">Site Logo & Contact Numbers</h2>
                <ImageUploadField label="Website Logo (Header)" value={settings.logo_url || ''} onChange={(url) => setSettings({ ...settings, logo_url: url })} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  {[
                    ['phone_display', 'Phone Display'],
                    ['phone_raw', 'Phone Raw Digits (for tel:)'],
                    ['whatsapp_raw', 'WhatsApp Raw Digits (971...)'],
                    ['topbar_text', 'Top Bar Text'],
                    ['services_heading', 'Services Section Heading'],
                    ['footer_credit', 'Footer Credit']
                  ].map(([k, label]) => (
                    <div key={k}>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">{label}</label>
                      <input value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display font-bold text-base text-[#0C1B33]">Social Media Links (Hero Bottom-Left)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['instagram_url', 'Instagram URL'],
                    ['facebook_url', 'Facebook URL'],
                    ['tiktok_url', 'TikTok URL'],
                    ['youtube_url', 'YouTube URL'],
                    ['linkedin_url', 'LinkedIn URL'],
                    ['twitter_url', 'X / Twitter URL'],
                    ['snapchat_url', 'Snapchat URL']
                  ].map(([k, label]) => (
                    <div key={k}>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">{label}</label>
                      <input type="url" value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" className="h-11 px-6 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer">
                <Save className="w-4 h-4" /> Save Settings Live
              </button>
            </form>
          )}

          {/* TAB: AUDIT */}
          {tab === 'audit' && (
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead><tr className="bg-[#0C1B33] text-white uppercase"><th className="px-5 py-3">Actor</th><th className="px-5 py-3">Action</th><th className="px-5 py-3">Target</th><th className="px-5 py-3">Detail</th></tr></thead>
                <tbody className="divide-y divide-slate-200">
                  {(stats.logs || []).map((l) => (
                    <tr key={l.id}><td className="px-5 py-3 font-bold">{l.actor}</td><td className="px-5 py-3 font-mono text-sky-700">{l.action}</td><td className="px-5 py-3">{l.target}</td><td className="px-5 py-3 text-slate-500">{l.detail}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* FLAT BOOKING VIEW DETAILS MODAL */}
      {viewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#0C1B33] text-white flex items-center justify-between">
              <h2 className="font-display font-bold text-base">Booking Details</h2>
              <button type="button" onClick={() => setViewBooking(null)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 max-h-[75vh] overflow-y-auto">
              <table className="w-full text-sm border-collapse">
                <tbody className="divide-y divide-slate-200">
                  {[
                    ['Reference', viewBooking.ref_code],
                    ['Date', viewBooking.preferred_date],
                    ['Type', viewBooking.booking_type === 'amc' ? 'Annual Maintenance (AMC)' : 'Service Booking'],
                    ['Client Name', viewBooking.name],
                    ['Primary Phone', viewBooking.phone],
                    ['WhatsApp / Botim', viewBooking.alt_phone || '—'],
                    ['Service', viewBooking.service],
                    ['Dubai Area', viewBooking.area],
                    ['Exact Address', viewBooking.address || '—'],
                    ['Details', viewBooking.issue || '—']
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <th className="py-2.5 pr-4 text-left text-xs font-bold uppercase text-slate-500 w-36 align-top">{k}</th>
                      <td className="py-2.5 font-bold text-[#0C1B33] break-words">{v}</td>
                    </tr>
                  ))}
                  {viewBooking.location_url && (
                    <tr>
                      <th className="py-2.5 pr-4 text-left text-xs font-bold uppercase text-slate-500">Live GPS</th>
                      <td className="py-2.5"><a href={viewBooking.location_url} target="_blank" rel="noopener noreferrer" className="text-sky-700 font-bold underline">Open Google Maps</a></td>
                    </tr>
                  )}
                  <tr>
                    <th className="py-2.5 pr-4 text-left text-xs font-bold uppercase text-slate-500">Status</th>
                    <td className="py-2.5">
                      <select value={viewBooking.status} onChange={(e) => updateStatus(viewBooking, e.target.value)} className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-bold">
                        {['new', 'confirmed', 'assigned', 'completed', 'cancelled'].map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button type="button" onClick={() => setViewBooking(null)} className="h-9 px-4 rounded-lg border border-slate-300 bg-white text-xs font-bold cursor-pointer">Close</button>
              <button type="button" onClick={() => { const b = viewBooking; setViewBooking(null); openWaModal(b); }} className="h-9 px-4 rounded-lg bg-[#25D366] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><MessageCircle className="w-3.5 h-3.5" /> Dispatch</button>
            </div>
          </div>
        </div>
      )}

      {/* WHATSAPP DISPATCH MODAL (Direct <a> href so browsers NEVER block it!) */}
      {waModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#0C1B33] text-white flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-base">WhatsApp Dispatch</h2>
                <p className="text-[11px] text-slate-300">{waModal.name} · {waModal.phone} · {waModal.area}</p>
              </div>
              <button type="button" onClick={() => setWaModal(null)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                {waModal.alt_phone && (
                  <div className="mb-3">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Send WhatsApp To</label>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setWaRecipient('alt')} className={`flex-1 h-9 px-3 rounded-lg text-xs font-bold border cursor-pointer ${waRecipient === 'alt' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'}`}>WhatsApp/Botim: {waModal.alt_phone}</button>
                      <button type="button" onClick={() => setWaRecipient('primary')} className={`flex-1 h-9 px-3 rounded-lg text-xs font-bold border cursor-pointer ${waRecipient === 'primary' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'}`}>Phone: {waModal.phone}</button>
                    </div>
                  </div>
                )}
                <label className="block text-xs font-bold text-slate-600 mb-1.5">Message Template</label>
                <div className="space-y-1.5">
                  {STATUS_TEMPLATES.map((tpl) => (
                    <button key={tpl.id} type="button" onClick={() => { setWaTemplate(tpl.id); refreshWaPreview(tpl.id, waTechId, waEta); }} className={`w-full px-3 py-2 rounded-lg border text-left text-xs font-bold cursor-pointer ${waTemplate === tpl.id ? 'bg-emerald-50 border-emerald-600 text-emerald-900' : 'border-slate-200 text-slate-700'}`}>
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Assign Technician</label>
                  <select value={waTechId} onChange={(e) => { setWaTechId(e.target.value); refreshWaPreview(waTemplate, e.target.value, waEta); }} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs font-bold">
                    <option value="">None</option>
                    {rankedModalTechs.map((t) => (
                      <option key={t.id} value={String(t.id)}>[{t.matchTag}] {t.name} — {t.category_slug === 'all' ? 'All-Rounder' : (catMap[t.category_slug] || t.specialty)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">ETA</label>
                  <select value={waEta} disabled={waTemplate === 'completed'} onChange={(e) => { setWaEta(e.target.value); refreshWaPreview(waTemplate, waTechId, e.target.value); }} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs font-bold disabled:opacity-50">
                    {ETA_OPTIONS.map((eta) => <option key={eta} value={eta}>{eta}</option>)}
                  </select>
                </div>
              </div>
              <textarea rows={8} value={waCustomText} onChange={(e) => setWaCustomText(e.target.value)} className="w-full p-3 rounded-lg border border-slate-300 text-xs font-mono leading-relaxed" />
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={waAutoStatus} onChange={(e) => setWaAutoStatus(e.target.checked)} className="accent-emerald-600" />
                Auto-update status to {STATUS_TEMPLATES.find((x) => x.id === waTemplate)?.nextStatus}
              </label>
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button type="button" onClick={() => setWaModal(null)} className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-xs font-bold cursor-pointer">Cancel</button>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDispatchStatusAfterLink}
                className="h-10 px-5 rounded-lg bg-[#25D366] hover:bg-[#20BD5A] text-white text-xs font-bold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" /> Open WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* UNIFIED CLEAN ADD / EDIT MODAL FOR CATEGORIES, SERVICES, TECHNICIANS, AMC, AREAS, FAQS */}
      {editor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <form onSubmit={saveEditor} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden">
            <div className="px-6 py-4 bg-[#0C1B33] text-white flex items-center justify-between">
              <h2 className="font-display font-bold text-base capitalize">{editor.isNew ? 'Add New' : 'Edit'} {editor.type === 'amc' ? 'AMC Plan' : editor.type === 'project' ? 'Recent Work Project' : editor.type}</h2>
              <button type="button" onClick={() => setEditor(null)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {editor.type === 'category' && (
                <>
                  <input required value={editor.data.name || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, name: e.target.value } })} placeholder="Category Name *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <input value={editor.data.short_desc || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, short_desc: e.target.value } })} placeholder="Short description" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <textarea rows={2} value={editor.data.keywords || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, keywords: e.target.value } })} placeholder="Hidden search keywords (comma-separated)" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                  <ImageUploadField label="Category Image" value={editor.data.image_url || ''} onChange={(url) => setEditor({ ...editor, data: { ...editor.data, image_url: url } })} />
                </>
              )}
              {editor.type === 'service' && (
                <>
                  <input required value={editor.data.name || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, name: e.target.value } })} placeholder="Service Name *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <select value={editor.data.category_slug || 'cooling-mep'} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, category_slug: e.target.value } })} className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold">
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                  <input value={editor.data.price_note || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, price_note: e.target.value } })} placeholder="Starting price note" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <textarea rows={2} value={editor.data.short_desc || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, short_desc: e.target.value } })} placeholder="Short description" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                  <textarea rows={2} value={editor.data.keywords || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, keywords: e.target.value } })} placeholder="Hidden search keywords (comma-separated)" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                  <ImageUploadField label="Service Image" value={editor.data.image_url || ''} onChange={(url) => setEditor({ ...editor, data: { ...editor.data, image_url: url } })} />
                  <div className="flex gap-6 text-xs font-bold text-slate-700">
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={Boolean(editor.data.featured)} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, featured: e.target.checked ? 1 : 0 } })} /> Featured Marquee</label>
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editor.data.is_active !== 0} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, is_active: e.target.checked ? 1 : 0 } })} /> Active</label>
                  </div>
                </>
              )}
              {editor.type === 'technician' && (
                <>
                  <input required value={editor.data.name || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, name: e.target.value } })} placeholder="Full Name *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <input required value={editor.data.specialty || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, specialty: e.target.value } })} placeholder="Specialty (e.g. AC Specialist) *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <select value={editor.data.category_slug || 'all'} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, category_slug: e.target.value } })} className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold">
                    <option value="all">All-Rounder (All Categories)</option>
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                  <input value={editor.data.assigned_areas || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, assigned_areas: e.target.value } })} placeholder="Assigned Areas (e.g. Dubai Marina, JLT or All Dubai)" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <div className="grid grid-cols-2 gap-3">
                    <input value={editor.data.phone || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, phone: e.target.value } })} placeholder="Phone" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                    <input value={editor.data.experience || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, experience: e.target.value } })} placeholder="Experience" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  </div>
                  <select value={editor.data.availability_status || 'available'} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, availability_status: e.target.value } })} className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold">
                    <option value="available">Available</option>
                    <option value="busy">Busy</option>
                    <option value="off_duty">Off Duty</option>
                  </select>
                  <ImageUploadField label="Technician Photo" value={editor.data.image_url || ''} onChange={(url) => setEditor({ ...editor, data: { ...editor.data, image_url: url } })} />
                </>
              )}
              {editor.type === 'amc' && (
                <>
                  <input required value={editor.data.name || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, name: e.target.value } })} placeholder="Plan Name *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <input value={editor.data.subtitle || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, subtitle: e.target.value } })} placeholder="Subtitle (e.g. Villas & Townhouses)" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select value={editor.data.billing_cycle || 'annual'} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, billing_cycle: e.target.value } })} className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold">
                      <option value="annual">Annual (Yearly)</option>
                      <option value="monthly">Monthly</option>
                      <option value="custom">Custom Package</option>
                    </select>
                    <input value={editor.data.price_note || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, price_note: e.target.value } })} placeholder="Price Note" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                    <input value={editor.data.badge || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, badge: e.target.value } })} placeholder="Badge (e.g. Most Popular)" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  </div>
                  <textarea rows={4} value={editor.data.features_text || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, features_text: e.target.value } })} placeholder="Features (one per line)" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700"><input type="checkbox" checked={Boolean(editor.data.is_popular)} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, is_popular: e.target.checked ? 1 : 0 } })} /> Highlight as Popular Plan</label>
                </>
              )}
              {editor.type === 'project' && (
                <>
                  <input required value={editor.data.title || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, title: e.target.value } })} placeholder="Project Title (e.g. Marina Villa Repainting) *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input value={editor.data.tag || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, tag: e.target.value } })} placeholder="Tag (e.g. Before / After Pair)" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                    <input type="number" value={editor.data.sort_order ?? 10} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, sort_order: Number(e.target.value) } })} placeholder="Sort Order" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  </div>
                  <textarea rows={2} value={editor.data.description || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, description: e.target.value } })} placeholder="Short project details shown on the website" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                  <ImageUploadField label="Before Image (optional for single photo)" value={editor.data.before_image_url || ''} onChange={(url) => setEditor({ ...editor, data: { ...editor.data, before_image_url: url } })} />
                  <ImageUploadField label="After / Main Image *" value={editor.data.after_image_url || ''} onChange={(url) => setEditor({ ...editor, data: { ...editor.data, after_image_url: url } })} />
                  <div className="flex gap-6 text-xs font-bold text-slate-700">
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={Boolean(editor.data.is_pair)} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, is_pair: e.target.checked ? 1 : 0 } })} /> Before / After Slider Pair</label>
                    <label className="inline-flex items-center gap-2"><input type="checkbox" checked={editor.data.is_active !== 0} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, is_active: e.target.checked ? 1 : 0 } })} /> Active</label>
                  </div>
                </>
              )}
              {editor.type === 'area' && (
                <>
                  <input required value={editor.data.name || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, name: e.target.value } })} placeholder="Dubai Area Name *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <textarea rows={2} value={editor.data.note || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, note: e.target.value } })} placeholder="Short description" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                </>
              )}
              {editor.type === 'faq' && (
                <>
                  <input required value={editor.data.question || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, question: e.target.value } })} placeholder="Question *" className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm" />
                  <textarea required rows={3} value={editor.data.answer || ''} onChange={(e) => setEditor({ ...editor, data: { ...editor.data, answer: e.target.value } })} placeholder="Answer *" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
                </>
              )}
            </div>
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button type="button" onClick={() => setEditor(null)} className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-xs font-bold cursor-pointer">Cancel</button>
              <button type="submit" className="h-10 px-5 rounded-lg bg-[#0C1B33] hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Save className="w-4 h-4" /> Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
