import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toPng } from "html-to-image";
import {
  ShieldCheck,
  LayoutDashboard,
  Smartphone,
  Image as ImageIcon,
  Download,
  RotateCcw,
  Loader2,
  ArrowLeft,
} from "lucide-react";
// @ts-expect-error JSX template ported directly from white-label-preview
import LoginScreenTemplate from "./LoginScreenTemplate.jsx";
// @ts-expect-error JSX template ported directly from white-label-preview
import AdminWebTemplate from "./AdminWebTemplate.jsx";
// @ts-expect-error JSX template ported directly from white-label-preview
import MobileAppTemplate from "./MobileAppTemplate.jsx";
import { useDemoData } from "@/lib/demo-data-context";

const PREVIEW_TABS = [
  { id: "login" as const, label: "Login", icon: ShieldCheck, component: LoginScreenTemplate },
  { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard, component: AdminWebTemplate },
  { id: "mobile" as const, label: "Mobile App", icon: Smartphone, component: MobileAppTemplate },
];

export function WhiteLabelPreview() {
  const {
    activeLogoObject,
    customBrandName,
    isLogoModalOpen,
    openLogoModal,
    resetBrandingAndPrompt,
  } = useDemoData();

  const [activeTabId, setActiveTabId] = useState<"login" | "dashboard" | "mobile">("login");
  const [downloading, setDownloading] = useState(false);
  const previewCaptureRef = useRef<HTMLDivElement | null>(null);

  const activeTab = PREVIEW_TABS.find((t) => t.id === activeTabId) ?? PREVIEW_TABS[0]!;
  const ActivePreviewComponent = activeTab.component;

  const handleDownloadPng = async () => {
    if (!previewCaptureRef.current || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(previewCaptureRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const safeName = (customBrandName || "whitelabel")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const link = document.createElement("a");
      link.download = `${safeName || "brand"}-${activeTab.id}-preview.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("PNG export failed:", err);
      alert("Could not export PNG. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-sb-canvas font-sans">
      {/* Full-Screen Active Preview (100vw x 100vh) */}
      <div ref={previewCaptureRef} className="w-full min-h-screen">
        <ActivePreviewComponent logo={activeLogoObject} companyName={customBrandName} />
      </div>

      {/* Floating Bottom Preview Menu (Only 3 Previews: Login, Dashboard, Mobile App) */}
      {!isLogoModalOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1600] max-w-[96vw]">
          <div className="bg-[#07163d]/95 backdrop-blur-md text-white px-2.5 py-2 rounded-[8px] shadow-[0_6px_24px_rgba(0,0,0,0.35)] border border-white/15 flex items-center gap-1.5 sm:gap-2">
            {/* Back to Interactive Admin Demo */}
            <Link
              to="/"
              title="Back to Interactive Admin Demo"
              className="h-[34px] px-2.5 rounded-[4px] bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap no-underline"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Admin</span>
            </Link>

            <div className="w-px h-5 bg-white/20 mx-0.5" />

            {/* 3 Preview Switcher Buttons */}
            <div className="flex items-center gap-1">
              {PREVIEW_TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTabId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTabId(id)}
                    className={`h-[34px] px-3 sm:px-3.5 rounded-[4px] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-sb-cobalt text-white shadow-sm"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="w-px h-5 bg-white/20 mx-0.5" />

            {/* Change Logo / Upload */}
            <button
              type="button"
              onClick={openLogoModal}
              title="Change website URL or upload a different logo"
              className="h-[34px] px-2.5 rounded-[4px] bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              {activeLogoObject?.dataUrl ? (
                <span className="w-5 h-5 rounded-[2px] bg-white p-0.5 flex items-center justify-center shrink-0">
                  <img
                    src={activeLogoObject.dataUrl}
                    alt="Active logo"
                    className="w-full h-full object-contain"
                  />
                </span>
              ) : (
                <ImageIcon className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">Change Logo</span>
            </button>

            {/* Download PNG */}
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloading}
              title={`Download ${activeTab.label} preview as PNG (2x)`}
              className="h-[34px] px-2.5 rounded-[4px] bg-sb-headerBtn hover:bg-sb-cobalt disabled:opacity-60 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              {downloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">PNG</span>
            </button>

            {/* Reset */}
            <button
              type="button"
              onClick={resetBrandingAndPrompt}
              title="Reset branding and reopen setup"
              className="h-[34px] w-[34px] rounded-[4px] bg-white/10 hover:bg-sb-stop/90 text-white inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
