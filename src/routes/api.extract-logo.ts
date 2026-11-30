import { createFileRoute } from "@tanstack/react-router";
import { lookup } from "node:dns/promises";
import net from "node:net";

const MAX_HTML = 2_000_000;
const MAX_IMG = 1_500_000;
const UA = "Mozilla/5.0 (compatible; SmartBusLogoBot/1.0)";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv6(ip)) {
    const l = ip.toLowerCase();
    return (
      l === "::1" ||
      l === "::" ||
      l.startsWith("fc") ||
      l.startsWith("fd") ||
      l.startsWith("fe80") ||
      l.startsWith("::ffff:")
    );
  }
  const [a, b] = ip.split(".").map(Number) as [number, number];
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    a >= 224
  );
}

async function assertPublic(u: URL) {
  if (u.protocol !== "http:" && u.protocol !== "https:")
    throw new Error("Only http/https URLs are allowed.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const addrs = net.isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addrs.some((a) => isPrivateIp(a.address)))
    throw new Error("Private addresses are not allowed.");
}

async function safeFetch(
  url: string,
  max: number,
  accept: string,
): Promise<{ buf: Buffer; type: string; finalUrl: string }> {
  let current = new URL(url);
  for (let i = 0; i < 4; i++) {
    await assertPublic(current);
    const res = await fetch(current, {
      redirect: "manual",
      headers: { "user-agent": UA, accept },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, current);
      continue;
    }
    if (!res.ok) throw new Error(`Request failed with ${res.status}`);
    const reader = res.body?.getReader();
    const chunks: Buffer[] = [];
    let total = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.length;
      if (total > max) {
        await reader.cancel();
        break;
      }
      chunks.push(Buffer.from(value));
    }
    return {
      buf: Buffer.concat(chunks),
      type: res.headers.get("content-type") ?? "",
      finalUrl: current.toString(),
    };
  }
  throw new Error("Too many redirects.");
}

function attr(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? (m[2] ?? m[3] ?? m[4]) : undefined;
}

function candidates(html: string, base: string): Array<{ url: string; reason: string }> {
  const out: Array<{ url: string; reason: string }> = [];
  const add = (src: string | undefined, reason: string) => {
    if (!src || src.startsWith("data:")) return;
    try {
      const url = new URL(src.replace(/&amp;/g, "&"), base).toString();
      if (!out.some((o) => o.url === url)) out.push({ url, reason });
    } catch {
      /* ignore */
    }
  };
  const region = html.match(/<(header|nav)[\s\S]*?<\/\1>/gi)?.join("\n") ?? "";
  for (const tag of region.match(/<img\b[^>]*>/gi) ?? []) {
    const hint = `${attr(tag, "class") ?? ""} ${attr(tag, "id") ?? ""} ${attr(tag, "alt") ?? ""} ${attr(tag, "src") ?? ""}`;
    if (/logo|brand/i.test(hint))
      add(attr(tag, "src") ?? attr(tag, "data-src"), "Logo image in header/navigation");
  }
  for (const tag of region.match(/<img\b[^>]*>/gi) ?? [])
    add(attr(tag, "src"), "First image in header/navigation");
  for (const tag of html.match(/<img\b[^>]*>/gi) ?? []) {
    if (/logo/i.test(tag)) add(attr(tag, "src"), "Image marked as logo on page");
  }
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    if (/icon/i.test(attr(tag, "rel") ?? "")) add(attr(tag, "href"), "Site icon");
  }
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    if (/og:image/i.test(attr(tag, "property") ?? ""))
      add(attr(tag, "content"), "Open Graph image");
  }
  add("/favicon.ico", "Favicon");
  return out;
}

function sniff(buf: Buffer, type: string, url: string) {
  const head = buf.subarray(0, 12);
  if (head[0] === 0x89 && head.toString("latin1", 1, 4) === "PNG") {
    return {
      format: "png",
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
      hasAlpha: [4, 6].includes(buf[25] ?? 0),
      mime: "image/png",
    };
  }
  if (head[0] === 0xff && head[1] === 0xd8)
    return { format: "jpeg", width: 0, height: 0, hasAlpha: false, mime: "image/jpeg" };
  if (head.toString("latin1", 0, 4) === "GIF8")
    return {
      format: "gif",
      width: buf.readUInt16LE(6),
      height: buf.readUInt16LE(8),
      hasAlpha: true,
      mime: "image/gif",
    };
  if (head.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP")
    return { format: "webp", width: 0, height: 0, hasAlpha: true, mime: "image/webp" };
  if (head[0] === 0 && head[1] === 0 && head[2] === 1 && head[3] === 0)
    return {
      format: "ico",
      width: buf[6] || 256,
      height: buf[7] || 256,
      hasAlpha: true,
      mime: "image/x-icon",
    };
  const text = buf.toString("utf8", 0, 2000);
  if (/<svg\b/i.test(text) && (/svg/.test(type) || /\.svg/i.test(url) || true)) {
    const svg = buf.toString("utf8");
    if (/<script/i.test(svg)) return null;
    const vb = svg.match(/viewBox\s*=\s*"[\d.\-]+[ ,]+[\d.\-]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/i);
    return {
      format: "svg",
      width: vb ? Math.round(Number(vb[1])) : 0,
      height: vb ? Math.round(Number(vb[2])) : 0,
      hasAlpha: true,
      mime: "image/svg+xml",
    };
  }
  return null;
}

export const Route = createFileRoute("/api/extract-logo")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let raw = "";
        try {
          raw = String(((await request.json()) as { url?: string }).url ?? "").trim();
        } catch {
          /* ignore */
        }
        if (!raw)
          return json(
            { error: "Please enter a valid website URL (e.g., https://uffizio.com)." },
            400,
          );
        if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;

        let target: URL;
        try {
          target = new URL(raw);
          await assertPublic(target);
        } catch (e) {
          return json({ error: e instanceof Error ? e.message : "Invalid URL." }, 400);
        }

        try {
          const page = await safeFetch(target.toString(), MAX_HTML, "text/html,*/*");
          const html = page.buf.toString("utf8");
          const hostname = target.hostname.replace(/^www\./i, "");
          const title = html.match(/<meta[^>]+property=["']og:site_name["'][^>]*>/i);
          const siteName = title ? attr(title[0], "content") : undefined;
          const companyName =
            siteName?.trim() ||
            (hostname.split(".")[0] || "Company")
              .replace(/[-_]+/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());

          const logos = [];
          for (const c of candidates(html, page.finalUrl).slice(0, 8)) {
            if (logos.length >= 3) break;
            try {
              const img = await safeFetch(c.url, MAX_IMG, "image/*,*/*");
              const info = sniff(img.buf, img.type, c.url);
              if (!info || img.buf.length < 100) continue;
              logos.push({
                id: `logo-${logos.length + 1}`,
                dataUrl: `data:${info.mime};base64,${img.buf.toString("base64")}`,
                format: info.format,
                sourceType: "website-mock" as const,
                width: info.width,
                height: info.height,
                hasAlpha: info.hasAlpha,
                alt: `${companyName} logo`,
                detectionReason: c.reason,
              });
            } catch {
              /* try next */
            }
          }
          return json({ ok: true, url: target.toString(), hostname, companyName, logos });
        } catch (e) {
          return json(
            { error: `Could not reach ${target.hostname}. Please upload a logo manually.` },
            502,
          );
        }
      },
    },
  },
});
