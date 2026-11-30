import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";

export const Route = createFileRoute("/design-system")({
  head: () => ({
    meta: [
      { title: "SmartBus Design System | Uffizio SmartBus" },
      {
        name: "description",
        content: "Live scraped design system tokens from smartbus.uffizio.com.",
      },
    ],
  }),
  component: DesignSystemPage,
});

const CSS_VARS = [
  ["--running-color", "#2e972e", "/css/smartbus_tracking.css", "Vehicle running state & active border"],
  ["--idle-color", "#dbb239", "/css/smartbus_tracking.css", "Vehicle idle state & active border"],
  ["--stop-color", "#ff4545", "/css/smartbus_tracking.css", "Vehicle stopped state & active border"],
  ["--inactive-color", "#3535ff", "/css/smartbus_tracking.css", "Vehicle inactive state & active border"],
  ["--headerButtonBackgroundColor", "#4d77e4", "/css/smartbus_tracking.css", "Header action & Playback button"],
  ["--menuBackgroundColor", "#265adf / #059805", "goindex.css / smartbus_tracking.css", "Dynamic tenant menu override"],
];

const COLOR_GROUPS = [
  {
    title: "Brand & Primary",
    items: [
      { name: "Left Rail Navy", hex: "#07163d", usage: "#left-tree, flyout hover" },
      { name: "Primary Header Blue", hex: "#234292", usage: "#titleframe, .menu-header, toolbar icons" },
      { name: "Active Rail / Flyout Cobalt", hex: "#1542b7", usage: ".selected-app, #subMenu, #deepMenu, buttons" },
      { name: "Modal Header Blue", hex: "#234192", usage: ".trip-employee-details-header" },
      { name: "Trip Summary Ribbon", hex: "#1761D1", usage: ".box1 > .tripSummary" },
      { name: "Header Button Blue", hex: "#4d77e4", usage: "Playback pill & header buttons" },
    ],
  },
  {
    title: "Neutrals, Surfaces & Borders",
    items: [
      { name: "Pure White Surface", hex: "#FFFFFF", usage: "Cards, table rows, bottom toolbar" },
      { name: "Filter Drawer Surface", hex: "#f5f5f5", usage: ".side-panel, outer canvas" },
      { name: "Table Header Grey", hex: "#E0E0E3", usage: "#dataTable .TableRowHeader" },
      { name: "Header Right Border", hex: "#abadb7", usage: ".TableRowHeader border-right" },
      { name: "Header Bottom Border", hex: "#ACACAC", usage: ".TableRowHeader border-bottom" },
      { name: "Cell & Input Border", hex: "#cccccc", usage: "Inputs, selects, pagination" },
      { name: "Primary Text", hex: "#111111", usage: "Table headers & primary labels" },
      { name: "Muted Label Text", hex: "#8A8A8A", usage: "Card key labels" },
    ],
  },
  {
    title: "Semantic & Status",
    items: [
      { name: "Running Green", hex: "#2e972e", usage: "--running-color, Valid status" },
      { name: "Visited Map Pin", hex: "#329500", usage: ".job_visited_box marker" },
      { name: "Running Pill", hex: "#76bf2c", usage: ".tooltip-header .value.running" },
      { name: "Upcoming Map Pin", hex: "#DB8B00", usage: ".job_upcoming_box marker" },
      { name: "Partial Visited Pin", hex: "#ff7518", usage: ".job_partially_visited_box" },
      { name: "Stop / Fail Red", hex: "#ff4545", usage: "--stop-color, Expired status" },
      { name: "Inactive Blue", hex: "#3535ff", usage: "--inactive-color, Partially valid" },
      { name: "Estimated Time Blue", hex: "#009AF0", usage: "Estimated timestamps" },
    ],
  },
];

const TYPOGRAPHY = [
  ["Page / Header Title", "#titleframe #report_name", "Open Sans", "16px", "600", "#f0f0f0"],
  ["Panel Header Title", ".menu-header", "Open Sans", "14px", "600", "#FFFFFF"],
  ["Left-Rail Nav & Flyouts", ".main_menu, #subMenu li a", "Open Sans", "12px", "500", "#FFFFFF"],
  ["Table Headers", "#dataTable .TableRowHeader a", "Open Sans", "12px", "700", "#111111"],
  ["Table Body & Inputs", "#dataTable td, input, select", "Open Sans", "12px", "400", "#000000"],
  ["KPI Tiles", ".object_status_data_summary", "Open Sans", "11px / 12px", "400 / 600", "Semantic"],
  ["Status Badges & Pins", ".job_*_box div, status pills", "Open Sans", "10px", "700", "#FFFFFF"],
];

const ICON_FONTS = [
  { family: "tree", size: "24px", path: "/Themes/Smart/fonts/tree/tree.css", sample: ".tree-Dashboard, .tree-Tracking, .tree-Reports, .tree-Settings" },
  { family: "bt", size: "16px", path: "/Themes/Smart/fonts/bt/bt.css", sample: ".bt-bs_reset, .bt-kml_download, .bt-XLSup, .bt-bs_exceldownload" },
  { family: "title-icon", size: "16px–19px", path: "/Themes/Smart/fonts/title-icon/title-icon.css", sample: ".title-icon-filter, .title-icon-information, .title-icon-sorting" },
  { family: "iconbus", size: "13px", path: "/Themes/Smart/fonts/smartbusIcons/iconbus.css", sample: ".iconbus-job_visited, .iconbus-job_upcoming, .iconbus-job_missed" },
  { family: "tti_tooltip", size: "16px", path: "/Themes/Smart/fonts/tti_tooltip/tti_tooltip.css", sample: ".tti_tooltip-alert, .tti_tooltip-fuel, .tti_tooltip-driver" },
  { family: "Material Icons", size: "24px", path: "/css/google_api_fonts.css", sample: "Google Material Icons ligatures" },
];

function DesignSystemPage() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(text);
    setTimeout(() => setCopied(null), 1500);
  };

  const q = query.trim().toLowerCase();

  return (
    <div className="sb-listing-page">
      <SharedSidebar activeModule="DesignSystem" />

      <main className="sb-listing-main">
        <div className="sb-outer-card">
          <header className="sb-listing-header">
            <div className="flex items-center gap-3">
              <h1>SmartBus Design System</h1>
              <span className="text-[11px] bg-white/15 px-2 py-0.5 rounded">
                Scraped from smartbus.uffizio.com
              </span>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter colors, fonts, tokens..."
              className="h-7 w-64 px-2.5 text-[12px] bg-white/15 text-white placeholder:text-blue-100 border border-white/30 rounded outline-none focus:bg-white focus:text-slate-900"
            />
          </header>

          <div className="flex-1 overflow-y-auto p-5 bg-[#f5f5f5] space-y-5">
            {/* 1. CSS Variables */}
            <section className="bg-white border border-[#e5e5e5] rounded-[6px] p-4 shadow-[0_1px_2px_#d2d2d2]">
              <h2 className="text-[15px] font-bold text-[#07163d] border-b border-[#E0E0E3] pb-2 mb-3">
                1. CSS Custom Properties (:root)
              </h2>
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#E0E0E3] text-[#111111]">
                    <th className="p-2 border border-[#abadb7] text-left">Variable</th>
                    <th className="p-2 border border-[#abadb7] text-left">Value</th>
                    <th className="p-2 border border-[#abadb7] text-left">Source</th>
                    <th className="p-2 border border-[#abadb7] text-left">Usage</th>
                  </tr>
                </thead>
                <tbody>
                  {CSS_VARS.filter((r) => !q || r.join(" ").toLowerCase().includes(q)).map(([v, val, src, use]) => (
                    <tr key={v} className="hover:bg-[#f2f6ff]">
                      <td className="p-2 border border-[#e5e5e5]">
                        <code onClick={() => handleCopy(v)} className="cursor-pointer text-[#234292] bg-[#f1f3f7] px-1.5 py-0.5 rounded">{v}</code>
                      </td>
                      <td className="p-2 border border-[#e5e5e5]">
                        <code onClick={() => handleCopy(val)} className="cursor-pointer text-[#234292] bg-[#f1f3f7] px-1.5 py-0.5 rounded">{val}</code>
                      </td>
                      <td className="p-2 border border-[#e5e5e5] text-slate-600">{src}</td>
                      <td className="p-2 border border-[#e5e5e5]">{use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* 2. Color Palette */}
            <section className="bg-white border border-[#e5e5e5] rounded-[6px] p-4 shadow-[0_1px_2px_#d2d2d2]">
              <h2 className="text-[15px] font-bold text-[#07163d] border-b border-[#E0E0E3] pb-2 mb-3">
                2. Color Palette (Click Any Swatch to Copy)
              </h2>
              {COLOR_GROUPS.map((group) => {
                const items = group.items.filter(
                  (c) => !q || `${c.name} ${c.hex} ${c.usage}`.toLowerCase().includes(q)
                );
                if (items.length === 0) return null;
                return (
                  <div key={group.title} className="mb-4 last:mb-0">
                    <h3 className="text-[12.5px] font-bold text-[#234292] border-l-[3px] border-[#1542b7] pl-2 mb-2.5">
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {items.map((c) => (
                        <button
                          type="button"
                          key={c.name}
                          onClick={() => handleCopy(c.hex)}
                          className="text-left border border-[#e5e5e5] rounded overflow-hidden bg-white hover:-translate-y-0.5 hover:shadow-md transition-all"
                        >
                          <div className="h-12 flex items-end justify-end p-1.5 border-b border-[#e5e5e5]" style={{ background: c.hex }}>
                            <span className="bg-white/95 text-[#111] font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                              {c.hex}
                            </span>
                          </div>
                          <div className="p-2">
                            <div className="text-[11.5px] font-bold text-[#222]">{c.name}</div>
                            <div className="text-[10px] text-[#666] leading-snug">{c.usage}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* 3. Typography */}
            <section className="bg-white border border-[#e5e5e5] rounded-[6px] p-4 shadow-[0_1px_2px_#d2d2d2]">
              <h2 className="text-[15px] font-bold text-[#07163d] border-b border-[#E0E0E3] pb-2 mb-3">
                3. Typography Scale (Open Sans)
              </h2>
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="bg-[#E0E0E3] text-[#111111]">
                    <th className="p-2 border border-[#abadb7] text-left">UI Role</th>
                    <th className="p-2 border border-[#abadb7] text-left">Selector</th>
                    <th className="p-2 border border-[#abadb7] text-left">Family</th>
                    <th className="p-2 border border-[#abadb7] text-left">Size</th>
                    <th className="p-2 border border-[#abadb7] text-left">Weight</th>
                    <th className="p-2 border border-[#abadb7] text-left">Color</th>
                  </tr>
                </thead>
                <tbody>
                  {TYPOGRAPHY.filter((r) => !q || r.join(" ").toLowerCase().includes(q)).map(([role, sel, fam, size, wt, col]) => (
                    <tr key={role} className="hover:bg-[#f2f6ff]">
                      <td className="p-2 border border-[#e5e5e5] font-semibold">{role}</td>
                      <td className="p-2 border border-[#e5e5e5]"><code className="text-[#234292]">{sel}</code></td>
                      <td className="p-2 border border-[#e5e5e5]">{fam}</td>
                      <td className="p-2 border border-[#e5e5e5] font-bold">{size}</td>
                      <td className="p-2 border border-[#e5e5e5]">{wt}</td>
                      <td className="p-2 border border-[#e5e5e5] font-mono text-[11px]">{col}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            {/* 4. Icon Fonts */}
            <section className="bg-white border border-[#e5e5e5] rounded-[6px] p-4 shadow-[0_1px_2px_#d2d2d2]">
              <h2 className="text-[15px] font-bold text-[#07163d] border-b border-[#E0E0E3] pb-2 mb-3">
                4. Scraped Icon Font Families
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {ICON_FONTS.filter((f) => !q || `${f.family} ${f.path} ${f.sample}`.toLowerCase().includes(q)).map((f) => (
                  <div key={f.family} className="border border-[#e5e5e5] rounded p-3 bg-[#fafafa]">
                    <div className="flex justify-between items-center mb-1">
                      <strong className="text-[12.5px] text-[#07163d]">{f.family}</strong>
                      <code className="text-[10.5px] text-[#234292]">{f.size}</code>
                    </div>
                    <div className="text-[10px] text-[#8A8A8A] mb-1.5 break-all">{f.path}</div>
                    <div className="text-[11px] font-mono text-[#234292]">{f.sample}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {copied && (
        <div className="fixed bottom-5 right-6 z-[200] bg-[#07163d] text-white px-3.5 py-2 rounded text-[12px] font-semibold shadow-lg">
          Copied: {copied}
        </div>
      )}
    </div>
  );
}
