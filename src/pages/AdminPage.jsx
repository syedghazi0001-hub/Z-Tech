import React, { useEffect, useState } from 'react';
import { ShieldCheck, LogOut, RefreshCw, Download, Trash2, MessageCircle, Plus, Save } from 'lucide-react';
import { apiFetch, buildWaLink } from '../lib/api.js';

export default function AdminPage({ onRefreshPublic, navigate }) {
  const [auth, setAuth] = useState({ checked: false, user: null });
  const [login, setLogin] = useState({ email: 'admin@zhexperts.local', password: '' });
  const [loginErr, setLoginErr] = useState('');
  const [loginCooldown, setLoginCooldown] = useState(0);
  const [tab, setTab] = useState('bookings');

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ total: 0, byStatus: {}, logs: [] });
  const [settings, setSettings] = useState({});
  const [services, setServices] = useState([]);
  const [areas, setAreas] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');
  const [newArea, setNewArea] = useState({ name: '', note: '' });
  const [newFaq, setNewFaq] = useState({ question: '', answer: '' });
  const [liveVersion, setLiveVersion] = useState(0);
  const [lastSynced, setLastSynced] = useState('');

  const toast = (text) => {
    setMsg(text);
    setTimeout(() => setMsg(''), 3000);
  };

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
    const [bRes, sRes, stRes, svRes, aRes, fRes] = await Promise.all([
      apiFetch('/api/admin/bookings'),
      apiFetch('/api/admin/stats'),
      apiFetch('/api/admin/settings'),
      apiFetch('/api/admin/services'),
      apiFetch('/api/admin/areas'),
      apiFetch('/api/admin/faqs')
    ]);
    setBookings(bRes.bookings || []);
    setStats(sRes || { total: 0, byStatus: {}, logs: [] });
    setSettings(stRes.settings || {});
    setServices(svRes.services || []);
    setAreas(aRes.areas || []);
    setFaqs(fRes.faqs || []);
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
          setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
          if (liveVersion !== 0) loadAll().catch(() => {});
        }
      } catch {}
    };
    const timer = setInterval(poll, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [auth.user, liveVersion]);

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
    await apiFetch('/api/admin/bookings', {
      method: 'PATCH',
      body: JSON.stringify({ id: b.id, status, admin_notes: b.admin_notes || '' })
    });
    toast(`Updated ${b.ref_code} → ${status}`);
    loadAll();
  };

  const deleteBooking = async (id) => {
    await apiFetch(`/api/admin/bookings?id=${id}`, { method: 'DELETE' });
    toast('Booking deleted');
    loadAll();
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(settings) });
    toast('Site settings saved live in D1!');
    onRefreshPublic();
  };

  const saveService = async (s) => {
    await apiFetch('/api/admin/services', { method: 'PUT', body: JSON.stringify(s) });
    toast(`Saved ${s.name}`);
    onRefreshPublic();
  };

  const addArea = async (e) => {
    e.preventDefault();
    await apiFetch('/api/admin/areas', { method: 'POST', body: JSON.stringify(newArea) });
    setNewArea({ name: '', note: '' });
    toast('Area added');
    loadAll();
    onRefreshPublic();
  };

  const addFaq = async (e) => {
    e.preventDefault();
    await apiFetch('/api/admin/faqs', { method: 'POST', body: JSON.stringify(newFaq) });
    setNewFaq({ question: '', answer: '' });
    toast('FAQ added');
    loadAll();
    onRefreshPublic();
  };

  const exportCsv = () => {
    if (!bookings.length) return;
    const cols = ['ref_code', 'name', 'phone', 'service', 'area', 'preferred_date', 'status', 'issue'];
    const csv = [cols.join(',')].concat(
      bookings.map((b) => cols.map((c) => `"${String(b[c] || '').replace(/"/g, '""')}"`).join(','))
    ).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'zh-bookings.csv';
    a.click();
  };

  if (!auth.checked) return <div className="py-24 text-center text-sm text-slate-500">Checking session...</div>;

  if (!auth.user) {
    return (
      <section className="py-20 px-4 bg-[#F4F7FB] min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-lg p-7">
          <div className="w-12 h-12 rounded-xl bg-[#0C1B33] text-sky-300 flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#0C1B33]">ZH Admin Login</h1>
          <p className="mt-1.5 text-xs text-slate-500">Protected by PBKDF2-SHA256, HMAC HttpOnly cookie & 5/15m D1 rate limit.</p>
          <form onSubmit={doLogin} className="mt-5 space-y-3">
            <input required type="email" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} placeholder="Admin email" className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-sm" />
            <input required type="password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} placeholder="Password (ADMIN_PASSWORD env)" className="w-full h-12 px-3.5 rounded-xl border border-slate-300 text-sm" />
            {loginErr && <div className="text-xs font-semibold text-red-600">{loginErr}</div>}
            {loginCooldown > 0 && <div className="text-xs font-bold text-amber-700">Locked — retry in {loginCooldown}s</div>}
            <button disabled={loginCooldown > 0} type="submit" className="btn-primary-3d w-full h-12 rounded-xl font-bold text-sm disabled:opacity-60">Sign In</button>
          </form>
          <button type="button" onClick={() => navigate('/')} className="block w-full text-center mt-4 text-xs font-semibold text-slate-500 hover:text-[#0C1B33]">Back to Website</button>
        </div>
      </section>
    );
  }

  const filtered = bookings.filter((b) =>
    `${b.ref_code} ${b.name} ${b.phone} ${b.service} ${b.area} ${b.issue}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="py-10 bg-[#F4F7FB] min-h-[75vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0C1B33]">ZH Control Center</h1>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />Live Sync ON</span>
              <span>· v{liveVersion || 1}{lastSynced ? ` (${lastSynced})` : ''} · {auth.user.email}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={loadAll} className="h-10 px-3.5 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5" />Refresh</button>
            <button type="button" onClick={exportCsv} className="h-10 px-3.5 rounded-xl bg-white border border-slate-300 text-xs font-bold inline-flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />CSV</button>
            <button type="button" onClick={doLogout} className="h-10 px-3.5 rounded-xl bg-[#0C1B33] text-white text-xs font-bold inline-flex items-center gap-1.5"><LogOut className="w-3.5 h-3.5" />Logout</button>
          </div>
        </div>

        {msg && <div className="mb-4 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">{msg}</div>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            ['Total', stats.total],
            ['New', stats.byStatus?.new || 0],
            ['Confirmed', stats.byStatus?.confirmed || 0],
            ['Completed', stats.byStatus?.completed || 0]
          ].map(([lbl, val]) => (
            <div key={lbl} className="bg-white rounded-xl border border-slate-200 p-4">
              <div className="text-xs font-bold uppercase text-slate-400">{lbl}</div>
              <div className="font-display font-extrabold text-2xl text-[#0C1B33] mt-1">{val}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {['bookings', 'settings', 'services', 'areas', 'faqs', 'audit'].map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={`px-4 h-10 rounded-xl text-xs font-bold capitalize ${tab === t ? 'bg-[#0C1B33] text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'bookings' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-100">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, area, or ref..." className="w-full sm:max-w-sm h-10 px-3 rounded-lg border border-slate-300 text-sm" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#0C1B33] text-white text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Service / Area</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Issue</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b.id} className="border-t border-slate-100">
                      <td className="px-4 py-3 font-bold whitespace-nowrap">{b.ref_code}</td>
                      <td className="px-4 py-3"><div className="font-semibold">{b.name}</div><div className="text-xs text-slate-500">{b.phone}</div></td>
                      <td className="px-4 py-3"><div>{b.service}</div><div className="text-xs text-slate-500">{b.area}</div></td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap">{b.preferred_date}</td>
                      <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">{b.issue}</td>
                      <td className="px-4 py-3">
                        <select value={b.status} onChange={(e) => updateStatus(b, e.target.value)} className="h-8 px-2 rounded-lg border border-slate-300 text-xs font-semibold">
                          {['new', 'confirmed', 'assigned', 'completed', 'cancelled'].map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 flex items-center gap-2">
                        <a href={buildWaLink(b.phone, `Hello ${b.name}, regarding your ZH booking ${b.ref_code} for ${b.service}:`)} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center"><MessageCircle className="w-4 h-4" /></a>
                        <button type="button" onClick={() => deleteBooking(b.id)} className="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
                      </td>
                    </tr>
                  ))}
                  {!filtered.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No bookings yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries({
              company_name: 'Company Name',
              topbar_text: 'Top Bar Text',
              hero_headline: 'Hero Headline',
              hero_subtext: 'Hero Subtext',
              phone_display: 'Phone Display',
              phone_raw: 'Phone Digits (for tel:)',
              whatsapp_raw: 'WhatsApp Digits (971...)',
              instagram_url: 'Instagram URL',
              footer_credit: 'Footer Credit'
            }).map(([k, label]) => (
              <div key={k}>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">{label}</label>
                <input value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm" />
              </div>
            ))}
            <div className="sm:col-span-2 pt-2">
              <button type="submit" className="btn-primary-3d px-6 h-11 rounded-xl font-bold text-sm inline-flex items-center gap-2"><Save className="w-4 h-4" />Save Live Settings</button>
            </div>
          </form>
        )}

        {tab === 'services' && (
          <div className="space-y-3">
            {services.map((s) => (
              <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-center">
                <input value={s.name} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x))} className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-semibold" />
                <input value={s.price_note} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, price_note: e.target.value } : x))} placeholder="Starting price" className="h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                <input value={s.short_desc} onChange={(e) => setServices(services.map((x) => x.id === s.id ? { ...x, short_desc: e.target.value } : x))} className="h-10 px-3 rounded-lg border border-slate-300 text-sm" />
                <button type="button" onClick={() => saveService(s)} className="btn-primary-3d px-4 h-10 rounded-lg text-xs font-bold">Save</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'areas' && (
          <div className="space-y-4">
            <form onSubmit={addArea} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
              <input required value={newArea.name} onChange={(e) => setNewArea({ ...newArea, name: e.target.value })} placeholder="New Dubai area name" className="h-10 px-3 rounded-lg border border-slate-300 text-sm flex-1" />
              <input value={newArea.note} onChange={(e) => setNewArea({ ...newArea, note: e.target.value })} placeholder="Short description" className="h-10 px-3 rounded-lg border border-slate-300 text-sm flex-[2]" />
              <button type="submit" className="btn-primary-3d px-4 h-10 rounded-lg text-xs font-bold inline-flex items-center gap-1"><Plus className="w-4 h-4" />Add Area</button>
            </form>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {areas.map((a) => (
                <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-2">
                  <div><div className="font-bold text-sm">{a.name}</div><div className="text-xs text-slate-500">{a.slug}</div></div>
                  <button type="button" onClick={async () => { await apiFetch(`/api/admin/areas?id=${a.id}`, { method: 'DELETE' }); loadAll(); onRefreshPublic(); }} className="text-red-500 p-2"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'faqs' && (
          <div className="space-y-4">
            <form onSubmit={addFaq} className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <input required value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} placeholder="Question" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
              <textarea required rows={2} value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} placeholder="Answer" className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
              <button type="submit" className="btn-primary-3d px-5 h-10 rounded-lg text-xs font-bold">Add FAQ</button>
            </form>
            {faqs.map((f) => (
              <div key={f.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-4">
                <div><div className="font-bold text-sm">{f.question}</div><div className="text-xs text-slate-600 mt-1">{f.answer}</div></div>
                <button type="button" onClick={async () => { await apiFetch(`/api/admin/faqs?id=${f.id}`, { method: 'DELETE' }); loadAll(); onRefreshPublic(); }} className="text-red-500 p-2"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        )}

        {tab === 'audit' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0C1B33] text-white uppercase"><tr><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">Detail</th></tr></thead>
              <tbody>
                {(stats.logs || []).map((l) => (
                  <tr key={l.id} className="border-t border-slate-100">
                    <td className="px-4 py-2.5 font-semibold">{l.actor}</td>
                    <td className="px-4 py-2.5">{l.action}</td>
                    <td className="px-4 py-2.5">{l.target}</td>
                    <td className="px-4 py-2.5 text-slate-500">{l.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
