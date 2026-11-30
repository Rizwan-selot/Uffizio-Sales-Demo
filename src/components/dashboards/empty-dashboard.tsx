import { Link } from "@tanstack/react-router";
import { Bus, Database, Gauge, LayoutDashboard, MapPin, Route as RouteIcon, School } from "lucide-react";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import { useDemoData } from "@/lib/demo-data-context";

export function EmptyDashboardView() {
  const { isLoaded, country, dataset, openLoadModal, customLogo, customBrandName } = useDemoData();
  const displayBrand = customBrandName || "Uffizio SmartBus Demo";

  return (
    <div className="et-dash-shell is-light">
      <SharedSidebar activeModule="Dashboard" />

      <div className="et-dash-main">
        {/* Top Royal Blue Header */}
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">
            Dashboard {isLoaded && country ? `— ${country.flag} ${country.name}` : ""}
          </span>
        </header>

        {/* Canvas */}
        <section
          aria-label={isLoaded ? "Demo workspace ready" : "Empty dashboard"}
          className="flex-1 min-h-[calc(100vh-84px)] bg-white border border-slate-200 rounded-xs flex flex-col items-center justify-center text-center p-8"
        >
          {!isLoaded || !country || !dataset ? (
            <>
              {customLogo ? (
                <div className="w-20 h-20 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center p-2 mb-3 overflow-hidden">
                  <img
                    src={customLogo}
                    alt={displayBrand}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                  <LayoutDashboard className="w-7 h-7" />
                </div>
              )}
              <h2 className="text-base font-semibold text-slate-800">
                Welcome to {displayBrand}
              </h2>
              <p className="text-xs text-slate-500 mt-1.5 max-w-md">
                No geographical data is loaded yet. Click the{" "}
                <button
                  type="button"
                  onClick={openLoadModal}
                  className="font-semibold text-[#213e8a] underline hover:text-[#1a3270] cursor-pointer"
                >
                  Load Data
                </button>{" "}
                button to select a country and populate live tracking, routes, trips, and dashboards.
              </p>
              <button
                type="button"
                onClick={openLoadModal}
                className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#213e8a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3270] transition-colors cursor-pointer shadow-sm"
              >
                <Database className="w-3.5 h-3.5" />
                Load Country Data
              </button>
            </>
          ) : (
            <div className="max-w-2xl w-full">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">
                <span>{country.flag}</span>
                <span>
                  {country.name} ({country.city}) Demo Data Loaded
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-800">
                Uffizio SmartBus Demo — {country.shortName} Operations
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                All modules are now populated with geographical mock data for {country.city}, {country.name}.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 text-left">
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[10px] font-medium text-slate-500 uppercase">Total Fleet</div>
                  <div className="text-lg font-bold text-slate-800 mt-0.5">
                    {dataset.dashboard.totalVehicles.toLocaleString()}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[10px] font-medium text-slate-500 uppercase">Live Trips</div>
                  <div className="text-lg font-bold text-emerald-700 mt-0.5">
                    {dataset.liveTrips.length}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[10px] font-medium text-slate-500 uppercase">Configured Routes</div>
                  <div className="text-lg font-bold text-[#213e8a] mt-0.5">
                    {dataset.routes.length}
                  </div>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <div className="text-[10px] font-medium text-slate-500 uppercase">Students</div>
                  <div className="text-lg font-bold text-amber-600 mt-0.5">
                    {dataset.dashboard.totalStudents.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 mt-6">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded bg-[#213e8a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3270]"
                >
                  <Gauge className="w-3.5 h-3.5" />
                  Open Fleet Dashboard
                </Link>
                <Link
                  to="/tracking"
                  className="inline-flex items-center gap-1.5 rounded border border-[#213e8a] bg-white px-4 py-2 text-xs font-semibold text-[#213e8a] hover:bg-blue-50"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Open Live Tracking ({country.city})
                </Link>
                <Link
                  to="/routes"
                  className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RouteIcon className="w-3.5 h-3.5" />
                  Routes Master
                </Link>
                <Link
                  to="/create-trips"
                  className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Bus className="w-3.5 h-3.5" />
                  Create Trips
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
