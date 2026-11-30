import React, { useMemo } from 'react';

function isLightOnlySvg(dataUrl) {
  if (!dataUrl || !dataUrl.startsWith('data:image/svg+xml')) return false;
  try {
    const b64 = dataUrl.split(',')[1];
    if (!b64) return false;
    const svgText = atob(b64).toLowerCase();
    const hasLightFill =
      /fill\s*=\s*["']\s*(white|#fff|#ffffff|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))\s*["']/.test(svgText) ||
      /fill\s*:\s*(white|#fff|#ffffff)/.test(svgText);
    const hasDarkFill =
      /fill\s*=\s*["']\s*(black|#0|#1|#2|#3|#4|#5|#6|#7|#8|#9|#a|#b|#c|rgb\(\s*[0-1])/.test(svgText);
    return hasLightFill && !hasDarkFill;
  } catch {
    return false;
  }
}

/**
 * Dynamic white-label logo placeholder.
 * Strictly uses object-fit: contain to preserve original logo colors,
 * transparency, and aspect ratio without stretching, cropping, or distortion.
 */
export default function LogoSlot({
  logo,
  fallbackText = 'uffizio',
  surface = 'light', // 'light' | 'dark' | 'circle-dark'
  align = 'left', // 'left' | 'center'
  className = '',
  imgClassName = '',
  alt = 'Company Logo',
}) {
  const hasLogo = Boolean(logo?.dataUrl);
  const lightLogo = useMemo(() => isLightOnlySvg(logo?.dataUrl), [logo?.dataUrl]);

  if (surface === 'circle-dark') {
    return (
      <div
        className={`flex items-center justify-center rounded-full overflow-hidden shrink-0 ${
          hasLogo
            ? lightLogo
              ? 'bg-[#07163d] border border-white/25 p-1.5'
              : 'bg-white border border-white/25 p-1.5'
            : 'bg-[#02040a] border border-white/15'
        } ${className}`}
        title={hasLogo ? alt : 'Default Brand Logo'}
      >
        {hasLogo ? (
          <img
            src={logo.dataUrl}
            alt={alt}
            className={`w-full h-full object-contain select-none ${imgClassName}`}
            draggable={false}
          />
        ) : (
          <span className="text-[11px] font-bold tracking-tight text-white select-none">
            {fallbackText}
            <span className="text-[#4d77e4]">▸</span>
          </span>
        )}
      </div>
    );
  }

  if (surface === 'dark') {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden shrink-0 ${
          hasLogo
            ? lightLogo
              ? 'bg-[#07163d]/90 rounded-[3px] px-2 py-1 border border-white/15'
              : 'bg-white/95 rounded-[3px] px-2 py-1 shadow-sm'
            : ''
        } ${className}`}
        title={hasLogo ? alt : 'Default Brand Logo'}
      >
        {hasLogo ? (
          <img
            src={logo.dataUrl}
            alt={alt}
            className={`w-full h-full object-contain select-none ${imgClassName}`}
            draggable={false}
          />
        ) : (
          <span className="text-[13px] font-bold tracking-tight text-white select-none whitespace-nowrap">
            {fallbackText}
            <span className="text-[#4d77e4]">▸</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center ${
        align === 'center' ? 'justify-center' : 'justify-start'
      } overflow-hidden shrink-0 ${
        hasLogo && lightLogo ? 'bg-[#07163d] rounded-[8px] px-4 py-2.5 shadow-sm' : ''
      } ${className}`}
      title={hasLogo ? alt : 'Default Brand Logo'}
    >
      {hasLogo ? (
        <img
          src={logo.dataUrl}
          alt={alt}
          className={`w-full h-full object-contain ${
            align === 'center' ? 'object-center' : 'object-left'
          } select-none ${imgClassName}`}
          draggable={false}
        />
      ) : (
        <span className="text-[15px] font-bold tracking-tight text-[#07163d] select-none whitespace-nowrap">
          {fallbackText}
          <span className="text-[#1542b7]">▸</span>
        </span>
      )}
    </div>
  );
}
