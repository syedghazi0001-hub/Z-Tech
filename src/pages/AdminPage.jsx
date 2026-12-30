import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck, LogOut, RefreshCw, Download, Trash2, MessageCircle, Plus, Save,
  CalendarCheck2, Users, Wrench, MapPin, HelpCircle, Phone, FileText, Layers,
  PanelLeftClose, PanelLeftOpen, Menu, X, ExternalLink, Send, CheckCircle2, Star, Image as ImageIcon
} from 'lucide-react';
import { apiFetch, buildWaLink } from '../lib/api.js';

const SIDEBAR_ITEMS = [
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck2 },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'technicians', label: 'Technicians', icon: Users },
  { id: 'areas', label: 'Areas', icon: MapPin },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'contact', label: 'Contact & Social', icon: Phone },
  { id: 'audit', label: 'Audit Logs', icon: FileText }
];

const STATUS_TEMPLATES = [
  { id: 'accepted', label: 'Your service request has been accepted', nextStatus: 'confirmed', header: 'Your service request has been accepted!' },
  { id: 'on_the_way', label: 'Your technician is on the way', nextStatus: 'assigned', header: 'Your technician is on the way!' },
  { id: 'completed', label: 'Completed — Thank you!', nextStatus: 'completed', header: 'Your service is completed — Thank you for choosing ZH Technical Expert!' }
];

const ETA_OPTIONS = ['30 mins', '45 mins', '60 mins', '90 mins', '2 hours', 'As scheduled'];

const STATUS_BADGE = {
  new: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  assigned: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200'
};

export default function AdminPage({ onRefreshPublic, navigate }) {
  const [auth, setAuth] = useState({ checked: false, user: null });
  const [login, setLogin] = useState({ email: 'admin@zhexperts.local', password: '' });
  const [loginErr, setLoginErr] = useState('');
  const [loginCooldown, setLoginCooldown] = useState(0);

  const [tab, setTab] = useState('bookings');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {}, logs: [] });
  const [settings, setSettings] = useState({});
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [areas, setAreas] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [search, setSearch] = useState('');
  const [liveVersion, setLiveVersion] = useState(0);
  const [lastSynced, setLastSynced] = useState('');

  // Add forms
  const [newCat, setNewCat] = useState({ name: '', short_desc: '', keywords: '', image_url: '', icon: 'layers' });
  const [newTech, setNewTech] = useState({ name: '', specialty: '', category_slug: 'all', assigned_areas: 'All Dubai', availability_status: 'available', image_url: '', phone: '', experience: '' });
  const [newService, setNewService] = useState({ name: '', page_title: '', category_slug: 'cooling-mep', price_note: 'Confirm with Hassan', short_desc: '', keywords: '', image_url: '', icon: 'wrench', featured: false });
  const [newArea, setNewArea] = useState({ name: '', note: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });

  // WhatsApp Dispatch Modal state
  const [waModal, setWaModal] = useState(null);
  const [waTemplate, setWaTemplate] = useState('accepted');
  const [waTechId, setWaTechId] = useState('');
  const [waEta, setWaEta] = useState('45 mins');
  const [waCustomText, setWaCustomText] = useState('');
  const [waAutoStatus, setWaAutoStatus] = useState(true);

  const toast = (text) => { setErrMsg(''); setMsg(text); setTimeout(() => setMsg(''), 3200); };
  const fail = (text) => { setMsg(''); setErrMsg(text || 'Action failed'); setTimeout(() => setErrMsg(''), 4000); };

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
    const [bRes, sRes, stRes, cRes, svRes, aRes, fRes, tRes] = await Promise.all([
      apiFetch('/api/admin/bookings'),
      apiFetch('/api/admin/stats'),
      apiFetch('/api/admin/settings'),
      apiFetch('/api/admin/categories'),
      apiFetch('/api/admin/services'),
      apiFetch('/api/admin/areas'),
      apiFetch('/api/admin/faqs'),
      apiFetch('/api/admin/technicians')
    ]);
    setBookings(bRes.bookings || []);
    setStats(sRes || { total: 0, byStatus: {}, logs: [] });
    setSettings(stRes.settings || {});
    setCategories(cRes.categories || []);
    setServices(svRes.services || []);
    setAreas(aRes.areas || []);
    setFaqs(fRes.faqs || []);
    setTechnicians(tRes.technicians || []);
    setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  };

  useEffect(() => {
    if (!auth.user) return;
    loadAll().catch(() => {});
    let active = true;
    const poll = async () => {
      if (!active || document.visibilityState !== 'visible') return;
      try {
        const s = await apiFetch('/api/state');
        const nextVer = Number(s?.data_version) || 0;
        if (nextVer && nextVer !== liveVersion) {
          setLiveVersion(nextVer);
          if (liveVersion !== 0) loadAll().catch(() => {});
        }
      } catch {}
    };
    const timer = setInterval(poll, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [auth.user, liveVersion]);

  const activeTechs = useMemo(() => technicians.filter((t) => t.is_active !== 0), [technicians]);
  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.slug, c.name])), [categories]);

  // Smart rank technicians for a booking by category + assigned Dubai area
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
        let tag = 'Other Crew';
        if (catMatch && areaMatch) { score = 3; tag = '★ Best Match'; }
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
      `• Client: ${booking.name}`,
      `• Phone: ${booking.phone}`,
      booking.alt_phone ? `• Alt Phone: ${booking.alt_phone}` : null,
      `• Service: ${booking.service}`,
      `• Area: ${booking.area}`,
      booking.location_url ? `• Live Location: ${booking.location_url}` : null,
      `• Date: ${booking.preferred_date || 'Flexible'}`,
      booking.issue ? `• Issue: ${booking.issue}` : null
    ].filter((x) => x !== null);

    if (tech) {
      lines.push(`• Technician: ${tech.name} (${tech.specialty})`);
      if (tech.phone) lines.push(`• Tech Phone: ${tech.phone}`);
    }
    if (tplId !== 'completed' && eta) {
      lines.push(`• Arrival ETA: ${eta}`);
    }
    lines.push('', `— ${settings.company_name || 'ZH Technical Expert'}`);
    return lines.join('\n');
  };

  const openWaModal = (booking) => {
    const ranked = getRankedTechsForBooking(booking);
    const defaultTechId = ranked[0]?.id ? String(ranked[0].id) : '';
    const defaultTpl = booking.status === 'assigned' ? 'on_the_way' : booking.status === 'completed' ? 'completed' : 'accepted';
    setWaModal(booking);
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

  const sendWaDispatch = async () => {
    if (!waModal) return;
    window.open(buildWaLink(waModal.phone, waCustomText), '_blank', 'noopener,noreferrer');
    if (waAutoStatus) {
      const tpl = STATUS_TEMPLATES.find((x) => x.id === waTemplate);
      if (tpl?.nextStatus) {
        try {
          await apiFetch('/api/admin/bookings', {
            method: 'PATCH',
            body: JSON.stringify({ id: waModal.id, status: tpl.nextStatus, admin_notes: waModal.admin_notes || '' })
          });
          toast(`Dispatched WhatsApp & updated ${waModal.ref_code} → ${tpl.nextStatus}`);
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
    } catch (err) { fail(err.message); }
  };

  const deleteBooking = async (id) => {
    try { await apiFetch(`/api/admin/bookings?id=${id}`, { method: 'DELETE' }); toast('Booking deleted'); loadAll(); }
    catch (err) { fail(err.message); }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/categories', { method: 'POST', body: JSON.stringify(newCat) });
      setNewCat({ name: '', short_desc: '', keywords: '', image_url: '', icon: 'layers' });
      toast('Category added!');
      loadAll();
      onRefreshPublic();
    } catch (err) { fail(err.message); }
  };

  const saveCategory = async (c) => {
    try { await apiFetch('/api/admin/categories', { method: 'PUT', body: JSON.stringify(c) }); toast(`Saved ${c.name}`); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const deleteCategory = async (id) => {
    try { await apiFetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' }); toast('Category deleted'); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const addTechnician = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/technicians', { method: 'POST', body: JSON.stringify(newTech) });
      setNewTech({ name: '', specialty: '', category_slug: 'all', assigned_areas: 'All Dubai', availability_status: 'available', image_url: '', phone: '', experience: '' });
      toast('Technician added!');
      loadAll();
      onRefreshPublic();
    } catch (err) { fail(err.message); }
  };

  const saveTechnician = async (t) => {
    try { await apiFetch('/api/admin/technicians', { method: 'PUT', body: JSON.stringify(t) }); toast(`Saved ${t.name}`); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const deleteTechnician = async (id) => {
    try { await apiFetch(`/api/admin/technicians?id=${id}`, { method: 'DELETE' }); toast('Technician removed'); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const addService = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/services', { method: 'POST', body: JSON.stringify(newService) });
      setNewService({ name: '', page_title: '', category_slug: categories[0]?.slug || 'cooling-mep', price_note: 'Confirm with Hassan', short_desc: '', keywords: '', image_url: '', icon: 'wrench', featured: false });
      toast('New service added!');
      loadAll();
      onRefreshPublic();
    } catch (err) { fail(err.message); }
  };

  const saveService = async (s) => {
    try { await apiFetch('/api/admin/services', { method: 'PUT', body: JSON.stringify(s) }); toast(`Saved ${s.name}`); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const deleteService = async (id) => {
    try { await apiFetch(`/api/admin/services?id=${id}`, { method: 'DELETE' }); toast('Service deleted'); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    try { await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) }); toast('Contact & social settings saved live!'); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const addArea = async (e) => {
    e.preventDefault();
    try { await apiFetch('/api/admin/areas', { method: 'POST', body: JSON.stringify(newArea) }); setNewArea({ name: '', note: '' }); toast('Area added'); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const addFaq = async (e) => {
    e.preventDefault();
    try { await apiFetch('/api/admin/faqs', { method: 'POST', body: JSON.stringify(newFaq) }); setNewFaq({ question: '', answer: '' }); toast('FAQ added'); loadAll(); onRefreshPublic(); }
    catch (err) { fail(err.message); }
  };

  const exportCsv = () => {
    if (!bookings.length) return;
    const cols = ['ref_code', 'booking_type', 'name', 'phone', 'alt_phone', 'service', 'area', 'location_url', 'preferred_date', 'status', 'issue'];
    const csv = [cols.join(',')].concat(
      bookings.map((b) => cols.map((c) => `"${String(b[c] || '').replace(/"/g, '""')}"`).join(','))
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
      <section className="min-h-screen px-4 bg-gradient-to-br from-[#071326] via-[#0C1B33] to-[#0F294A] flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-2xl p-8">
          <div className="w-12 h-12 rounded-2xl bg-[#0C1B33] text-sky-300 flex items-center justify-center mb-5 shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#0C1B33]">ZH Admin Panel</h1>
          <p className="mt-1.5 text-xs text-slate-500">Protected by PBKDF2-SHA256, HMAC HttpOnly session & D1 rate limiting.</p>
          <form onSubmit={doLogin} className="mt-6 space-y-3.5">
            <input required type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} placeholder="Admin email" className="input-3d w-full h-12 px-4 rounded-xl text-sm" />
            <input required type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} placeholder="Password (ADMIN_PASSWORD secret)" className="input-3d w-full h-12 px-4 rounded-xl text-sm" />
            {loginErr && <div className="text-xs font-semibold text-red-600">{loginErr}</div>}
            {loginCooldown > 0 && <div className="text-xs font-bold text-amber-700">Locked — retry in {loginCooldown}s</div>}
            <button disabled={loginCooldown > 0} type="submit" className="btn-primary-3d w-full h-12 rounded-xl font-bold text-sm disabled:opacity-60 cursor-pointer">Sign In</button>
          </form>
          <button type="button" onClick={() => navigate('/')} className="block w-full text-center mt-5 text-xs font-semibold text-slate-500 hover:text-[#0C1B33]">← Back to Website</button>
        </div>
      </section>
    );
  }

  const filtered = bookings.filter((b) =>
    `${b.ref_code} ${b.booking_type} ${b.name} ${b.phone} ${b.alt_phone} ${b.service} ${b.area} ${b.issue}`.toLowerCase().includes(search.toLowerCase())
  );

  const activeNav = SIDEBAR_ITEMS.find((i) => i.id === tab) || SIDEBAR_ITEMS[0];
  const rankedModalTechs = waModal ? getRankedTechsForBooking(waModal) : [];

  const renderSidebarNav = (compact = false) => (
    <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
      {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
        const active = tab === id;
        const badge = id === 'bookings' ? stats.byStatus?.new || 0 : id === 'technicians' ? activeTechs.length : id === 'categories' ? categories.length : null;
        return (
          <button
            key={id}
            type="button"
            title={compact ? label : undefined}
            onClick={() => { setTab(id); setMobileDrawer(false); }}
            className={`group w-full flex items-center gap-3 px-3 h-11 rounded-xl text-sm font-semibold transition-all duration-150 micro-press focus-ring cursor-pointer ${
              active ? 'bg-sky-500 text-white shadow-md shadow-sky-900/30' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            } ${compact ? 'justify-center px-0' : ''}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!compact && <span className="flex-1 text-left truncate">{label}</span>}
            {!compact && badge !== null && badge > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                active ? 'bg-white text-sky-700' : id === 'bookings' ? 'bg-amber-400 text-[#0C1B33]' : 'bg-white/15 text-slate-200'
              }`}>{badge}</span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F1F5F9]">
      {/* DESKTOP WORDPRESS-STYLE LEFT SIDEBAR */}
      <aside className={`hidden md:flex flex-col shrink-0 bg-[#0C1B33] text-white border-r border-slate-800 transition-all duration-250 sticky top-0 h-screen ${sidebarOpen ? 'w-60' : 'w-[70px]'}`}>
        <div className={`h-16 px-4 flex items-center border-b border-white/10 ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
          {sidebarOpen && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-sky-500 text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0">ZH</div>
              <span className="font-display font-bold text-sm truncate">Admin Panel</span>
            </div>
          )}
          <button type="button" onClick={() => setSidebarOpen((v) => !v)} className="w-8 h-8 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center micro-press cursor-pointer">
            {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>
        </div>
        {renderSidebarNav(!sidebarOpen)}
        <div className="p-2.5 border-t border-white/10 space-y-1">
          <button type="button" onClick={() => navigate('/')} className={`w-full flex items-center gap-3 px-3 h-10 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white micro-press cursor-pointer ${!sidebarOpen ? 'justify-center px-0' : ''}`}>
            <ExternalLink className="w-4 h-4 shrink-0" />{sidebarOpen && <span>View Live Site</span>}
          </button>
          <button type="button" onClick={doLogout} className={`w-full flex items-center gap-3 px-3 h-10 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/20 micro-press cursor-pointer ${!sidebarOpen ? 'justify-center px-0' : ''}`}>
            <LogOut className="w-4 h-4 shrink-0" />{sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileDrawer(false)} />
          <aside className="relative w-64 max-w-[82vw] bg-[#0C1B33] text-white flex flex-col h-full shadow-2xl z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <span className="font-display font-bold text-sm">ZH Admin Panel</span>
              <button type="button" onClick={() => setMobileDrawer(false)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
            </div>
            {renderSidebarNav(false)}
            <div className="p-3 border-t border-white/10 space-y-1">
              <button type="button" onClick={() => { setMobileDrawer(false); navigate('/'); }} className="w-full flex items-center gap-3 px-3 h-10 rounded-xl text-xs font-semibold text-slate-300 hover:bg-white/10"><ExternalLink className="w-4 h-4" /> View Live Site</button>
              <button type="button" onClick={doLogout} className="w-full flex items-center gap-3 px-3 h-10 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/20"><LogOut className="w-4 h-4" /> Logout</button>
            </div>
          </aside>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={() => setMobileDrawer(true)} className="md:hidden w-9 h-9 rounded-xl bg-slate-100 text-[#0C1B33] flex items-center justify-center micro-press"><Menu className="w-5 h-5" /></button>
            <div className="min-w-0">
              <h1 className="font-display font-extrabold text-lg sm:text-xl text-[#0C1B33] truncate">{activeNav.label}</h1>
              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-semibold text-emerald-700">Live Sync</span>
                <span className="hidden sm:inline">· v{liveVersion || 1}{lastSynced ? ` (${lastSynced})` : ''}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={loadAll} className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0C1B33] inline-flex items-center gap-1.5 micro-press cursor-pointer"><RefreshCw className="w-3.5 h-3.5" /><span className="hidden sm:inline">Refresh</span></button>
            {tab === 'bookings' && (
              <button type="button" onClick={exportCsv} className="h-9 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0C1B33] inline-flex items-center gap-1.5 micro-press cursor-pointer"><Download className="w-3.5 h-3.5" /><span className="hidden sm:inline">CSV</span></button>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          {msg && <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2 animate-fadeInUp"><CheckCircle2 className="w-4 h-4 shrink-0" /><span>{msg}</span></div>}
          {errMsg && <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold animate-fadeInUp">{errMsg}</div>}

          {/* TAB: BOOKINGS */}
          {tab === 'bookings' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  ['Total Bookings', stats.total, 'border-slate-200'],
                  ['New', stats.byStatus?.new || 0, 'border-amber-300 bg-amber-50/40'],
                  ['Confirmed', stats.byStatus?.confirmed || 0, 'border-sky-300 bg-sky-50/40'],
                  ['Completed', stats.byStatus?.completed || 0, 'border-emerald-300 bg-emerald-50/40']
                ].map(([lbl, val, cls]) => (
                  <div key={lbl} className={`bg-white rounded-2xl border p-4 shadow-sm ${cls}`}>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{lbl}</div>
                    <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33] mt-1">{val}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, area, service, type, or ref..." className="input-3d w-full sm:max-w-sm h-10 px-3.5 rounded-xl text-sm" />
                  <span className="text-xs font-semibold text-slate-500">{filtered.length} shown</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#0C1B33] text-white text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Ref / Type</th>
                        <th className="px-4 py-3">Client</th>
                        <th className="px-4 py-3">Service / Area</th>
                        <th className="px-4 py-3">Live Location</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filtered.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <div className="font-mono text-xs font-bold text-[#0C1B33]">{b.ref_code}</div>
                            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              b.booking_type === 'amc' ? 'bg-purple-100 text-purple-800' : b.booking_type === 'site_visit' ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-600'
                            }`}>{b.booking_type === 'amc' ? 'AMC Plan' : b.booking_type === 'site_visit' ? 'Site Visit' : 'Service'}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-semibold text-[#0C1B33]">{b.name}</div>
                            <div className="text-xs text-slate-500">{b.phone}</div>
                            {b.alt_phone && <div className="text-[11px] text-emerald-700 font-medium">WA: {b.alt_phone}</div>}
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium text-slate-800">{b.service}</div>
                            <div className="text-xs text-slate-500">{b.area}</div>
                          </td>
                          <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                            {b.location_url ? (
                              <a href={b.location_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold border border-sky-200">
                                <MapPin className="w-3.5 h-3.5" /> Open Map
                              </a>
                            ) : <span className="text-slate-400">Manual area</span>}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">{b.preferred_date}</td>
                          <td className="px-4 py-3.5">
                            <select value={b.status} onChange={(e) => updateStatus(b, e.target.value)} className={`h-8 px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${STATUS_BADGE[b.status] || 'border-slate-300'}`}>
                              {['new', 'confirmed', 'assigned', 'completed', 'cancelled'].map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-2">
                              <button type="button" onClick={() => openWaModal(b)} className="h-8 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-xs font-bold inline-flex items-center gap-1 transition-all micro-press cursor-pointer">
                                <MessageCircle className="w-3.5 h-3.5" /><span className="hidden lg:inline">Dispatch</span>
                              </button>
                              <button type="button" onClick={() => deleteBooking(b.id)} className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200 flex items-center justify-center transition-all micro-press cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!filtered.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-500 text-sm">No bookings found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-5">
              <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 text-xs text-sky-900">
                <strong>Media Note:</strong> Category, Service, and Technician image URL fields are <strong>Cloudinary / R2 ready</strong> — paste any direct image URL now, or connect Cloudinary upload presets later. <strong>Hidden Keywords</strong> power the fuzzy search bar on the homepage (never shown publicly).
              </div>

              <form onSubmit={addCategory} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Add New Category</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input required value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} placeholder="Category name *" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newCat.short_desc} onChange={(e) => setNewCat({ ...newCat, short_desc: e.target.value })} placeholder="Short description" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newCat.keywords} onChange={(e) => setNewCat({ ...newCat, keywords: e.target.value })} placeholder="Hidden keywords (comma-separated)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newCat.image_url} onChange={(e) => setNewCat({ ...newCat, image_url: e.target.value })} placeholder="Image URL (Cloudinary / R2 ready)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                </div>
                <button type="submit" className="btn-primary-3d h-10 px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" /> Add Category</button>
              </form>

              <div className="space-y-3">
                {categories.map((c) => (
                  <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input value={c.name || ''} onChange={(e) => setCategories(categories.map((x) => x.id === c.id ? { ...x, name: e.target.value } : x))} placeholder="Name" className="input-3d h-10 px-3 rounded-xl text-sm font-semibold" />
                      <input value={c.short_desc || ''} onChange={(e) => setCategories(categories.map((x) => x.id === c.id ? { ...x, short_desc: e.target.value } : x))} placeholder="Description" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <input value={c.keywords || ''} onChange={(e) => setCategories(categories.map((x) => x.id === c.id ? { ...x, keywords: e.target.value } : x))} placeholder="Hidden search keywords" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <input value={c.image_url || ''} onChange={(e) => setCategories(categories.map((x) => x.id === c.id ? { ...x, image_url: e.target.value } : x))} placeholder="Image URL (Cloudinary/R2)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-400">slug: {c.slug}</span>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => saveCategory(c)} className="btn-primary-3d px-4 h-9 rounded-lg text-xs font-bold cursor-pointer">Save</button>
                        <button type="button" onClick={() => deleteCategory(c.id)} className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center micro-press cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SERVICES */}
          {tab === 'services' && (
            <div className="space-y-5">
              <form onSubmit={addService} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Add New Service (Auto-creates /service/&lt;slug&gt;)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <input required value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} placeholder="Service name *" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <select value={newService.category_slug} onChange={(e) => setNewService({ ...newService, category_slug: e.target.value })} className="input-3d h-10 px-3 rounded-xl text-sm font-semibold">
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                  <input value={newService.price_note} onChange={(e) => setNewService({ ...newService, price_note: e.target.value })} placeholder="Starting price note" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newService.short_desc} onChange={(e) => setNewService({ ...newService, short_desc: e.target.value })} placeholder="Short description" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newService.keywords} onChange={(e) => setNewService({ ...newService, keywords: e.target.value })} placeholder="Hidden keywords (comma-separated)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newService.image_url} onChange={(e) => setNewService({ ...newService, image_url: e.target.value })} placeholder="Image URL (Cloudinary / R2 ready)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                </div>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input type="checkbox" checked={newService.featured} onChange={(e) => setNewService({ ...newService, featured: e.target.checked })} className="accent-sky-600" />
                    Show in Featured Marquee
                  </label>
                  <button type="submit" className="btn-primary-3d h-10 px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" /> Add Service</button>
                </div>
              </form>

              <div className="space-y-3">
                {services.map((s) => (
                  <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      <input value={s.name || ''} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x))} placeholder="Service name" className="input-3d h-10 px-3 rounded-xl text-sm font-semibold" />
                      <select value={s.category_slug || 'cooling-mep'} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, category_slug: e.target.value } : x))} className="input-3d h-10 px-3 rounded-xl text-sm font-semibold">
                        {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                      </select>
                      <input value={s.price_note || ''} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, price_note: e.target.value } : x))} placeholder="Price note" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <input value={s.short_desc || ''} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, short_desc: e.target.value } : x))} placeholder="Short description" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <input value={s.keywords || ''} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, keywords: e.target.value } : x))} placeholder="Hidden search keywords (not shown on site)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <div className="flex items-center gap-2">
                        {s.image_url ? <img src={s.image_url} alt="" className="w-10 h-10 rounded-lg object-cover border shrink-0" /> : <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0"><ImageIcon className="w-4 h-4" /></div>}
                        <input value={s.image_url || ''} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, image_url: e.target.value } : x))} placeholder="Image URL (Cloudinary / R2)" className="input-3d flex-1 h-10 px-3 rounded-xl text-xs" />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                        <span className="font-mono text-slate-400">/service/{s.slug}</span>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input type="checkbox" checked={Boolean(s.featured)} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, featured: e.target.checked ? 1 : 0 } : x))} className="accent-sky-600" />
                          <Star className="w-3.5 h-3.5 text-amber-500" /> Featured
                        </label>
                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                          <input type="checkbox" checked={s.is_active !== 0} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, is_active: e.target.checked ? 1 : 0 } : x))} className="accent-emerald-600" />
                          Active
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => saveService(s)} className="btn-primary-3d px-4 h-9 rounded-lg text-xs font-bold cursor-pointer">Save</button>
                        <button type="button" onClick={() => deleteService(s.id)} className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center micro-press cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: TECHNICIANS */}
          {tab === 'technicians' && (
            <div className="space-y-5">
              <form onSubmit={addTechnician} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Add Technician (Category-Wise + Area Routing + Cloudinary Photo Ready)</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input required value={newTech.name} onChange={(e) => setNewTech({ ...newTech, name: e.target.value })} placeholder="Full name *" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input required value={newTech.specialty} onChange={(e) => setNewTech({ ...newTech, specialty: e.target.value })} placeholder="Specialty title *" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <select value={newTech.category_slug} onChange={(e) => setNewTech({ ...newTech, category_slug: e.target.value })} className="input-3d h-10 px-3 rounded-xl text-sm font-semibold">
                    <option value="all">★ All-Rounder (All Categories)</option>
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                  </select>
                  <input value={newTech.assigned_areas} onChange={(e) => setNewTech({ ...newTech, assigned_areas: e.target.value })} placeholder="Areas (e.g. Marina, JLT or All Dubai)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newTech.phone} onChange={(e) => setNewTech({ ...newTech, phone: e.target.value })} placeholder="Phone (+971 50 ...)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <input value={newTech.experience} onChange={(e) => setNewTech({ ...newTech, experience: e.target.value })} placeholder="Experience (e.g. 8 yrs)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                  <select value={newTech.availability_status} onChange={(e) => setNewTech({ ...newTech, availability_status: e.target.value })} className="input-3d h-10 px-3 rounded-xl text-sm font-semibold">
                    <option value="available">Available</option>
                    <option value="busy">Busy</option>
                    <option value="off_duty">Off Duty</option>
                  </select>
                  <input value={newTech.image_url} onChange={(e) => setNewTech({ ...newTech, image_url: e.target.value })} placeholder="Photo URL (Cloudinary / R2 ready)" className="input-3d h-10 px-3 rounded-xl text-sm" />
                </div>
                <button type="submit" className="btn-primary-3d h-10 px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" /> Add Technician</button>
              </form>

              <div className="space-y-3">
                {technicians.map((t) => (
                  <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input value={t.name || ''} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, name: e.target.value } : x))} placeholder="Name" className="input-3d h-10 px-3 rounded-xl text-sm font-semibold" />
                      <input value={t.specialty || ''} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, specialty: e.target.value } : x))} placeholder="Specialty" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <select value={t.category_slug || 'all'} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, category_slug: e.target.value } : x))} className="input-3d h-10 px-3 rounded-xl text-sm font-semibold">
                        <option value="all">★ All-Rounder (All Categories)</option>
                        {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                      </select>
                      <input value={t.assigned_areas || ''} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, assigned_areas: e.target.value } : x))} placeholder="Assigned areas" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <input value={t.phone || ''} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, phone: e.target.value } : x))} placeholder="Phone" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <input value={t.experience || ''} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, experience: e.target.value } : x))} placeholder="Experience" className="input-3d h-10 px-3 rounded-xl text-sm" />
                      <select value={t.availability_status || 'available'} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, availability_status: e.target.value } : x))} className="input-3d h-10 px-3 rounded-xl text-sm font-semibold">
                        <option value="available">Available</option>
                        <option value="busy">Busy</option>
                        <option value="off_duty">Off Duty</option>
                      </select>
                      <div className="flex items-center gap-2">
                        {t.image_url ? <img src={t.image_url} alt="" className="w-10 h-10 rounded-lg object-cover border shrink-0" /> : <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0"><ImageIcon className="w-4 h-4" /></div>}
                        <input value={t.image_url || ''} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, image_url: e.target.value } : x))} placeholder="Photo URL (Cloudinary/R2)" className="input-3d flex-1 h-10 px-3 rounded-xl text-xs" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                        <input type="checkbox" checked={t.is_active !== 0} onChange={(e) => setTechnicians(technicians.map((x) => x.id === t.id ? { ...x, is_active: e.target.checked ? 1 : 0 } : x))} className="accent-sky-600" />
                        Active on Public Site
                      </label>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => saveTechnician(t)} className="btn-primary-3d px-4 h-9 rounded-lg text-xs font-bold cursor-pointer">Save</button>
                        <button type="button" onClick={() => deleteTechnician(t.id)} className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center micro-press cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: AREAS */}
          {tab === 'areas' && (
            <div className="space-y-4">
              <form onSubmit={addArea} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
                <input required value={newArea.name} onChange={(e) => setNewArea({ ...newArea, name: e.target.value })} placeholder="New Dubai area name" className="input-3d h-10 px-3 rounded-xl text-sm flex-1" />
                <input value={newArea.note} onChange={(e) => setNewArea({ ...newArea, note: e.target.value })} placeholder="Short description" className="input-3d h-10 px-3 rounded-xl text-sm flex-[2]" />
                <button type="submit" className="btn-primary-3d px-5 h-10 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" />Add Area</button>
              </form>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {areas.map((a) => (
                  <div key={a.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-2">
                    <div><div className="font-bold text-sm text-[#0C1B33]">{a.name}</div><div className="text-xs font-mono text-slate-400">/area/{a.slug}</div></div>
                    <button type="button" onClick={async () => { await apiFetch(`/api/admin/areas?id=${a.id}`, { method: 'DELETE' }); toast('Area deleted'); loadAll(); onRefreshPublic(); }} className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center micro-press cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: FAQS */}
          {tab === 'faqs' && (
            <div className="space-y-4">
              <form onSubmit={addFaq} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <input required value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} placeholder="Question" className="input-3d w-full h-10 px-3.5 rounded-xl text-sm" />
                <textarea required rows={2} value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} placeholder="Answer" className="input-3d w-full p-3.5 rounded-xl text-sm" />
                <button type="submit" className="btn-primary-3d px-5 h-10 rounded-xl text-xs font-bold cursor-pointer">Add FAQ</button>
              </form>
              {faqs.map((f) => (
                <div key={f.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4">
                  <div><div className="font-bold text-sm text-[#0C1B33]">{f.question}</div><div className="text-xs text-slate-600 mt-1">{f.answer}</div></div>
                  <button type="button" onClick={async () => { await apiFetch(`/api/admin/faqs?id=${f.id}`, { method: 'DELETE' }); toast('FAQ deleted'); loadAll(); onRefreshPublic(); }} className="w-9 h-9 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center shrink-0 micro-press cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          )}

          {/* TAB: CONTACT & SOCIAL */}
          {tab === 'contact' && (
            <form onSubmit={saveSettings} className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="font-display font-bold text-base text-[#0C1B33] mb-4">Phone, WhatsApp & Site Text</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['phone_display', 'Phone Display', '+971 50 000 0000'],
                    ['phone_raw', 'Phone Raw Digits (for tel:)', '971500000000'],
                    ['whatsapp_raw', 'WhatsApp Raw Digits (971...)', '971500000000'],
                    ['topbar_text', 'Top Bar Text', '24/7 Service in Dubai'],
                    ['services_heading', 'Services Section Heading', 'Complete Technical Services'],
                    ['footer_credit', 'Footer Credit', 'Demo preview by Syed Ghazi']
                  ].map(([k, label, ph]) => (
                    <div key={k}>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{label}</label>
                      <input value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} placeholder={ph} className="input-3d w-full h-11 px-3.5 rounded-xl text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h2 className="font-display font-bold text-base text-[#0C1B33] mb-1">Social Media Links</h2>
                <p className="text-xs text-slate-500 mb-4">Only links filled in here appear as icons on the Hero section (bottom-left).</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['instagram_url', 'Instagram URL', 'https://www.instagram.com/zhexperts'],
                    ['facebook_url', 'Facebook URL', 'https://facebook.com/...'],
                    ['tiktok_url', 'TikTok URL', 'https://tiktok.com/@...'],
                    ['youtube_url', 'YouTube URL', 'https://youtube.com/@...'],
                    ['linkedin_url', 'LinkedIn URL', 'https://linkedin.com/company/...'],
                    ['twitter_url', 'X / Twitter URL', 'https://x.com/...'],
                    ['snapchat_url', 'Snapchat URL', 'https://snapchat.com/add/...']
                  ].map(([k, label, ph]) => (
                    <div key={k}>
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{label}</label>
                      <input type="url" value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} placeholder={ph} className="input-3d w-full h-11 px-3.5 rounded-xl text-sm" />
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn-primary-3d px-7 h-12 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer"><Save className="w-4 h-4" /> Save Contact & Social Live</button>
            </form>
          )}

          {/* TAB: AUDIT LOGS */}
          {tab === 'audit' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0C1B33] text-white uppercase tracking-wider"><tr><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">Detail</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {(stats.logs || []).map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50"><td className="px-4 py-3 font-semibold">{l.actor}</td><td className="px-4 py-3 font-mono text-sky-700">{l.action}</td><td className="px-4 py-3">{l.target}</td><td className="px-4 py-3 text-slate-500">{l.detail}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* SMART WHATSAPP DISPATCH COMPOSER MODAL */}
      {waModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-fadeInUp">
            <div className="px-6 py-4 bg-[#0C1B33] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                <div>
                  <h2 className="font-display font-bold text-base">WhatsApp Dispatch Composer</h2>
                  <p className="text-[11px] text-slate-300">{waModal.ref_code} · {waModal.name} · {waModal.area}</p>
                </div>
              </div>
              <button type="button" onClick={() => setWaModal(null)} className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Status Template</label>
                <div className="grid grid-cols-1 gap-2">
                  {STATUS_TEMPLATES.map((tpl) => (
                    <button key={tpl.id} type="button" onClick={() => { setWaTemplate(tpl.id); refreshWaPreview(tpl.id, waTechId, waEta); }} className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition-all micro-press cursor-pointer ${waTemplate === tpl.id ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : 'bg-white border-slate-200 text-slate-700'}`}>
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Smart-Matched Technician</label>
                  <select value={waTechId} onChange={(e) => { setWaTechId(e.target.value); refreshWaPreview(waTemplate, e.target.value, waEta); }} className="input-3d w-full h-10 px-3 rounded-xl text-xs font-semibold">
                    <option value="">None (Do not attach)</option>
                    {rankedModalTechs.map((t) => (
                      <option key={t.id} value={String(t.id)}>
                        [{t.matchTag}] {t.name} ({t.category_slug === 'all' ? 'All-Rounder' : (catMap[t.category_slug] || t.specialty)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Arrival ETA</label>
                  <select value={waEta} disabled={waTemplate === 'completed'} onChange={(e) => { setWaEta(e.target.value); refreshWaPreview(waTemplate, waTechId, e.target.value); }} className="input-3d w-full h-10 px-3 rounded-xl text-xs font-semibold disabled:opacity-50">
                    {ETA_OPTIONS.map((eta) => <option key={eta} value={eta}>{eta}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Organized Message Preview (Editable)</label>
                <textarea rows={8} value={waCustomText} onChange={(e) => setWaCustomText(e.target.value)} className="input-3d w-full p-3.5 rounded-xl text-xs font-mono leading-relaxed" />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={waAutoStatus} onChange={(e) => setWaAutoStatus(e.target.checked)} className="accent-emerald-600" />
                Also update booking status to <span className="font-mono text-sky-700">{STATUS_TEMPLATES.find((x) => x.id === waTemplate)?.nextStatus}</span>
              </label>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setWaModal(null)} className="h-10 px-4 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 micro-press cursor-pointer">Cancel</button>
              <button type="button" onClick={sendWaDispatch} className="btn-wa-3d h-10 px-5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"><Send className="w-3.5 h-3.5" /> Open in WhatsApp</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
