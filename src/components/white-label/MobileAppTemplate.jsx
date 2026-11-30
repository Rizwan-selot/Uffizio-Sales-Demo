import React from 'react';
import { Wifi, BatteryFull, Signal, LayoutDashboard, Navigation, MapPin } from 'lucide-react';
import LogoSlot from './LogoSlot.jsx';

const MOBILE_APPS = [
  {
    id: 'manager',
    title: 'Manager App',
    subtitle: 'Fleet Operations & Live Control',
    icon: LayoutDashboard,
    topGradient: 'from-[#07163d] via-[#153075] to-[#234292]',
    accent: '#234292',
    accentLight: '#4d77e4',
    pillBg: 'rgba(35, 66, 146, 0.12)',
    pillText: '#1542b7',
    waveColor1: '#07163d',
    waveColor2: '#234292',
    dotColor: '#4d77e4',
  },
  {
    id: 'driver',
    title: 'Driver App',
    subtitle: 'Routes, Navigation & Check-In',
    icon: Navigation,
    topGradient: 'from-[#0b1f4d] via-[#1542b7] to-[#1e56d9]',
    accent: '#1542b7',
    accentLight: '#27AE60',
    pillBg: 'rgba(39, 174, 96, 0.13)',
    pillText: '#1e8449',
    waveColor1: '#0b1f4d',
    waveColor2: '#1542b7',
    dotColor: '#27AE60',
  },
  {
    id: 'parent',
    title: 'Parent App',
    subtitle: 'Live Bus ETA & Student Safety',
    icon: MapPin,
    topGradient: 'from-[#102d73] via-[#1761D1] to-[#009AF0]',
    accent: '#1761D1',
    accentLight: '#DB8B00',
    pillBg: 'rgba(23, 97, 209, 0.12)',
    pillText: '#1761D1',
    waveColor1: '#102d73',
    waveColor2: '#009AF0',
    dotColor: '#DB8B00',
  },
];

function IPhoneSplashFrame({
  logo,
  title,
  subtitle,
  icon: RoleIcon,
  topGradient,
  accent,
  accentLight,
  pillBg,
  pillText,
  waveColor1,
  waveColor2,
  dotColor,
}) {
  return (
    <div className="flex flex-col items-center">
      {/* Authentic iPhone 15 Pro Ratio (9 : 19.5) */}
      <div className="w-[260px] aspect-[9/19.5] bg-[#0b101d] rounded-[44px] p-[9px] shadow-[0_24px_56px_rgba(0,0,0,0.45)] ring-1 ring-white/20 relative">
        {/* Side Hardware Buttons */}
        <div className="w-[3px] h-7 bg-[#253047] rounded-l absolute -left-[3px] top-[92px]" />
        <div className="w-[3px] h-11 bg-[#253047] rounded-l absolute -left-[3px] top-[134px]" />
        <div className="w-[3px] h-11 bg-[#253047] rounded-l absolute -left-[3px] top-[186px]" />
        <div className="w-[3px] h-14 bg-[#253047] rounded-r absolute -right-[3px] top-[148px]" />

        {/* Inner iPhone Screen */}
        <div className="w-full h-full bg-[#f8faff] rounded-[35px] overflow-hidden flex flex-col justify-between relative">
          {/* Top Creative Gradient Wave & Subtle GPS Route Pattern */}
          <div className={`absolute top-0 inset-x-0 h-[44%] bg-gradient-to-br ${topGradient} overflow-hidden`}>
            {/* Subtle Map Grid + Dotted Route Artwork */}
            <svg
              className="w-full h-full opacity-25"
              viewBox="0 0 260 240"
              fill="none"
              preserveAspectRatio="none"
            >
              <path
                d="M0 40 H260 M0 90 H260 M0 140 H260 M55 0 V240 M130 0 V240 M205 0 V240"
                stroke="white"
                strokeWidth="0.7"
                strokeOpacity="0.35"
              />
              <path
                d="M-10 170 C 50 140, 85 85, 145 105 C 195 120, 220 65, 275 55"
                stroke="white"
                strokeWidth="2.2"
                strokeDasharray="6 5"
              />
              <circle cx="52" cy="138" r="4.5" fill="white" />
              <circle cx="145" cy="105" r="6" fill={dotColor} stroke="white" strokeWidth="2" />
              <circle cx="222" cy="76" r="4" fill="white" />
              <circle cx="220" cy="36" r="52" stroke="white" strokeWidth="1" strokeOpacity="0.2" />
              <circle cx="220" cy="36" r="82" stroke="white" strokeWidth="1" strokeOpacity="0.12" />
            </svg>

            {/* Smooth Organic Curve Transition into Light Lower Canvas */}
            <svg
              className="absolute -bottom-px left-0 w-full h-[58px]"
              viewBox="0 0 260 58"
              preserveAspectRatio="none"
            >
              <path
                d="M0,26 C65,62 175,-6 260,32 L260,58 L0,58 Z"
                fill="#f8faff"
              />
            </svg>
          </div>

          {/* Bottom Decorative Wave Accent */}
          <svg
            className="absolute bottom-0 left-0 w-full h-[96px] pointer-events-none opacity-95"
            viewBox="0 0 260 96"
            preserveAspectRatio="none"
          >
            <path
              d="M0,56 C70,22 170,84 260,38 L260,96 L0,96 Z"
              fill={waveColor2}
              fillOpacity="0.1"
            />
            <path
              d="M0,74 C85,48 180,92 260,60 L260,96 L0,96 Z"
              fill={waveColor1}
              fillOpacity="0.14"
            />
          </svg>

          {/* iOS Status Bar + Dynamic Island (white on top gradient) */}
          <div className="px-5 pt-3 pb-1 flex items-center justify-between text-[10px] font-semibold text-white relative z-10 shrink-0">
            <span>9:41</span>
            <div className="w-[74px] h-[20px] bg-[#080c16] rounded-full absolute left-1/2 -translate-x-1/2 top-2.5" />
            <div className="flex items-center gap-1">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <BatteryFull className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Center Splash Hero: Elevated White Logo Card + App Name Beneath */}
          <div className="flex-1 px-5 flex flex-col items-center justify-center text-center relative z-10 mt-6">
            {/* Role Badge Above Card */}
            <div
              className="w-9 h-9 rounded-full bg-white shadow-md flex items-center justify-center mb-3 ring-4 ring-white/30"
              style={{ color: accent }}
            >
              <RoleIcon className="w-4 h-4" />
            </div>

            {/* Crisp Floating White Card for Company Logo */}
            <div className="w-full max-w-[204px] bg-white rounded-[18px] px-4 py-4 shadow-[0_14px_32px_rgba(7,22,61,0.14)] border border-[#e6ecf7] flex items-center justify-center">
              <LogoSlot
                logo={logo}
                surface="light"
                align="center"
                className="w-[172px] h-[64px]"
              />
            </div>

            {/* App Name & Tagline Beneath Logo */}
            <h3 className="text-[20px] font-bold tracking-tight text-[#07163d] mt-5 leading-snug">
              {title}
            </h3>

            <p className="text-[11px] text-[#5b6478] mt-1 leading-relaxed max-w-[190px]">
              {subtitle}
            </p>

            <span
              className="mt-3.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
              style={{ backgroundColor: pillBg, color: pillText }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: accentLight }}
              />
              SmartBus Platform
            </span>
          </div>

          {/* Bottom Splash Progress + iOS Home Indicator */}
          <div className="px-6 pb-3 pt-2 flex flex-col items-center gap-3 relative z-10 shrink-0">
            {/* Stylized Route Progress Dots */}
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
              <span className="w-1.5 h-1.5 rounded-full opacity-45" style={{ backgroundColor: accent }} />
              <span className="w-1.5 h-1.5 rounded-full opacity-25" style={{ backgroundColor: accent }} />
            </div>

            {/* iOS Home Indicator */}
            <div className="w-[96px] h-[4px] bg-[#07163d]/75 rounded-full mt-0.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MobileAppTemplate({ logo }) {
  return (
    <div className="w-full min-h-screen relative overflow-hidden flex flex-col font-sans select-none bg-gradient-to-br from-[#07163d] via-[#102b6e] to-[#1d429c]">
      {/* Creative Outer Stage Background: Subtle GPS Route Map + Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#4d77e4]/20 blur-[90px]" />
        <div className="absolute -bottom-40 -right-20 w-[520px] h-[520px] rounded-full bg-[#009AF0]/20 blur-[100px]" />
        <svg
          className="w-full h-full opacity-[0.12]"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="gps-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="1440" height="900" fill="url(#gps-grid)" />
          <path
            d="M-40 660 C 240 540, 420 260, 740 360 C 1020 450, 1180 200, 1500 180"
            stroke="#93c5fd"
            strokeWidth="3"
            strokeDasharray="10 8"
          />
          <circle cx="345" cy="405" r="7" fill="#76bf2c" />
          <circle cx="740" cy="360" r="8" fill="#4d77e4" />
          <circle cx="1135" cy="272" r="7" fill="#dbb239" />
        </svg>
      </div>

      {/* Top Glass Header Strip */}
      <div className="h-[46px] bg-[#07163d]/70 backdrop-blur-md border-b border-white/10 px-5 flex items-center justify-between text-white relative z-10 shrink-0">
        <span className="text-[14px] font-semibold tracking-tight">
          Mobile App Splash Screens
        </span>
        <span className="text-[11px] text-white/75">
          Manager App · Driver App · Parent App
        </span>
      </div>

      {/* Centered 3-iPhone Showcase */}
      <div className="flex-1 flex items-center justify-center px-6 py-8 pb-24 relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-9 items-center justify-items-center">
          {MOBILE_APPS.map((app) => (
            <IPhoneSplashFrame key={app.id} logo={logo} {...app} />
          ))}
        </div>
      </div>
    </div>
  );
}
