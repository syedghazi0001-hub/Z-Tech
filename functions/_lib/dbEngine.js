import { hashPassword } from './securityEngine.js';

let _tablesReady = false;

const DEFAULT_SETTINGS = {
  company_name: 'ZH Technical Expert',
  tagline: 'Dubai Property & Technical Maintenance',
  hero_headline: 'One Call, We Do It All',
  hero_subtext: 'Licensed 24/7 AC repair, plumbing, electrical, carpentry, deep cleaning, and painting across Dubai communities.',
  topbar_text: '24/7 Service in Dubai',
  phone_display: '+971 50 000 0000',
  phone_raw: '971500000000',
  whatsapp_raw: '971500000000',
  instagram_url: 'https://www.instagram.com/zhexperts',
  accent_color: '#0EA5E9',
  footer_credit: 'Demo preview by Syed Ghazi',
  data_version: '1'
};

const DEFAULT_SERVICES = [
  ['ac-repair', 'AC Repair & Maintenance', 'AC Repair in Dubai', 'wind', '/images/service-ac.jpg', 'Split, ducted, and central cooling diagnostics, coil cleaning, gas top-up, and 24/7 emergency repair.', 'In Dubai heat, weak airflow, warm vents, water dripping, or sudden thermostat faults need fast diagnosis to protect compressors and control energy bills.', JSON.stringify(['Thermostat, capacitor, and compressor diagnostics', 'Filter and coil deep cleaning with drain line flush', 'Refrigerant leak check and gas pressure refill', '24/7 emergency breakdown callout across Dubai']), JSON.stringify([['How often should AC be serviced in Dubai?', 'Every 4 to 6 months keeps cooling efficient during peak summer.'], ['Do you handle ducted villa AC?', 'Yes, we service split, ducted, chiller, and VRF units.'], ['Is inspection free?', 'Yes, site inspection and written quote are free across standard Dubai areas.']]), 'Confirm with Hassan', 1, 1],
  ['plumbing', 'Plumbing Services', 'Plumbing Services in Dubai', 'droplets', '/images/service-plumbing.jpg', 'Leak detection, burst pipe fixes, drain unblocking, water heater repair, and sanitary fitting.', 'Hidden wall leaks, blocked kitchen drains, low water pressure, or failing heaters can damage flooring quickly if ignored.', JSON.stringify(['Pipe leak detection, repair, and pressure testing', 'High-pressure drain and sink unblocking', 'Water heater thermostat repair and replacement', 'Mixer tap, shower, toilet, and concealed flush tank fitting']), JSON.stringify([['Do you handle emergency burst pipes?', 'Yes, emergency plumbing dispatch runs 24/7 across Dubai.'], ['Can you fix concealed flush tanks?', 'Yes, we service standard European and local brands.'], ['Do vans carry spare fittings?', 'Yes, common valves, traps, and seals are stocked on board.']]), 'Confirm with Hassan', 1, 2],
  ['electrical', 'Electrical Services', 'Electrical Services in Dubai', 'zap', '/images/service-electrical.jpg', 'Power trip fault finding, DB board upgrades, lighting, chandeliers, sockets, and wiring.', 'Frequent breaker trips, flickering lights, warm wall sockets, or partial power loss are safety hazards requiring proper insulated testing.', JSON.stringify(['DB panel inspection, breaker replacement, and load balancing', 'Short circuit and earth leakage fault finding', 'LED spotlight, chandelier, and outdoor lighting setup', 'Socket, dimmer switch, and isolator installation']), JSON.stringify([['How fast do you respond to power trips?', 'Priority 24/7 dispatch aims for 45 to 90 minutes depending on area.'], ['Can you install smart switches?', 'Yes, we wire and test both neutral and non-neutral smart switches.'], ['Are safety checks included?', 'Yes, every repair is tested with insulated digital multimeters.']]), 'Confirm with Hassan', 1, 3],
  ['carpentry', 'Carpentry Services', 'Carpentry Services in Dubai', 'hammer', '/images/renovation-after.jpg', 'Door alignment, cabinet hinges, wardrobe repairs, custom shelving, locks, and wood flooring.', 'Swollen wooden doors, sagging cabinets, loose hinges, or jammed locks affect daily comfort and home security.', JSON.stringify(['Door planing, hinge replacement, and lock fitting', 'Kitchen cabinet alignment and soft-close upgrades', 'Wardrobe sliding track repair and shelving', 'Skirting, wooden flooring fixes, and furniture assembly']), JSON.stringify([['Can you repair jammed main doors?', 'Yes, we realign frames and fit mortise or smart locks cleanly.'], ['Do you build custom TV walls?', 'Yes, including fluted wood panels and hidden cable cabinets.'], ['Do you bring standard hardware?', 'Yes, hinges and screws are carried; specialty finishes are sourced after approval.']]), 'Confirm with Hassan', 1, 4],
  ['deep-cleaning', 'Deep Cleaning', 'Deep Cleaning in Dubai', 'sparkles', '/images/hero-technician.jpg', 'Move-in/move-out cleaning, kitchen degreasing, bathroom sanitizing, sofa and villa deep clean.', 'Post-renovation dust, kitchen grease, limescale buildup, and sand inside tracks need commercial steam and safe detailing.', JSON.stringify(['Full floor scrubbing, grout brightening, and skirting detailing', 'Kitchen cabinets, hood degreasing, and appliance exteriors', 'Bathroom descaling, glass polish, and steam sanitization', 'Window tracks, balcony wash, and AC grille dusting']), JSON.stringify([['Good for move-in handovers?', 'Yes, prepares empty apartments and villas for immediate furnishing.'], ['Do you bring equipment?', 'Yes, vacuums, steamers, and surface-safe cleaners are included.'], ['How long for a 2BR apartment?', 'Typically 4 to 6 hours depending on condition.']]), 'Confirm with Hassan', 1, 5],
  ['painting', 'Painting Services', 'Painting Services in Dubai', 'paint-roller', '/images/service-painting.jpg', 'Villa and apartment interior/exterior painting, move-out touch-ups, crack filling, and feature walls.', 'Scuffed walls, nail holes, yellowing ceilings, or peeling balcony paint look tired — proper sanding and masking restore a crisp finish.', JSON.stringify(['Floor, furniture, and switch plate masking protection', 'Wall crack filling, putty leveling, and smooth sanding', 'Two-coat matte, silk, or washable emulsion finish', 'Sharp cut-lines, touch-ups, and clean handover inspection']), JSON.stringify([['Can you paint occupied homes?', 'Yes, all furniture and marble floors are protected with drop sheets.'], ['Do you handle move-out repainting?', 'Yes, fast turnaround white repainting for landlord handover.'], ['Custom paint colors?', 'Yes, we match Jotun and major UAE shade cards.']]), 'Confirm with Hassan', 1, 6],
  ['handyman', 'Handyman Services', 'Handyman Services in Dubai', 'wrench', '', 'TV mounting, curtains, mirrors, shelves, picture hanging, and quick everyday fixes.', '', '[]', '[]', 'Confirm with Hassan', 0, 7],
  ['water-tank', 'Water Tank Cleaning', 'Water Tank Cleaning in Dubai', 'waves', '', 'Villa overhead and underground tank draining, scrubbing, and sanitization.', '', '[]', '[]', 'Confirm with Hassan', 0, 8],
  ['villa-renovation', 'Villa Renovation', 'Villa Renovation in Dubai', 'home', '', 'Complete bathroom, kitchen, and interior remodeling managed end-to-end.', '', '[]', '[]', 'Confirm with Hassan', 0, 9],
  ['gypsum', 'Gypsum & False Ceiling', 'Gypsum & False Ceiling in Dubai', 'layout-grid', '', 'Drywall partitions, LED cove ceilings, repairs, and sleek access panels.', '', '[]', '[]', 'Confirm with Hassan', 0, 10],
  ['tiling', 'Tiling & Masonry', 'Tiling & Masonry in Dubai', 'grid-3x3', '', 'Broken tile replacement, grouting, silicone sealing, and waterproofing.', '', '[]', '[]', 'Confirm with Hassan', 0, 11],
  ['glass-aluminum', 'Glass & Aluminum', 'Glass & Aluminum in Dubai', 'maximize-2', '', 'Sliding door rollers, window gaskets, shower glass, and handle fixes.', '', '[]', '[]', 'Confirm with Hassan', 0, 12],
  ['marble-polishing', 'Marble Polishing', 'Marble Polishing in Dubai', 'gem', '', 'Scratch removal, crystallization, and mirror-shine floor restoration.', '', '[]', '[]', 'Confirm with Hassan', 0, 13],
  ['appliance-repair', 'Appliance Repair', 'Appliance Repair in Dubai', 'washing-machine', '', 'Washer, dryer, dishwasher, cooker, and refrigerator troubleshooting.', '', '[]', '[]', 'Confirm with Hassan', 0, 14],
  ['pest-control', 'Pest Control', 'Pest Control in Dubai', 'bug', '', 'Targeted safe treatments for ants, cockroaches, and villa protection.', '', '[]', '[]', 'Confirm with Hassan', 0, 15],
  ['smart-home', 'Smart Home Setup', 'Smart Home Setup in Dubai', 'cpu', '', 'Smart thermostats, Wi-Fi door locks, video doorbells, and lighting scenes.', '', '[]', '[]', 'Confirm with Hassan', 0, 16]
];

const DEFAULT_AREAS = [
  ['dubai-marina', 'Dubai Marina', 'ac-repair', 'AC Repair in Dubai Marina', 'Fast dispatch to Marina towers and waterfront residences with chiller and ducted AC expertise.', 1],
  ['downtown-dubai', 'Downtown Dubai', 'plumbing', 'Plumbing Services in Downtown Dubai', 'Rapid apartment leak detection, drain clearing, and bathroom fixture specialists near Boulevard & Burj area.', 2],
  ['jvc', 'JVC', 'electrical', 'Electrical Services in JVC', 'Reliable electricians for Jumeirah Village Circle townhouses, villas, and residential buildings.', 3],
  ['business-bay', 'Business Bay', 'painting', 'Painting Services in Business Bay', 'Clean move-in/move-out apartment repainting and office refresh crews with flexible off-hour slots.', 4],
  ['jlt', 'JLT', 'ac-repair', 'AC Repair in JLT', '24/7 maintenance support across all Jumeirah Lakes Towers clusters.', 5],
  ['jbr', 'JBR', 'deep-cleaning', 'Deep Cleaning in JBR', 'Coastal apartment deep cleaning, salt-dust window detailing, and AC servicing.', 6],
  ['palm-jumeirah', 'Palm Jumeirah', 'plumbing', 'Villa Maintenance in Palm Jumeirah', 'Dedicated villa teams for HVAC, plumbing, exterior painting, and marble care.', 7],
  ['arabian-ranches', 'Arabian Ranches', 'carpentry', 'Carpentry & Villa Care in Arabian Ranches', 'Family villa doors, decks, water tanks, and seasonal AC tune-ups.', 8],
  ['dubai-hills', 'Dubai Hills Estate', 'electrical', 'Home Maintenance in Dubai Hills Estate', 'Smart thermostat setups, lighting, painting, and rapid handyman support.', 9],
  ['al-barsha', 'Al Barsha', 'ac-repair', 'AC & Electrical in Al Barsha', 'Same-day technician arrival across Al Barsha 1, 2, 3, and Barsha South.', 10],
  ['mirdif', 'Mirdif', 'painting', 'Villa Painting & Repairs in Mirdif', 'Complete interior/exterior painting, plumbing, and AC service for Mirdif villas.', 11],
  ['deira', 'Deira', 'electrical', 'Technical Services in Deira', '24/7 commercial and residential electrical, plumbing, and AC troubleshooting.', 12]
];

const DEFAULT_FAQS = [
  ['Qeemat kaise tay hoti hai? (How is pricing decided?)', 'Our technician inspects the issue during a free site visit and shares a clear written quote before starting any work. No hidden fees are added later.', 1],
  ['Kya site visit muft hai? (Is the site visit free?)', 'Yes. Inspection and quotation are free across Dubai. You decide whether to proceed after seeing the exact breakdown.', 2],
  ['Technician kitni der mein aate hain? (How fast do you arrive?)', 'For 24/7 emergencies like power trips, active leaks, or AC failure, dispatch aims for 45–90 minutes depending on your community. Standard jobs are scheduled same-day.', 3],
  ['Kya kaam ki guarantee hoti hai? (Do you offer a warranty?)', 'Yes, repairs and installations include a workmanship guarantee. Exact duration is confirmed upfront based on the trade and parts used.', 4],
  ['Payment kab karni hoti hai? (When do I pay?)', 'For standard repairs and maintenance, you pay only after the work is finished and verified by you. Major renovations follow agreed milestone schedules.', 5],
  ['Kin ilaaqon mein service milti hai? (Which areas do you cover?)', 'We cover Dubai Marina, Downtown Dubai, Business Bay, JVC, JLT, JBR, Palm Jumeirah, Arabian Ranches, Dubai Hills Estate, Al Barsha, Mirdif, and Deira.', 6]
];

export async function ensureDatabase(env) {
  if (_tablesReady) return;
  const db = env.DB;
  const now = Math.floor(Date.now() / 1000);

  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS services (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, page_title TEXT NOT NULL, icon TEXT NOT NULL DEFAULT \'wrench\', image_url TEXT NOT NULL DEFAULT \'\', short_desc TEXT NOT NULL, problem_desc TEXT NOT NULL DEFAULT \'\', included_json TEXT NOT NULL DEFAULT \'[]\', faqs_json TEXT NOT NULL DEFAULT \'[]\', price_note TEXT NOT NULL DEFAULT \'Confirm with Hassan\', featured INTEGER NOT NULL DEFAULT 0, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS areas (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, showcase_service TEXT NOT NULL DEFAULT \'ac-repair\', showcase_title TEXT NOT NULL, note TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY AUTOINCREMENT, question TEXT NOT NULL, answer TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 100, is_active INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY AUTOINCREMENT, ref_code TEXT UNIQUE NOT NULL, idempotency_key TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, service TEXT NOT NULL, area TEXT NOT NULL, preferred_date TEXT NOT NULL, issue TEXT NOT NULL, status TEXT NOT NULL DEFAULT \'new\', admin_notes TEXT NOT NULL DEFAULT \'\', ip_address TEXT NOT NULL DEFAULT \'\', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS admin_users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT \'admin\', created_at INTEGER NOT NULL, last_login_at INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS rate_limits (k TEXT PRIMARY KEY, cnt INTEGER NOT NULL, win_start INTEGER NOT NULL, meta TEXT NOT NULL DEFAULT \'\')'),
    db.prepare('CREATE TABLE IF NOT EXISTS audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL, detail TEXT NOT NULL DEFAULT \'\', created_at INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings (status)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings (preferred_date)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings (created_at DESC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_bookings_fp ON bookings (fingerprint, created_at)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_services_sort ON services (featured DESC, sort_order ASC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_areas_sort ON areas (sort_order ASC)'),
    db.prepare('CREATE TABLE IF NOT EXISTS technicians (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, specialty TEXT NOT NULL, phone TEXT NOT NULL DEFAULT \'\', experience TEXT NOT NULL DEFAULT \'\', is_active INTEGER NOT NULL DEFAULT 1, sort_order INTEGER NOT NULL DEFAULT 100, updated_at INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_tech_sort ON technicians (sort_order ASC)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_faqs_sort ON faqs (sort_order ASC)')
  ]);

  const settingCount = await db.prepare('SELECT COUNT(*) as c FROM site_settings').first();
  if (!settingCount || Number(settingCount.c) === 0) {
    const stmts = Object.entries(DEFAULT_SETTINGS).map(([k, v]) =>
      db.prepare('INSERT OR IGNORE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)').bind(k, v, now)
    );
    await db.batch(stmts);
  }

  const svcCount = await db.prepare('SELECT COUNT(*) as c FROM services').first();
  if (!svcCount || Number(svcCount.c) === 0) {
    const stmts = DEFAULT_SERVICES.map((s) =>
      db.prepare('INSERT OR IGNORE INTO services (slug, name, page_title, icon, image_url, short_desc, problem_desc, included_json, faqs_json, price_note, featured, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)').bind(...s, now)
    );
    await db.batch(stmts);
  }

  const areaCount = await db.prepare('SELECT COUNT(*) as c FROM areas').first();
  if (!areaCount || Number(areaCount.c) === 0) {
    const stmts = DEFAULT_AREAS.map((a) =>
      db.prepare('INSERT OR IGNORE INTO areas (slug, name, showcase_service, showcase_title, note, sort_order, is_active, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)').bind(...a, now)
    );
    await db.batch(stmts);
  }

  const faqCount = await db.prepare('SELECT COUNT(*) as c FROM faqs').first();
  if (!faqCount || Number(faqCount.c) === 0) {
    const stmts = DEFAULT_FAQS.map((f) =>
      db.prepare('INSERT OR IGNORE INTO faqs (question, answer, sort_order, is_active, updated_at) VALUES (?, ?, ?, 1, ?)').bind(...f, now)
    );
    await db.batch(stmts);
  }

  const adminEmail = (env?.ADMIN_EMAIL || 'admin@zhexperts.local').toLowerCase();
  const adminPassword = env?.ADMIN_PASSWORD || '';
  if (adminPassword) {
    const existing = await db.prepare('SELECT id FROM admin_users WHERE email = ?').bind(adminEmail).first();
    if (!existing) {
      const pwHash = await hashPassword(adminPassword);
      await db.prepare('INSERT INTO admin_users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(adminEmail, 'ZH Admin', pwHash, 'admin', now)
        .run();
    }
  }

  const techCount = await db.prepare('SELECT COUNT(*) as c FROM technicians').first();
  if (!techCount || Number(techCount.c) === 0) {
    const starterTechs = [
      ['Technician 1 (Update in Admin)', 'AC & HVAC Specialist', '', 'Confirm exp.', 1],
      ['Technician 2 (Update in Admin)', 'Plumbing & Leak Expert', '', 'Confirm exp.', 2],
      ['Technician 3 (Update in Admin)', 'Electrical & DB Specialist', '', 'Confirm exp.', 3],
      ['Technician 4 (Update in Admin)', 'Carpentry & Finishing', '', 'Confirm exp.', 4],
      ['Technician 5 (Update in Admin)', 'Painting & Deep Cleaning', '', 'Confirm exp.', 5]
    ];
    await db.batch(starterTechs.map((t) =>
      db.prepare('INSERT INTO technicians (name, specialty, phone, experience, is_active, sort_order, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?)').bind(...t, now)
    ));
  }

  _tablesReady = true;
}

export async function bumpDataVersion(env) {
  const now = Math.floor(Date.now() / 1000);
  const row = await env.DB.prepare('SELECT value FROM site_settings WHERE key = ?').bind('data_version').first();
  const next = (Number(row?.value) || 0) + 1;
  await env.DB
    .prepare('INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, ?)')
    .bind('data_version', String(next), now)
    .run();
  return next;
}

export async function writeAuditLog(env, actor, action, target, detail = '') {
  const now = Math.floor(Date.now() / 1000);
  await env.DB
    .prepare('INSERT INTO audit_logs (actor, action, target, detail, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(String(actor).slice(0, 80), String(action).slice(0, 60), String(target).slice(0, 80), String(detail).slice(0, 240), now)
    .run();
}
