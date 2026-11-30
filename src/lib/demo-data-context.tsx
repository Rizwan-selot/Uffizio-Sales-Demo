import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  COUNTRIES,
  getCountryDataset,
  type CountryCode,
  type CountryDemoDataset,
  type CountryMeta,
} from "./country-demo-data";
import type { WhiteLabelLogo } from "@/components/white-label/mock-logo-extractor";
import type { LiveTripItem } from "@/components/tracking/mock-tracking-data";
import type { TripOverviewItem } from "@/components/trip-creation/mock-trips-data";

const WL_LOGO_KEY = "wl_brand_logo";
const WL_LOGOS_KEY = "wl_brand_logos";
const WL_NAME_KEY = "wl_brand_name";
const WL_ONBOARDING_KEY = "wl_onboarding_seen";

interface DemoDataContextValue {
  countryCode: CountryCode | null;
  country: CountryMeta | null;
  isLoaded: boolean;
  dataset: CountryDemoDataset | null;
  isModalOpen: boolean;
  openLoadModal: () => void;
  closeLoadModal: () => void;
  loadCountry: (code: CountryCode) => void;
  resetData: () => void;
  // User-created trips synced across Create Trips & Live Tracking
  allLiveTrips: LiveTripItem[];
  allTripsOverview: TripOverviewItem[];
  lastCreatedTripId: string | null;
  addCreatedTrip: (overview: TripOverviewItem, liveTrip: LiveTripItem) => void;
  clearLastCreatedTripId: () => void;
  // White-label brand logo state
  customLogo: string | null;
  customBrandName: string;
  logos: WhiteLabelLogo[];
  selectedLogoId: string | null;
  activeLogoObject: WhiteLabelLogo | null;
  urlInput: string;
  setUrlInput: (val: string) => void;
  logoLoading: boolean;
  logoError: string;
  isLogoModalOpen: boolean;
  openLogoModal: () => void;
  closeLogoModal: () => void;
  extractFromUrl: (rawUrl: string) => Promise<boolean>;
  uploadManualLogo: (logo: WhiteLabelLogo) => void;
  selectLogoById: (id: string) => void;
  resetBrandingAndPrompt: () => void;
}

const DemoDataContext = createContext<DemoDataContextValue | null>(null);

export function DemoDataProvider({ children }: { children: ReactNode }) {
  // Country demo data starts empty until user loads a country
  const [countryCode, setCountryCode] = useState<CountryCode | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // User-created trips (appear immediately as running on Live Tracking & in Create Trips)
  const [customLiveTrips, setCustomLiveTrips] = useState<LiveTripItem[]>([]);
  const [customTripsOverview, setCustomTripsOverview] = useState<TripOverviewItem[]>([]);
  const [lastCreatedTripId, setLastCreatedTripId] = useState<string | null>(null);

  // White-label branding state persisted in localStorage
  const [logos, setLogos] = useState<WhiteLabelLogo[]>([]);
  const [selectedLogoId, setSelectedLogoId] = useState<string | null>(null);
  const [customBrandName, setCustomBrandName] = useState<string>("");
  const [urlInput, setUrlInput] = useState<string>("https://www.adititracking.com/");
  const [logoLoading, setLogoLoading] = useState<boolean>(false);
  const [logoError, setLogoError] = useState<string>("");
  const [isLogoModalOpen, setIsLogoModalOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedLogoJson = window.localStorage.getItem(WL_LOGO_KEY);
      const savedLogosJson = window.localStorage.getItem(WL_LOGOS_KEY);
      const savedName = window.localStorage.getItem(WL_NAME_KEY) || "";
      const onboardingSeen = window.localStorage.getItem(WL_ONBOARDING_KEY);

      let restoredLogo: WhiteLabelLogo | null = null;
      if (savedLogoJson) {
        try {
          restoredLogo = JSON.parse(savedLogoJson) as WhiteLabelLogo;
        } catch {
          // Handle plain dataUrl fallback
          if (savedLogoJson.startsWith("data:")) {
            restoredLogo = {
              id: "wl-restored",
              dataUrl: savedLogoJson,
              format: "png",
              sourceType: "manual-upload",
              width: 240,
              height: 80,
              hasAlpha: true,
              alt: savedName || "Company Logo",
              detectionReason: "Saved logo",
            };
          }
        }
      }

      if (savedLogosJson) {
        try {
          const parsed = JSON.parse(savedLogosJson) as WhiteLabelLogo[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setLogos(parsed);
            setSelectedLogoId(restoredLogo?.id || parsed[0]!.id);
          } else if (restoredLogo) {
            setLogos([restoredLogo]);
            setSelectedLogoId(restoredLogo.id);
          }
        } catch {
          if (restoredLogo) {
            setLogos([restoredLogo]);
            setSelectedLogoId(restoredLogo.id);
          }
        }
      } else if (restoredLogo) {
        setLogos([restoredLogo]);
        setSelectedLogoId(restoredLogo.id);
      }

      if (savedName) {
        setCustomBrandName(savedName);
      }

      // First-time visit auto-open once
      if (!onboardingSeen && !restoredLogo) {
        setIsLogoModalOpen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistBranding = (
    active: WhiteLabelLogo | null,
    allLogos: WhiteLabelLogo[],
    brandName: string
  ) => {
    try {
      window.localStorage.setItem(WL_ONBOARDING_KEY, "1");
      if (active) {
        window.localStorage.setItem(WL_LOGO_KEY, JSON.stringify(active));
      } else {
        window.localStorage.removeItem(WL_LOGO_KEY);
      }
      if (allLogos.length > 0) {
        window.localStorage.setItem(WL_LOGOS_KEY, JSON.stringify(allLogos.slice(0, 6)));
      } else {
        window.localStorage.removeItem(WL_LOGOS_KEY);
      }
      if (brandName) {
        window.localStorage.setItem(WL_NAME_KEY, brandName);
      } else {
        window.localStorage.removeItem(WL_NAME_KEY);
      }
    } catch {
      // ignore quota/storage errors
    }
  };

  const activeLogoObject = useMemo(
    () => logos.find((l) => l.id === selectedLogoId) ?? null,
    [logos, selectedLogoId]
  );

  const value = useMemo<DemoDataContextValue>(() => {
    const country = countryCode ? COUNTRIES.find((c) => c.code === countryCode) ?? null : null;
    const dataset = countryCode ? getCountryDataset(countryCode) : null;
    return {
      countryCode,
      country,
      isLoaded: countryCode !== null,
      dataset,
      isModalOpen,
      openLoadModal: () => {
        setIsLogoModalOpen(false);
        setIsModalOpen(true);
      },
      closeLoadModal: () => setIsModalOpen(false),
      loadCountry: (code: CountryCode) => {
        setCountryCode(code);
        setIsModalOpen(false);
      },
      resetData: () => {
        setCountryCode(null);
        setCustomLiveTrips([]);
        setCustomTripsOverview([]);
        setLastCreatedTripId(null);
        setIsModalOpen(false);
      },
      allLiveTrips: [...customLiveTrips, ...(dataset?.liveTrips ?? [])],
      allTripsOverview: [...customTripsOverview, ...(dataset?.tripsOverview ?? [])],
      lastCreatedTripId,
      addCreatedTrip: (overview: TripOverviewItem, liveTrip: LiveTripItem) => {
        setCustomTripsOverview((prev) => [overview, ...prev]);
        setCustomLiveTrips((prev) => [liveTrip, ...prev]);
        setLastCreatedTripId(liveTrip.id);
      },
      clearLastCreatedTripId: () => setLastCreatedTripId(null),
      customLogo: activeLogoObject?.dataUrl ?? null,
      customBrandName,
      logos,
      selectedLogoId,
      activeLogoObject,
      urlInput,
      setUrlInput,
      logoLoading,
      logoError,
      isLogoModalOpen,
      openLogoModal: () => {
        setIsModalOpen(false);
        setLogoError("");
        setIsLogoModalOpen(true);
      },
      closeLogoModal: () => {
        try {
          window.localStorage.setItem(WL_ONBOARDING_KEY, "1");
        } catch {
          // ignore
        }
        setIsLogoModalOpen(false);
      },
      extractFromUrl: async (rawUrl: string) => {
        const trimmed = (rawUrl || "").trim();
        if (!trimmed) {
          setLogoError("Please enter a valid website URL (e.g., https://uffizio.com).");
          return false;
        }

        setLogoLoading(true);
        setLogoError("");

        try {
          const response = await fetch("/api/extract-logo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: trimmed }),
          });

          const data = await response.json().catch(() => ({}));

          if (!response.ok) {
            setLogoError(
              data.error ||
                "Could not automatically extract a logo from this website. Please upload a logo manually."
            );
            return false;
          }

          if (!data.logos || data.logos.length === 0) {
            setLogoError(
              "No company logo was found in the website header or navigation bar. Please upload a logo manually."
            );
            return false;
          }

          const extractedLogos = data.logos as WhiteLabelLogo[];
          const companyName = String(data.companyName || data.hostname || "Custom Brand");
          setLogos(extractedLogos);
          setSelectedLogoId(extractedLogos[0]!.id);
          setCustomBrandName(companyName);
          persistBranding(extractedLogos[0]!, extractedLogos, companyName);
          setIsLogoModalOpen(false);
          return true;
        } catch {
          setLogoError(
            "Unable to reach the logo extraction backend. Ensure the server is running on port 4000, or upload a logo manually."
          );
          return false;
        } finally {
          setLogoLoading(false);
        }
      },
      uploadManualLogo: (logo: WhiteLabelLogo) => {
        setLogoError("");
        const nextLogos = [logo, ...logos];
        const nextName =
          customBrandName || logo.alt.replace(/\.[^.]+$/, "") || "Custom Brand";
        setLogos(nextLogos);
        setSelectedLogoId(logo.id);
        setCustomBrandName(nextName);
        persistBranding(logo, nextLogos, nextName);
        setIsLogoModalOpen(false);
      },
      selectLogoById: (id: string) => {
        const chosen = logos.find((l) => l.id === id) ?? null;
        if (chosen) {
          setSelectedLogoId(chosen.id);
          persistBranding(chosen, logos, customBrandName);
        }
      },
      resetBrandingAndPrompt: () => {
        setUrlInput("https://www.adititracking.com/");
        setLogoError("");
        setLogos([]);
        setSelectedLogoId(null);
        setCustomBrandName("");
        try {
          window.localStorage.removeItem(WL_LOGO_KEY);
          window.localStorage.removeItem(WL_LOGOS_KEY);
          window.localStorage.removeItem(WL_NAME_KEY);
          window.localStorage.removeItem(WL_ONBOARDING_KEY);
        } catch {
          // ignore
        }
        setIsLogoModalOpen(true);
      },
    };
  }, [
    countryCode,
    isModalOpen,
    activeLogoObject,
    customBrandName,
    logos,
    selectedLogoId,
    urlInput,
    logoLoading,
    logoError,
    isLogoModalOpen,
    customLiveTrips,
    customTripsOverview,
    lastCreatedTripId,
  ]);

  return <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>;
}

export function useDemoData() {
  const ctx = useContext(DemoDataContext);
  if (!ctx) {
    throw new Error("useDemoData must be used within DemoDataProvider");
  }
  return ctx;
}
