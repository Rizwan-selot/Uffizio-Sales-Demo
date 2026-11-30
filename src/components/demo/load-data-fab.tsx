import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, Database, Globe2, MapPin, MonitorPlay, RotateCcw, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { COUNTRIES, type CountryCode } from "@/lib/country-demo-data";
import { useDemoData } from "@/lib/demo-data-context";
import { LogoSetupModal } from "@/components/white-label/LogoSetupModal";
import type { WhiteLabelLogo } from "@/components/white-label/mock-logo-extractor";

export function LoadDataFab() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isWhiteLabelRoute = pathname === "/white-label";

  const {
    countryCode,
    country,
    isLoaded,
    isModalOpen,
    openLoadModal,
    closeLoadModal,
    loadCountry,
    resetData,
    customLogo,
    logos,
    selectedLogoId,
    urlInput,
    setUrlInput,
    logoLoading,
    logoError,
    isLogoModalOpen,
    openLogoModal,
    closeLogoModal,
    extractFromUrl,
    uploadManualLogo,
    selectLogoById,
  } = useDemoData();

  const [selectedCode, setSelectedCode] = useState<CountryCode>(countryCode ?? "ae");
  const trackingPromptedRef = useRef(false);

  useEffect(() => {
    if (isModalOpen) {
      setSelectedCode(countryCode ?? "ae");
    }
  }, [isModalOpen, countryCode]);

  // If user enters Live Tracking without having added a logo in Previews, prompt once (dismissible via Close/Skip)
  useEffect(() => {
    if (pathname === "/tracking" && !customLogo && !isLogoModalOpen && !trackingPromptedRef.current) {
      trackingPromptedRef.current = true;
      openLogoModal();
    }
  }, [pathname, customLogo, isLogoModalOpen, openLogoModal]);

  const handleConfirmLoad = () => {
    loadCountry(selectedCode);
  };

  const handleExtractAndPreview = async (rawUrl: string) => {
    const ok = await extractFromUrl(rawUrl);
    if (ok && !isWhiteLabelRoute) {
      navigate({ to: "/white-label" });
    }
  };

  const handleUploadAndPreview = (logo: WhiteLabelLogo) => {
    uploadManualLogo(logo);
    if (!isWhiteLabelRoute) {
      navigate({ to: "/white-label" });
    }
  };

  return (
    <>
      {/* Global Floating Action Buttons (hidden on /white-label which has its own centered dock) */}
      {!isWhiteLabelRoute && (
        <div className="fixed bottom-5 right-5 z-[1500] flex items-center gap-2">
          <Link
            to="/white-label"
            className="flex items-center gap-1.5 rounded-full bg-[#07163d] px-3 py-2.5 text-xs font-semibold text-white border border-white/15 shadow-lg hover:bg-[#10265e] transition-all no-underline"
            title="Open Full-Screen White-Label Previews (Login, Dashboard, Mobile App)"
          >
            <MonitorPlay className="w-3.5 h-3.5 text-sky-300" />
            <span>Previews</span>
          </Link>

          <button
            type="button"
            onClick={openLoadModal}
            className={`group flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold shadow-lg transition-all cursor-pointer border ${
              isLoaded
                ? "bg-white text-[#213e8a] border-[#213e8a]/30 hover:bg-blue-50"
                : "bg-[#213e8a] text-white border-[#1a3270] hover:bg-[#1a3270] shadow-blue-900/30"
            }`}
            aria-label={isLoaded ? "Switch demo country data" : "Load demo data"}
          >
            {isLoaded && country ? (
              <>
                <span className="text-sm leading-none" aria-hidden="true">
                  {country.flag}
                </span>
                <span>
                  {country.shortName} Demo ({country.city})
                </span>
                <span className="ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-[#213e8a]">
                  Switch
                </span>
              </>
            ) : (
              <>
                <Database className="w-4 h-4" />
                <span>Load Data</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Country Selection Modal */}
      <Dialog open={isModalOpen} onOpenChange={(open) => !open && closeLoadModal()}>
        <DialogContent className="max-w-xl bg-white p-0 overflow-hidden border border-slate-200 shadow-2xl">
          <div className="bg-[#213e8a] px-5 py-4 text-white">
            <DialogHeader className="text-left">
              <DialogTitle className="flex items-center gap-2 text-base font-semibold text-white">
                <Globe2 className="w-5 h-5 text-sky-300" />
                Load Geographical Demo Data
              </DialogTitle>
              <DialogDescription className="text-xs text-blue-100 mt-1">
                Choose a country to populate Uffizio SmartBus Demo with localized live tracking maps,
                schools, bus fleets, routes, and KPI dashboards.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COUNTRIES.map((item) => {
                const isSelected = selectedCode === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setSelectedCode(item.code)}
                    className={`relative flex items-start gap-3 rounded-md border p-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#213e8a] bg-blue-50/70 ring-1 ring-[#213e8a]"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-2xl leading-none mt-0.5 select-none" aria-hidden="true">
                      {item.flag}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {item.name}
                        </span>
                        {isSelected && (
                          <span className="w-4 h-4 rounded-full bg-[#213e8a] text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{item.city}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] font-medium text-slate-600">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded">
                          {item.fleetCountLabel}
                        </span>
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded">
                          {item.schoolsCountLabel}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <DialogFooter className="bg-slate-50 border-t border-slate-200 px-5 py-3 flex items-center justify-between sm:justify-between gap-2">
            <div>
              {isLoaded && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={resetData}
                  className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-8 px-2.5 gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Clear Data (Empty)
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeLoadModal}
                className="h-8 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleConfirmLoad}
                className="h-8 text-xs bg-[#213e8a] hover:bg-[#1a3270] text-white gap-1.5 px-4"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Load {COUNTRIES.find((c) => c.code === selectedCode)?.shortName} Data
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* First-Time Visit & Change-Logo Dynamic White-Label Setup Modal */}
      <LogoSetupModal
        open={isLogoModalOpen}
        canClose={true}
        onClose={closeLogoModal}
        urlInput={urlInput}
        setUrlInput={setUrlInput}
        onExtract={handleExtractAndPreview}
        loading={logoLoading}
        error={logoError}
        logos={logos}
        selectedLogoId={selectedLogoId}
        onSelectLogo={selectLogoById}
        onUploadLogo={handleUploadAndPreview}
      />
    </>
  );
}
