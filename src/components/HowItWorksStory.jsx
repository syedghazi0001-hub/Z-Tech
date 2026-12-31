import React, { useEffect, useState } from 'react';

function SceneWhatsApp() {
  return (
    <svg
      viewBox="0 0 640 330"
      className="w-full max-w-[760px] h-auto overflow-visible"
      fill="none"
      aria-label="Customer sending WhatsApp message while technician walks in"
    >
      {/* Room backdrop & floor */}
      <rect x="20" y="20" width="600" height="270" rx="28" fill="#F0FDF4" fillOpacity="0.65" />
      <rect x="20" y="248" width="600" height="42" rx="18" fill="#E2E8F0" fillOpacity="0.65" />
      <line x1="20" y1="248" x2="620" y2="248" stroke="#CBD5E1" strokeWidth="2.5" />

      {/* Wall window & plant for living-room depth */}
      <rect x="52" y="54" width="96" height="92" rx="14" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="4" />
      <line x1="100" y1="54" x2="100" y2="146" stroke="#FFFFFF" strokeWidth="3" />
      <line x1="52" y1="100" x2="148" y2="100" stroke="#FFFFFF" strokeWidth="3" />
      <rect x="540" y="208" width="38" height="40" rx="8" fill="#D97706" fillOpacity="0.85" />
      <path d="M559 208C542 184 532 174 540 162C552 162 558 180 559 208Z" fill="#16A34A" />
      <path d="M559 208C576 184 588 176 578 160C566 162 560 182 559 208Z" fill="#22C55E" />

      {/* Customer standing on LEFT holding smartphone */}
      <g className="animate-floatGentle">
        <ellipse cx="145" cy="262" rx="44" ry="8" fill="#94A3B8" fillOpacity="0.35" />
        {/* Legs */}
        <path d="M130 202L126 254" stroke="#1E293B" strokeWidth="20" strokeLinecap="round" />
        <path d="M160 202L166 254" stroke="#1E293B" strokeWidth="20" strokeLinecap="round" />
        <ellipse cx="121" cy="259" rx="15" ry="7.5" fill="#0F172A" />
        <ellipse cx="172" cy="259" rx="15" ry="7.5" fill="#0F172A" />
        {/* Hoodie torso */}
        <path d="M112 132C112 114 126 106 146 106C166 106 180 114 180 132L182 198C182 208 172 214 160 214H132C120 214 110 208 110 198L112 132Z" fill="#0EA5E9" />
        {/* Left arm */}
        <path d="M118 134C102 152 100 172 108 188" stroke="#0284C7" strokeWidth="15" strokeLinecap="round" />
        <circle cx="109" cy="191" r="8" fill="#F1C27D" />
        {/* Right arm holding phone up */}
        <g className="animate-armWave">
          <path d="M174 134C196 142 214 148 228 138" stroke="#0284C7" strokeWidth="15" strokeLinecap="round" />
          <circle cx="230" cy="136" r="8.5" fill="#F1C27D" />
          <rect x="224" y="114" width="22" height="36" rx="5" fill="#0C1B33" />
          <rect x="227" y="118" width="16" height="28" rx="3" fill="#22C55E" />
        </g>
        {/* Head */}
        <rect x="137" y="90" width="18" height="18" rx="9" fill="#F1C27D" />
        <circle cx="146" cy="68" r="26" fill="#F1C27D" />
        <path d="M120 64C120 44 132 36 148 36C164 36 174 46 172 64C166 52 154 48 140 50C130 52 124 57 120 64Z" fill="#1E293B" />
        <circle cx="140" cy="68" r="2.8" fill="#0F172A" />
        <circle cx="155" cy="68" r="2.8" fill="#0F172A" />
        <path d="M140 79C145 84 152 84 157 79" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      {/* Center animated WhatsApp message flying across */}
      <g className="animate-msgFly">
        <rect x="260" y="92" width="132" height="54" rx="18" fill="#16A34A" />
        <path d="M276 144L266 156L288 144Z" fill="#16A34A" />
        <circle cx="288" cy="119" r="13" fill="#FFFFFF" />
        <text x="288" y="123" textAnchor="middle" fill="#16A34A" fontSize="10" fontWeight="800" fontFamily="sans-serif">WA</text>
        <rect x="310" y="108" width="66" height="6" rx="3" fill="#FFFFFF" />
        <rect x="310" y="121" width="44" height="5" rx="2.5" fill="#BBF7D0" />
      </g>

      {/* Animated dashed path showing instant dispatch */}
      <path d="M250 156Q330 130 410 156" stroke="#22C55E" strokeWidth="3" strokeDasharray="8 8" className="animate-breeze" />

      {/* Technician WALKING IN from right carrying toolbox */}
      <g className="animate-techWalkIn">
        <ellipse cx="478" cy="262" rx="46" ry="8" fill="#94A3B8" fillOpacity="0.35" />
        {/* Walking legs swinging */}
        <path d="M466 202L454 254" stroke="#0F172A" strokeWidth="20" strokeLinecap="round" className="animate-legSwingL" />
        <path d="M492 202L506 254" stroke="#0F172A" strokeWidth="20" strokeLinecap="round" className="animate-legSwingR" />
        <ellipse cx="449" cy="259" rx="15" ry="7.5" fill="#334155" />
        <ellipse cx="511" cy="259" rx="15" ry="7.5" fill="#334155" />
        {/* Navy ZH uniform */}
        <path d="M446 132C446 114 460 106 480 106C500 106 514 114 514 132L516 198C516 208 506 214 494 214H466C454 214 444 208 444 198L446 132Z" fill="#0C1B33" />
        <rect x="445" y="176" width="70" height="11" rx="5.5" fill="#F59E0B" />
        {/* Toolbox carried in right hand */}
        <g>
          <path d="M510 138C524 152 528 172 524 192" stroke="#1E3A8A" strokeWidth="14" strokeLinecap="round" />
          <rect x="504" y="190" width="44" height="30" rx="7" fill="#0EA5E9" stroke="#075985" strokeWidth="2" />
          <rect x="518" y="184" width="16" height="8" rx="3" fill="#075985" />
          <circle cx="526" cy="205" r="4" fill="#FFFFFF" />
        </g>
        {/* Left waving hand */}
        <g className="animate-armWave">
          <path d="M452 134C434 128 424 116 418 106" stroke="#1E3A8A" strokeWidth="14" strokeLinecap="round" />
          <circle cx="416" cy="104" r="8" fill="#E8B884" />
        </g>
        {/* Head & Cap */}
        <rect x="471" y="90" width="18" height="18" rx="9" fill="#E8B884" />
        <circle cx="480" cy="68" r="26" fill="#E8B884" />
        <path d="M454 62C454 44 466 36 481 36C496 36 506 44 506 62Z" fill="#0284C7" />
        <path d="M446 61H508C512 61 512 67 508 67H446C442 67 442 61 446 61Z" fill="#0369A1" />
        <circle cx="471" cy="68" r="2.8" fill="#0F172A" />
        <circle cx="486" cy="68" r="2.8" fill="#0F172A" />
        <path d="M471 79C476 84 483 84 488 79" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      <circle cx="242" cy="70" r="6" fill="#22C55E" className="animate-sparkle" />
      <circle cx="394" cy="62" r="5" fill="#0EA5E9" className="animate-sparkle" style={{ animationDelay: '0.5s' }} />
    </svg>
  );
}

function SceneSiteVisit() {
  return (
    <svg
      viewBox="0 0 640 330"
      className="w-full max-w-[760px] h-auto overflow-visible"
      fill="none"
      aria-label="Technician walking up to AC unit and inspecting it while customer gets a free quote"
    >
      {/* Room wall & tiled floor */}
      <rect x="20" y="20" width="600" height="270" rx="28" fill="#F0F9FF" fillOpacity="0.82" />
      <rect x="20" y="248" width="600" height="42" rx="18" fill="#E2E8F0" fillOpacity="0.7" />
      <line x1="20" y1="248" x2="620" y2="248" stroke="#CBD5E1" strokeWidth="2.5" />

      {/* Mounted Modern Split AC Unit on the right wall */}
      <rect x="366" y="42" width="188" height="58" rx="16" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
      <rect x="384" y="78" width="152" height="8" rx="4" fill="#0EA5E9" />
      <circle cx="528" cy="60" r="5" fill="#22C55E" className="animate-pulse" />
      <rect x="388" y="57" width="38" height="6" rx="3" fill="#CBD5E1" />

      {/* Cool animated AC airflow waves */}
      <path d="M404 102C400 122 414 134 408 156" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" className="animate-breeze" />
      <path d="M454 102C450 126 464 140 458 164" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" className="animate-breeze" style={{ animationDelay: '0.35s' }} />
      <path d="M504 102C500 122 514 134 508 156" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" className="animate-breeze" style={{ animationDelay: '0.7s' }} />

      {/* Customer standing left watching */}
      <g className="animate-floatGentle">
        <ellipse cx="136" cy="262" rx="42" ry="8" fill="#94A3B8" fillOpacity="0.32" />
        <path d="M122 202L118 254" stroke="#1E293B" strokeWidth="20" strokeLinecap="round" />
        <path d="M150 202L154 254" stroke="#1E293B" strokeWidth="20" strokeLinecap="round" />
        <ellipse cx="114" cy="259" rx="14" ry="7" fill="#0F172A" />
        <ellipse cx="159" cy="259" rx="14" ry="7" fill="#0F172A" />
        <path d="M104 134C104 116 118 108 136 108C154 108 168 116 168 134L170 198C170 208 162 214 150 214H122C110 214 102 208 102 198L104 134Z" fill="#0EA5E9" />
        <path d="M162 136C180 148 194 152 208 148" stroke="#0284C7" strokeWidth="14" strokeLinecap="round" />
        <circle cx="210" cy="147" r="8" fill="#F1C27D" />
        <rect x="128" y="92" width="16" height="18" rx="8" fill="#F1C27D" />
        <circle cx="136" cy="70" r="25" fill="#F1C27D" />
        <path d="M111 66C111 46 122 38 138 38C154 38 163 48 161 66C155 54 144 50 130 52C120 54 115 59 111 66Z" fill="#1E293B" />
        <circle cx="132" cy="70" r="2.6" fill="#0F172A" />
        <circle cx="146" cy="70" r="2.6" fill="#0F172A" />
        <path d="M132 81C137 85 143 85 148 81" stroke="#9A3412" strokeWidth="2.6" strokeLinecap="round" />
      </g>

      {/* Technician stepping closer & servicing AC unit */}
      <g className="animate-techInspectWalk">
        <ellipse cx="326" cy="262" rx="46" ry="8" fill="#94A3B8" fillOpacity="0.35" />
        <path d="M312 202L302 254" stroke="#0F172A" strokeWidth="20" strokeLinecap="round" className="animate-legSwingL" />
        <path d="M340 202L350 254" stroke="#0F172A" strokeWidth="20" strokeLinecap="round" className="animate-legSwingR" />
        <ellipse cx="297" cy="259" rx="15" ry="7.5" fill="#334155" />
        <ellipse cx="355" cy="259" rx="15" ry="7.5" fill="#334155" />
        <path d="M294 132C294 114 308 106 328 106C348 106 362 114 362 132L364 198C364 208 354 214 342 214H314C302 214 292 208 292 198L294 132Z" fill="#0C1B33" />
        <rect x="293" y="176" width="70" height="11" rx="5.5" fill="#F59E0B" />
        {/* Wrench arm reaching right up to AC */}
        <g className="animate-armWave">
          <path d="M354 134C376 122 392 108 408 92" stroke="#1E3A8A" strokeWidth="15" strokeLinecap="round" />
          <circle cx="410" cy="90" r="8.5" fill="#E8B884" />
          <path d="M412 86L426 72" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
        </g>
        <path d="M300 136C282 150 278 164 288 176" stroke="#1E3A8A" strokeWidth="14" strokeLinecap="round" />
        <circle cx="290" cy="178" r="8" fill="#E8B884" />
        <rect x="319" y="90" width="18" height="18" rx="9" fill="#E8B884" />
        <circle cx="328" cy="68" r="26" fill="#E8B884" />
        <path d="M302 62C302 44 314 36 329 36C344 36 354 44 354 62Z" fill="#0284C7" />
        <path d="M298 61H362C366 61 366 67 362 67H298C294 67 294 61 298 61Z" fill="#0369A1" />
        <circle cx="322" cy="68" r="2.8" fill="#0F172A" />
        <circle cx="337" cy="68" r="2.8" fill="#0F172A" />
        <path d="M322 79C327 84 334 84 339 79" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      {/* Free Written Quote Clipboard card */}
      <g className="animate-floatGentle" style={{ animationDelay: '0.4s' }}>
        <rect x="466" y="160" width="114" height="106" rx="20" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2.5" />
        <rect x="498" y="150" width="50" height="16" rx="8" fill="#0C1B33" />
        <rect x="486" y="184" width="74" height="7" rx="3.5" fill="#E2E8F0" />
        <rect x="486" y="200" width="54" height="7" rx="3.5" fill="#E2E8F0" />
        <circle cx="523" cy="236" r="18" fill="#DCFCE7" />
        <path d="M514 236L521 243L534 228" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="animate-checkDraw" />
      </g>

      <circle cx="242" cy="76" r="6" fill="#0EA5E9" className="animate-sparkle" />
      <circle cx="574" cy="118" r="6" fill="#22C55E" className="animate-sparkle" style={{ animationDelay: '0.55s' }} />
    </svg>
  );
}

function SceneHandshake() {
  return (
    <svg
      viewBox="0 0 640 330"
      className="w-full max-w-[760px] h-auto overflow-visible"
      fill="none"
      aria-label="Customer and technician stepping forward and shaking hands beside the newly serviced AC unit"
    >
      {/* Room backdrop & polished floor */}
      <rect x="20" y="20" width="600" height="270" rx="28" fill="#EEF2FF" fillOpacity="0.72" />
      <rect x="20" y="248" width="600" height="42" rx="18" fill="#E2E8F0" fillOpacity="0.72" />
      <line x1="20" y1="248" x2="620" y2="248" stroke="#CBD5E1" strokeWidth="2.5" />

      {/* Sparkling Repaired AC unit overhead */}
      <rect x="224" y="34" width="192" height="50" rx="14" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2" />
      <rect x="242" y="64" width="156" height="7" rx="3.5" fill="#0EA5E9" />
      <circle cx="394" cy="49" r="4.5" fill="#22C55E" className="animate-pulse" />
      <path d="M262 86C260 100 268 108 264 120" stroke="#7DD3FC" strokeWidth="3.5" strokeLinecap="round" className="animate-breeze" />
      <path d="M320 86C318 100 326 108 322 120" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" className="animate-breeze" style={{ animationDelay: '0.3s' }} />
      <path d="M378 86C376 100 384 108 380 120" stroke="#7DD3FC" strokeWidth="3.5" strokeLinecap="round" className="animate-breeze" style={{ animationDelay: '0.6s' }} />

      {/* Left Customer walking in slightly toward center */}
      <g className="animate-custMeet">
        <ellipse cx="210" cy="262" rx="44" ry="8" fill="#94A3B8" fillOpacity="0.34" />
        <path d="M196 202L188 254" stroke="#1E293B" strokeWidth="20" strokeLinecap="round" className="animate-legSwingL" />
        <path d="M224 202L232 254" stroke="#1E293B" strokeWidth="20" strokeLinecap="round" className="animate-legSwingR" />
        <ellipse cx="183" cy="259" rx="15" ry="7.5" fill="#0F172A" />
        <ellipse cx="237" cy="259" rx="15" ry="7.5" fill="#0F172A" />
        <path d="M178 134C178 116 192 108 210 108C228 108 242 116 242 134L244 198C244 208 236 214 224 214H196C184 214 176 208 176 198L178 134Z" fill="#0EA5E9" />
        <path d="M184 136C168 152 166 170 174 186" stroke="#0284C7" strokeWidth="14" strokeLinecap="round" />
        <circle cx="175" cy="189" r="8" fill="#F1C27D" />
        <rect x="202" y="92" width="16" height="18" rx="8" fill="#F1C27D" />
        <circle cx="210" cy="70" r="25" fill="#F1C27D" />
        <path d="M185 66C185 46 196 38 212 38C228 38 237 48 235 66C229 54 218 50 204 52C194 54 189 59 185 66Z" fill="#1E293B" />
        <circle cx="206" cy="70" r="2.6" fill="#0F172A" />
        <circle cx="220" cy="70" r="2.6" fill="#0F172A" />
        <path d="M205 81C210 86 217 86 222 81" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      {/* Right Technician walking in slightly toward center */}
      <g className="animate-techMeet">
        <ellipse cx="430" cy="262" rx="44" ry="8" fill="#94A3B8" fillOpacity="0.34" />
        <path d="M416 202L408 254" stroke="#0F172A" strokeWidth="20" strokeLinecap="round" className="animate-legSwingR" />
        <path d="M444 202L452 254" stroke="#0F172A" strokeWidth="20" strokeLinecap="round" className="animate-legSwingL" />
        <ellipse cx="403" cy="259" rx="15" ry="7.5" fill="#334155" />
        <ellipse cx="457" cy="259" rx="15" ry="7.5" fill="#334155" />
        <path d="M398 134C398 116 412 108 430 108C448 108 462 116 462 134L464 198C464 208 456 214 444 214H416C404 214 396 208 396 198L398 134Z" fill="#0C1B33" />
        <rect x="397" y="176" width="66" height="10" rx="5" fill="#F59E0B" />
        <path d="M456 136C472 152 474 170 466 186" stroke="#1E3A8A" strokeWidth="14" strokeLinecap="round" />
        <circle cx="465" cy="189" r="8" fill="#E8B884" />
        <rect x="422" y="92" width="16" height="18" rx="8" fill="#E8B884" />
        <circle cx="430" cy="70" r="25" fill="#E8B884" />
        <path d="M405 64C405 46 416 38 431 38C446 38 455 46 455 64Z" fill="#0284C7" />
        <path d="M398 63H456C460 63 460 69 456 69H398C394 69 394 63 398 63Z" fill="#0369A1" />
        <circle cx="422" cy="70" r="2.6" fill="#0F172A" />
        <circle cx="436" cy="70" r="2.6" fill="#0F172A" />
        <path d="M422 81C427 86 434 86 439 81" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      {/* Center Animated Handshake */}
      <g className="animate-handshake">
        <path d="M236 142C264 156 286 164 306 164" stroke="#0284C7" strokeWidth="16" strokeLinecap="round" />
        <path d="M404 142C376 156 354 164 334 164" stroke="#1E3A8A" strokeWidth="16" strokeLinecap="round" />
        <rect x="296" y="152" width="48" height="26" rx="13" fill="#E8B884" stroke="#B45309" strokeWidth="1.5" />
        <path d="M306 160C314 168 326 168 334 160" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
      </g>

      {/* Celebratory Verified Check Badge */}
      <g className="animate-sparkle">
        <circle cx="320" cy="116" r="24" fill="#DCFCE7" />
        <circle cx="320" cy="116" r="18" fill="#16A34A" />
        <path d="M311 116L317 122L330 109" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="animate-checkDraw" />
      </g>

      {/* Paid After Approval pill */}
      <g className="animate-floatGentle" style={{ animationDelay: '0.3s' }}>
        <rect x="235" y="210" width="170" height="32" rx="16" fill="#0C1B33" />
        <text x="320" y="230" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700" fontFamily="sans-serif">Paid After Approval ✓</text>
      </g>

      <circle cx="152" cy="82" r="6" fill="#F59E0B" className="animate-sparkle" />
      <circle cx="490" cy="82" r="7" fill="#0EA5E9" className="animate-sparkle" style={{ animationDelay: '0.45s' }} />
      <circle cx="478" cy="138" r="5" fill="#10B981" className="animate-sparkle" style={{ animationDelay: '0.8s' }} />
    </svg>
  );
}

const STEPS = [
  {
    id: 0,
    num: '01',
    title: 'Message on WhatsApp',
    desc: 'Send your issue & Dubai area — our dispatcher confirms and sends a technician straight away.',
    accent: 'text-emerald-600',
    dotActive: 'bg-emerald-500 w-9',
    Scene: SceneWhatsApp
  },
  {
    id: 1,
    num: '02',
    title: 'Free Site Visit & Quote',
    desc: 'Our technician walks right up to your AC or fixture, inspects it properly, and shares a written quote.',
    accent: 'text-sky-600',
    dotActive: 'bg-sky-500 w-9',
    Scene: SceneSiteVisit
  },
  {
    id: 2,
    num: '03',
    title: 'Work Done, Pay After',
    desc: 'Inspect the completed work yourself — shake hands and pay only once you are 100% happy.',
    accent: 'text-indigo-600',
    dotActive: 'bg-indigo-600 w-9',
    Scene: SceneHandshake
  }
];

export default function HowItWorksStory() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 3600);
    return () => clearInterval(t);
  }, []);

  const current = STEPS[step];
  const ActiveScene = current.Scene;

  return (
    <div className="max-w-5xl mx-auto text-center">
      {/* Clean step selector */}
      <div className="inline-flex items-center justify-center gap-3 mb-6">
        {STEPS.map((st) => {
          const active = st.id === step;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStep(st.id)}
              aria-label={`Step ${st.num}: ${st.title}`}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                active ? st.dotActive : 'w-2.5 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          );
        })}
      </div>

      {/* Smoothly transitioning active step headline */}
      <div key={`text-${step}`} className="animate-fadeInUp min-h-[96px] flex flex-col items-center justify-center px-2">
        <span className={`font-mono text-xs font-extrabold tracking-widest uppercase ${current.accent}`}>
          Step {current.num}
        </span>
        <h3 className="mt-1.5 font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[#0C1B33]">
          {current.title}
        </h3>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
          {current.desc}
        </p>
      </div>

      {/* Large Open-Canvas Animated Story Stage */}
      <div
        key={`scene-${step}`}
        className="mt-6 flex items-center justify-center animate-fadeInUp min-h-[210px] sm:min-h-[320px]"
      >
        <ActiveScene />
      </div>
    </div>
  );
}
