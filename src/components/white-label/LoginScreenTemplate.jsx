import React from 'react';
import { Globe } from 'lucide-react';
import LogoSlot from './LogoSlot.jsx';

export default function LoginScreenTemplate({ logo }) {
  return (
    <div className="w-full min-h-screen bg-white flex flex-col md:flex-row font-sans select-none overflow-hidden">
      {/* Left Hero Panel — School Buses Photo with SmartBus Tagline */}
      <div className="relative flex-1 bg-[#222222] min-h-[260px] md:min-h-screen overflow-hidden">
        <img
          src="/assets/smartbus-login-bg.jpg"
          alt="SmartBus — A smart choice for student safety"
          className="w-full h-full object-cover object-left-bottom block"
          draggable={false}
        />
      </div>

      {/* Right White Login Panel */}
      <div className="w-full md:w-[310px] lg:w-[340px] bg-white px-7 py-6 flex flex-col shrink-0 border-t md:border-t-0 md:border-l border-[#eceef2]">
        {/* Top Dynamic White-Label Logo Slot — vertically & horizontally centered in top region */}
        <div className="flex-1 min-h-[120px] flex items-center justify-center py-4">
          <LogoSlot
            logo={logo}
            surface="light"
            align="center"
            fallbackText="trakzee"
            className="w-[215px] h-[72px]"
          />
        </div>

        {/* Center Login Form */}
        <div className="py-2 shrink-0">
          <h3 className="text-[22px] font-semibold text-[#333333] leading-tight">
            Login to account
          </h3>
          <p className="text-[12px] text-[#666666] mt-2 mb-5 leading-[1.5]">
            Access to the most powerful tracking platform in the entire telematics industry.
          </p>

          <div className="space-y-3">
            {/* Username Input */}
            <div className="h-[38px] px-3.5 bg-[#f3f4f6] border border-[#e5e7eb] rounded-[3px] flex items-center text-[12px] text-[#7a7a7a]">
              Username
            </div>

            {/* Password Input */}
            <div className="h-[38px] px-3.5 bg-[#f3f4f6] border border-[#e5e7eb] rounded-[3px] flex items-center text-[12px] text-[#7a7a7a]">
              Password
            </div>

            {/* Remember Me + Forgot Password */}
            <div className="flex items-center justify-between pt-1 pb-1.5 text-[11px] text-[#555555]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-[2px] border border-[#b8bec8] bg-white inline-block" />
                Remember me
              </span>
              <span className="text-[#555555]">Forgot password ?</span>
            </div>

            {/* Primary Blue Login Button */}
            <div className="w-full h-[36px] bg-[#1e9cf5] text-white text-[12px] font-semibold rounded-[2px] flex items-center justify-center">
              Login
            </div>

            {/* OR Divider */}
            <div className="flex items-center gap-2.5 py-2">
              <div className="h-px bg-[#e5e7eb] flex-1" />
              <span className="text-[10px] font-semibold text-[#9aa0a6]">OR</span>
              <div className="h-px bg-[#e5e7eb] flex-1" />
            </div>

            {/* Single Sign-On (SSO) Button */}
            <div className="w-full h-[36px] bg-white border border-[#6cbbf7] text-[#1e9cf5] text-[12px] font-semibold rounded-[2px] flex items-center justify-center">
              Single Sign-On(SSO)
            </div>

            {/* Get Mobile App Link */}
            <div className="pt-2.5 text-center">
              <span className="text-[12px] font-semibold text-[#1e9cf5]">
                Get Mobile App
              </span>
            </div>
          </div>
        </div>

        {/* Bottom-Left Language / Globe Selector */}
        <div className="flex-1 min-h-[60px] pt-6 pb-12 md:pb-2 flex items-end gap-1 text-[#888888]">
          <Globe className="w-4 h-4" />
          <span className="text-[10px]">▾</span>
        </div>
      </div>
    </div>
  );
}
