export interface WhiteLabelLogo {
  id: string;
  dataUrl: string;
  format: string;
  sourceType: "website-mock" | "manual-upload";
  width: number;
  height: number;
  hasAlpha: boolean;
  alt: string;
  detectionReason: string;
}

const PRIVATE_HOST_RE =
  /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|\[?::1\]?|169\.254\.)/i;

function hashColor(seed: string): [string, string] {
  const palettes: Array<[string, string]> = [
    ["#1542b7", "#07163d"],
    ["#0f766e", "#134e4a"],
    ["#b91c1c", "#7f1d1d"],
    ["#7c3aed", "#4c1d95"],
    ["#c2410c", "#7c2d12"],
    ["#0369a1", "#0c4a6e"],
  ];
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return palettes[sum % palettes.length]!;
}

function toBase64Svg(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
}

function formatBrandName(hostname: string): string {
  const clean = hostname.replace(/^www\./i, "").split(".")[0] || "Company";
  return clean
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Client-side mock logo extractor for frontend-only demo mode.
 * Enforces HTTP/HTTPS-only & blocks localhost/private IPs, then synthesizes
 * crisp vector brand marks from the entered domain without making network requests.
 */
export function extractMockLogosFromUrl(rawInput: string): {
  ok: true;
  url: string;
  hostname: string;
  companyName: string;
  logos: WhiteLabelLogo[];
} | {
  ok: false;
  error: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: "Please enter a valid website URL (e.g., https://uffizio.com)." };
  }

  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return { ok: false, error: "Invalid website URL format. Please use https://example.com." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "Only HTTP and HTTPS website URLs are allowed." };
  }

  if (PRIVATE_HOST_RE.test(parsed.hostname) || !parsed.hostname.includes(".")) {
    return {
      ok: false,
      error: "Localhost and private network addresses are blocked. Enter a public company domain or upload a logo manually.",
    };
  }

  const companyName = formatBrandName(parsed.hostname);
  const initials = companyName
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const [primary, dark] = hashColor(parsed.hostname);
  const safeName = escapeXml(companyName);
  const safeInitials = escapeXml(initials || "SB");

  // Candidate 1: Horizontal Wordmark + Shield Icon
  const wordmarkSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 68" width="260" height="68">
    <rect x="4" y="10" width="48" height="48" rx="12" fill="${primary}" />
    <path d="M18 42 L28 20 L38 42 Z" fill="#ffffff" />
    <circle cx="28" cy="36" r="3.5" fill="${primary}" />
    <text x="64" y="42" font-family="Open Sans, Arial, sans-serif" font-size="25" font-weight="700" fill="${dark}">${safeName}</text>
  </svg>`;

  // Candidate 2: Circular Emblem Monogram
  const emblemSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <circle cx="60" cy="60" r="54" fill="${dark}" />
    <circle cx="60" cy="60" r="46" fill="none" stroke="${primary}" stroke-width="4" />
    <text x="60" y="72" text-anchor="middle" font-family="Open Sans, Arial, sans-serif" font-size="38" font-weight="800" fill="#ffffff">${safeInitials}</text>
  </svg>`;

  const now = Date.now();
  return {
    ok: true,
    url: parsed.href,
    hostname: parsed.hostname,
    companyName,
    logos: [
      {
        id: `wl-wordmark-${now}`,
        dataUrl: toBase64Svg(wordmarkSvg),
        format: "svg",
        sourceType: "website-mock",
        width: 260,
        height: 68,
        hasAlpha: true,
        alt: `${companyName} Logo`,
        detectionReason: `Header wordmark (${parsed.hostname})`,
      },
      {
        id: `wl-emblem-${now}`,
        dataUrl: toBase64Svg(emblemSvg),
        format: "svg",
        sourceType: "website-mock",
        width: 120,
        height: 120,
        hasAlpha: true,
        alt: `${companyName} Emblem`,
        detectionReason: `Brand monogram (${parsed.hostname})`,
      },
    ],
  };
}
