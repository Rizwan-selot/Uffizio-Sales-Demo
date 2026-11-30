import { createFileRoute, Link } from "@tanstack/react-router";
import { Bus, CheckCircle2, Clock, Filter, Search, Users } from "lucide-react";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";

export const Route = createFileRoute("/dashboard_/trip-dashboard")({
  head: () => ({
    meta: [
      { title: "Trip Dashboard | Uffizio ET SmartBus" },
      { name: "description", content: "Daily trip progress and punctuality summary for ET SmartBus." },
    ],
  }),
  component: TripDashboardPage,
});

function TripDashboardPage() {
  const tripSummary = [
    { label: "Active Trips", value: "5", sub: "0.05% of fleet", icon: <Bus className="w-5 h-5 text-blue-600" />, bg: "bg-blue-50" },
    { label: "Completed Trips", value: "3,412", sub: "92.1% on time", icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />, bg: "bg-emerald-50" },
    { label: "Start Delay Trips", value: "404", sub: "Avg delay 8 mins", icon: <Clock className="w-5 h-5 text-amber-600" />, bg: "bg-amber-50" },
    { label: "Boarded Students", value: "103,630", sub: "100% seat utilization", icon: <Users className="w-5 h-5 text-indigo-600" />, bg: "bg-indigo-50" },
  ];

  return (
    <div className="et-dash-shell is-light">
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="trip-dashboard" />

      <div className="et-dash-main">
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">Trip Dashboard</span>
          <div className="et-dash-topbar-actions">
            <button type="button" className="et-dash-icon-btn" title="Search">
              <Search className="w-4 h-4" />
            </button>
            <button type="button" className="et-dash-icon-btn" title="Filter">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {tripSummary.map((card) => (
            <div
              key={card.label}
              className="bg-white border border-slate-200 rounded-xs p-4 flex items-center justify-between shadow-2xs"
            >
              <div>
                <div className="text-xs text-slate-500 font-medium">{card.label}</div>
                <div className="text-2xl font-bold text-slate-800 mt-1">{card.value}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{card.sub}</div>
              </div>
              <div className={`w-11 h-11 rounded-lg ${card.bg} flex items-center justify-center`}>
                {card.icon}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xs p-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Trip Operations Quick Links</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jump to Live Tracking or Create Trip Overview to manage routes and schedules.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/tracking"
              className="px-3 py-1.5 rounded bg-[#213e8a] text-white text-xs font-semibold hover:bg-[#1a3270]"
            >
              Open Live Tracking
            </Link>
            <Link
              to="/create-trips"
              className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Create Trip Overview
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
