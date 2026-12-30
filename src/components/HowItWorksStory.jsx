import React, { useEffect, useState } from 'react';

function SceneWhatsApp() {
  return (
    <svg viewBox="0 0 420 270" className="w-full max-w-[430px] h-auto overflow-visible" fill="none" aria-label="Person messaging on WhatsApp">
      {/* Soft organic ground shadow */}
      <ellipse cx="215" cy="242" rx="150" ry="14" fill="#CBD5E1" fillOpacity="0.45" />

      {/* Organic ambient sky/mint aura blob */}
      <path d="M90 135C86 78 140 34 212 36C290 38 352 80 346 146C341 205 280 232 208 232C132 232 94 190 90 135Z" fill="#DCFCE7" fillOpacity="0.65" />

      {/* Friendly standing customer character (left) */}
      <g className="animate-floatGentle">
        {/* Legs */}
        <path d="M118 190C118 208 116 226 116 232" stroke="#1E293B" strokeWidth="18" strokeLinecap="round" />
        <path d="M148 190C148 208 152 226 152 232" stroke="#1E293B" strokeWidth="18" strokeLinecap="round" />
        {/* Rounded Shoes */}
        <ellipse cx="111" cy="237" rx="14" ry="7" fill="#0F172A" />
        <ellipse cx="157" cy="237" rx="14" ry="7" fill="#0F172A" />
        {/* Torso hoodie */}
        <path d="M104 128C104 114 116 106 133 106C150 106 162 114 162 128L165 186C165 196 156 202 145 202H121C110 202 101 196 101 186L104 128Z" fill="#0EA5E9" />
        <path d="M122 106C125 118 141 118 144 106" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        {/* Arm waving/holding toward phone */}
        <g className="animate-armWave">
          <path d="M156 128C174 134 188 144 202 138" stroke="#0284C7" strokeWidth="15" strokeLinecap="round" />
          <circle cx="204" cy="137" r="8.5" fill="#F1C27D" />
        </g>
        {/* Left relaxed arm */}
        <path d="M109 128C96 144 92 162 96 174" stroke="#0284C7" strokeWidth="14" strokeLinecap="round" />
        <circle cx="97" cy="177" r="7.5" fill="#F1C27D" />
        {/* Neck & rounded head */}
        <rect x="125" y="92" width="16" height="16" rx="8" fill="#F1C27D" />
        <circle cx="133" cy="72" r="24" fill="#F1C27D" />
        {/* Rounded Hair */}
        <path d="M109 68C109 50 120 42 135 42C150 42 159 52 157 68C152 57 142 54 130 56C120 57 113 61 109 68Z" fill="#1E293B" />
        {/* Eyes & warm smile */}
        <circle cx="127" cy="72" r="2.6" fill="#0F172A" />
        <circle cx="141" cy="72" r="2.6" fill="#0F172A" />
        <path d="M128 82C132 86 138 86 142 82" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Large Friendly Floating Smartphone showing WhatsApp Chat */}
      <g className="animate-floatGentle" style={{ animationDelay: '0.4s' }}>
        <rect x="218" y="34" width="126" height="196" rx="26" fill="#0C1B33" />
        <rect x="226" y="42" width="110" height="180" rx="20" fill="#F8FAFC" />
        {/* Phone speaker notch */}
        <rect x="262" y="48" width="38" height="5" rx="2.5" fill="#CBD5E1" />
        {/* WhatsApp green header */}
        <path d="M226 62C226 51 235 42 246 42H316C327 42 336 51 336 62V82H226V62Z" fill="#16A34A" />
        <circle cx="246" cy="63" r="10" fill="#FFFFFF" />
        <text x="246" y="66.5" textAnchor="middle" fill="#16A34A" fontSize="8" fontWeight="800" fontFamily="sans-serif">ZH</text>
        <rect x="262" y="57" width="48" height="5" rx="2.5" fill="#FFFFFF" />
        <rect x="262" y="65" width="28" height="4" rx="2" fill="#BBF7D0" />

        {/* Chat bubble 1 (customer outgoing) */}
        <g className="animate-bubblePop1">
          <rect x="252" y="96" width="76" height="32" rx="12" fill="#DCFCE7" />
          <rect x="262" y="106" width="52" height="4.5" rx="2.2" fill="#15803D" />
          <rect x="262" y="114" width="34" height="4" rx="2" fill="#4ADE80" />
        </g>

        {/* Chat bubble 2 (ZH instant reply) */}
        <g className="animate-bubblePop2">
          <rect x="234" y="140" width="80" height="38" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="244" y="151" width="58" height="4.5" rx="2.2" fill="#0C1B33" />
          <rect x="244" y="160" width="42" height="4" rx="2" fill="#0EA5E9" />
        </g>

        {/* Typing indicator pill */}
        <rect x="234" y="190" width="46" height="18" rx="9" fill="#E2E8F0" />
        <circle cx="248" cy="199" r="3" fill="#64748B" className="animate-pulse" />
        <circle cx="257" cy="199" r="3" fill="#64748B" className="animate-pulse" style={{ animationDelay: '0.2s' }} />
        <circle cx="266" cy="199" r="3" fill="#64748B" className="animate-pulse" style={{ animationDelay: '0.4s' }} />
      </g>

      {/* Small cheerful floating sparkle dots */}
      <circle cx="195" cy="60" r="6" fill="#22C55E" className="animate-sparkle" />
      <circle cx="364" cy="94" r="5" fill="#38BDF8" className="animate-sparkle" style={{ animationDelay: '0.5s' }} />
    </svg>
  );
}

function SceneSiteVisit() {
  return (
    <svg viewBox="0 0 420 270" className="w-full max-w-[430px] h-auto overflow-visible" fill="none" aria-label="Technician visiting and inspecting AC unit">
      {/* Ground shadow */}
      <ellipse cx="212" cy="242" rx="156" ry="14" fill="#CBD5E1" fillOpacity="0.45" />

      {/* Organic ambient sky aura */}
      <path d="M74 142C68 82 128 32 212 34C294 36 356 80 348 150C340 212 276 234 202 234C126 234 80 198 74 142Z" fill="#E0F2FE" fillOpacity="0.72" />

      {/* Modern rounded Wall AC Unit */}
      <rect x="206" y="46" width="136" height="44" rx="14" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
      <rect x="220" y="74" width="108" height="6" rx="3" fill="#0EA5E9" />
      <circle cx="322" cy="60" r="4" fill="#22C55E" className="animate-pulse" />

      {/* Animated cool airflow waves */}
      <path d="M236 90C234 106 244 114 240 130" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" className="animate-breeze" />
      <path d="M268 90C266 108 276 116 272 134" stroke="#0EA5E9" strokeWidth="3.5" strokeLinecap="round" className="animate-breeze" style={{ animationDelay: '0.4s' }} />
      <path d="M300 90C298 106 308 114 304 130" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" className="animate-breeze" style={{ animationDelay: '0.8s' }} />

      {/* Technician Character (center-left) */}
      <g className="animate-floatGentle">
        <path d="M132 192V232" stroke="#0F172A" strokeWidth="18" strokeLinecap="round" />
        <path d="M162 192V232" stroke="#0F172A" strokeWidth="18" strokeLinecap="round" />
        <ellipse cx="127" cy="237" rx="14" ry="7" fill="#334155" />
        <ellipse cx="167" cy="237" rx="14" ry="7" fill="#334155" />

        {/* Navy Technician Uniform */}
        <path d="M116 126C116 112 128 104 147 104C166 104 178 112 178 126L180 186C180 196 172 202 161 202H133C122 202 114 196 114 186L116 126Z" fill="#0C1B33" />
        {/* Tool Belt */}
        <rect x="115" y="168" width="64" height="10" rx="5" fill="#F59E0B" />
        <rect x="140" y="166" width="14" height="14" rx="4" fill="#D97706" />

        {/* Arm holding wrench up toward AC */}
        <g className="animate-armWave">
          <path d="M172 126C190 120 202 108 214 96" stroke="#1E3A8A" strokeWidth="15" strokeLinecap="round" />
          <circle cx="216" cy="94" r="8.5" fill="#E8B884" />
        </g>

        {/* Left arm holding clipboard */}
        <path d="M120 128C104 142 102 156 116 164" stroke="#1E3A8A" strokeWidth="14" strokeLinecap="round" />
        <circle cx="118" cy="165" r="7.5" fill="#E8B884" />

        {/* Head & Rounded Cap */}
        <rect x="139" y="90" width="16" height="16" rx="8" fill="#E8B884" />
        <circle cx="147" cy="70" r="24" fill="#E8B884" />
        <path d="M123 64C123 48 134 40 148 40C162 40 171 48 171 64Z" fill="#0284C7" />
        <path d="M121 63H179C182 63 182 68 179 68H121C118 68 118 63 121 63Z" fill="#0369A1" />
        <circle cx="142" cy="72" r="2.5" fill="#0F172A" />
        <circle cx="155" cy="72" r="2.5" fill="#0F172A" />
        <path d="M142 82C146 86 151 86 155 82" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Friendly Free Quote Clipboard floating right */}
      <g className="animate-floatGentle" style={{ animationDelay: '0.5s' }}>
        <rect x="262" y="142" width="90" height="90" rx="18" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2.5" />
        <rect x="288" y="134" width="38" height="14" rx="7" fill="#0C1B33" />
        <rect x="278" y="164" width="58" height="6" rx="3" fill="#E2E8F0" />
        <rect x="278" y="178" width="44" height="6" rx="3" fill="#E2E8F0" />
        {/* Animated green checkmark draw */}
        <circle cx="307" cy="206" r="15" fill="#DCFCE7" />
        <path d="M299 206L305 212L316 199" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="animate-checkDraw" />
      </g>

      <circle cx="102" cy="96" r="5" fill="#0EA5E9" className="animate-sparkle" />
      <circle cx="360" cy="128" r="6" fill="#22C55E" className="animate-sparkle" style={{ animationDelay: '0.6s' }} />
    </svg>
  );
}

function SceneHandshake() {
  return (
    <svg viewBox="0 0 420 270" className="w-full max-w-[430px] h-auto overflow-visible" fill="none" aria-label="Customer and technician shaking hands after work is done">
      {/* Ground shadow */}
      <ellipse cx="210" cy="242" rx="158" ry="14" fill="#CBD5E1" fillOpacity="0.45" />

      {/* Organic warm celebration aura */}
      <path d="M84 140C78 78 134 32 212 34C294 36 350 82 344 148C338 208 278 234 210 234C138 234 90 198 84 140Z" fill="#EEF2FF" fillOpacity="0.78" />

      {/* Left Person: Happy Customer */}
      <g className="animate-floatGentle">
        <path d="M112 192V232" stroke="#1E293B" strokeWidth="18" strokeLinecap="round" />
        <path d="M142 192V232" stroke="#1E293B" strokeWidth="18" strokeLinecap="round" />
        <ellipse cx="107" cy="237" rx="14" ry="7" fill="#0F172A" />
        <ellipse cx="147" cy="237" rx="14" ry="7" fill="#0F172A" />

        <path d="M98 126C98 112 110 104 127 104C144 104 156 112 156 126L158 186C158 196 150 202 139 202H115C104 202 96 196 96 186L98 126Z" fill="#0EA5E9" />
        <path d="M103 128C90 144 88 160 94 174" stroke="#0284C7" strokeWidth="14" strokeLinecap="round" />
        <circle cx="95" cy="177" r="7.5" fill="#F1C27D" />

        <rect x="119" y="90" width="16" height="16" rx="8" fill="#F1C27D" />
        <circle cx="127" cy="70" r="24" fill="#F1C27D" />
        <path d="M103 66C103 48 114 40 129 40C144 40 153 50 151 66C146 56 135 52 124 54C114 55 107 60 103 66Z" fill="#1E293B" />
        <circle cx="122" cy="70" r="2.6" fill="#0F172A" />
        <circle cx="136" cy="70" r="2.6" fill="#0F172A" />
        <path d="M122 80C127 85 133 85 138 80" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      {/* Right Person: Happy ZH Technician */}
      <g className="animate-floatGentle" style={{ animationDelay: '0.25s' }}>
        <path d="M278 192V232" stroke="#0F172A" strokeWidth="18" strokeLinecap="round" />
        <path d="M308 192V232" stroke="#0F172A" strokeWidth="18" strokeLinecap="round" />
        <ellipse cx="273" cy="237" rx="14" ry="7" fill="#334155" />
        <ellipse cx="313" cy="237" rx="14" ry="7" fill="#334155" />

        <path d="M264 126C264 112 276 104 293 104C310 104 322 112 322 126L324 186C324 196 316 202 305 202H281C270 202 262 196 262 186L264 126Z" fill="#0C1B33" />
        <rect x="263" y="168" width="60" height="9" rx="4.5" fill="#F59E0B" />
        <path d="M318 128C330 144 332 160 326 174" stroke="#1E3A8A" strokeWidth="14" strokeLinecap="round" />
        <circle cx="325" cy="177" r="7.5" fill="#E8B884" />

        <rect x="285" y="90" width="16" height="16" rx="8" fill="#E8B884" />
        <circle cx="293" cy="70" r="24" fill="#E8B884" />
        <path d="M269 64C269 48 280 40 294 40C308 40 317 48 317 64Z" fill="#0284C7" />
        <path d="M263 63H319C322 63 322 68 319 68H263C260 68 260 63 263 63Z" fill="#0369A1" />
        <circle cx="285" cy="70" r="2.6" fill="#0F172A" />
        <circle cx="299" cy="70" r="2.6" fill="#0F172A" />
        <path d="M284 80C289 85 295 85 300 80" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
      </g>

      {/* Center Animated Handshake Connection */}
      <g className="animate-handshake">
        <path d="M150 130C168 144 186 150 202 150" stroke="#0284C7" strokeWidth="15" strokeLinecap="round" />
        <path d="M270 130C252 144 234 150 218 150" stroke="#1E3A8A" strokeWidth="15" strokeLinecap="round" />
        {/* Clasped Hands */}
        <rect x="192" y="139" width="36" height="22" rx="11" fill="#E8B884" stroke="#B45309" strokeWidth="1.5" />
        <path d="M198 146C204 152 216 152 222 146" stroke="#C2410C" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
      </g>

      {/* Floating Approved Check Circle above handshake */}
      <g className="animate-sparkle">
        <circle cx="210" cy="84" r="24" fill="#DCFCE7" />
        <circle cx="210" cy="84" r="18" fill="#16A34A" />
        <path d="M201 84L207 90L220 77" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="animate-checkDraw" />
      </g>

      {/* Sparkles celebrating completion */}
      <circle cx="170" cy="64" r="5" fill="#F59E0B" className="animate-sparkle" style={{ animationDelay: '0.2s' }} />
      <circle cx="250" cy="64" r="6" fill="#0EA5E9" className="animate-sparkle" style={{ animationDelay: '0.6s' }} />
      <circle cx="210" cy="184" r="4.5" fill="#10B981" className="animate-sparkle" style={{ animationDelay: '0.9s' }} />
    </svg>
  );
}

const STEPS = [
  {
    id: 0,
    num: '01',
    title: 'Message on WhatsApp',
    desc: 'Send your issue & Dubai area — get a fast reply and confirmation in minutes.',
    accent: 'text-emerald-600',
    dotActive: 'bg-emerald-500 w-9',
    Scene: SceneWhatsApp
  },
  {
    id: 1,
    num: '02',
    title: 'Free Site Visit & Quote',
    desc: 'Our technician arrives on time, inspects properly, and gives a clear written price.',
    accent: 'text-sky-600',
    dotActive: 'bg-sky-500 w-9',
    Scene: SceneSiteVisit
  },
  {
    id: 2,
    num: '03',
    title: 'Work Done, Pay After',
    desc: 'Inspect the finished work yourself — shake hands and pay only once satisfied.',
    accent: 'text-indigo-600',
    dotActive: 'bg-indigo-600 w-9',
    Scene: SceneHandshake
  }
];

export default function HowItWorksStory() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 3000);
    return () => clearInterval(t);
  }, []);

  const current = STEPS[step];
  const ActiveScene = current.Scene;

  return (
    <div className="max-w-4xl mx-auto text-center">
      {/* Clean minimal step selector (no boxy cards!) */}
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

      {/* Smoothly transitioning active step headline & description */}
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

      {/* Open-Canvas 2D Illustrated Vector Animation (ZERO boxes/slides!) */}
      <div
        key={`scene-${step}`}
        className="mt-6 flex items-center justify-center animate-fadeInUp"
      >
        <ActiveScene />
      </div>
    </div>
  );
}
