import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bus,
  CalendarCheck2,
  Database,
  Filter,
  GripVertical,
  Hourglass,
  Image as ImageIcon,
  LayoutDashboard,
  MapPin,
  Maximize2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  X,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import { useDemoData } from "@/lib/demo-data-context";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard | Uffizio ET SmartBus" },
      { name: "description", content: "Fleet Status, Vehicle Type, Device Models and Trip Overview Dashboard." },
    ],
  }),
  component: MainDashboardPage,
});

function MainDashboardPage() {
  const { isLoaded, country, dataset, openLoadModal } = useDemoData();
  const [activeTab, setActiveTab] = useState<"overview" | "custom">("overview");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState("All Schools");
  const [punctualityType, setPunctualityType] = useState("Start Delay Trips");
  const [pointPeriod, setPointPeriod] = useState("Today");
  const [durationThreshold, setDurationThreshold] = useState(">30 mins");
  const [expandedWidget, setExpandedWidget] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    setSelectedSchool("All Schools");
  }, [country?.code]);

  if (!isLoaded || !dataset || !country) {
    return (
      <div className="et-dash-shell is-light">
        <SharedSidebar activeModule="Dashboard" activeDashboardKey="dashboard" />
        <div className="et-dash-main">
          <header className="et-dash-topbar">
            <span className="et-dash-topbar-title">Dashboard</span>
          </header>
          <section className="flex-1 min-h-[calc(100vh-84px)] bg-white border border-slate-200 rounded-xs flex flex-col items-center justify-center text-center p-8">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
              <LayoutDashboard className="w-6 h-6" />
            </div>
            <h2 className="text-sm font-semibold text-slate-700">No Dashboard Data Loaded</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Click <strong>Load Data</strong> to choose a country and populate Fleet Status, Vehicle Types, and Operational KPIs.
            </p>
            <button
              type="button"
              onClick={openLoadModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded bg-[#213e8a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a3270] cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              Load Country Data
            </button>
          </section>
        </div>
      </div>
    );
  }

  const d = dataset.dashboard;
  const FLEET_STATUS_DATA = d.fleetStatus;
  const VEHICLE_TYPE_DATA = d.vehicleTypes;
  const MODEL_DEVICES_DATA = d.modelDevices;
  const WEB_VS_MOBILE_DATA = d.webVsMobile;

  const matchesSearch = (title: string) =>
    !searchTerm.trim() || title.toLowerCase().includes(searchTerm.trim().toLowerCase());

  const doubleRouteData = [
    { name: "Double Route", value: d.doubleRoutePercent, color: "#f59e0b" },
    { name: "Single/Other", value: 100 - d.doubleRoutePercent, color: "#e5e7eb" },
  ];

  const seatOccupancyData = [{ name: "Occupied", value: d.seatOccupancyPercent, color: "#43a047" }];

  return (
    <div className="et-dash-shell is-light">
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="dashboard" />

      <div className="et-dash-main">
        {/* Top Royal Blue Header */}
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">
            Dashboard — {country.flag} {country.name} ({country.city})
          </span>
          <div className="et-dash-topbar-actions">
            {searchOpen && (
              <div className="flex items-center bg-white/15 rounded px-2 py-0.5">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter widgets..."
                  className="bg-transparent text-white placeholder-white/70 text-xs outline-none w-36"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSearchOpen(false);
                  }}
                  className="text-white/80 hover:text-white ml-1"
                  aria-label="Close search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Search widgets"
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Filter Dashboard"
              onClick={() => setFilterOpen((v) => !v)}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Optional Filter Strip */}
        {filterOpen && (
          <div className="bg-white border border-slate-200 rounded px-3 py-2 flex flex-wrap items-center gap-3 text-xs shadow-xs">
            <span className="font-semibold text-slate-600">Region / School:</span>
            <select
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
            >
              {country.regions.map((reg) => (
                <option key={reg}>{reg}</option>
              ))}
            </select>
            <span className="text-slate-400">|</span>
            <span className="text-slate-500">Showing mock telemetry for {selectedSchool}</span>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="ml-auto text-blue-700 hover:underline font-medium"
            >
              Apply
            </button>
          </div>
        )}

        {/* Sub-tab bar: Overview (39) + */}
        <div className="bg-white border border-slate-200 rounded-xs px-3 h-9 flex items-center justify-between">
          <div className="flex items-center gap-2 h-full">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className={`h-full flex items-center gap-1.5 px-2 text-xs font-semibold border-b-2 transition-colors ${
                activeTab === "overview"
                  ? "border-[#213e8a] text-[#213e8a]"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              <GripVertical className="w-3.5 h-3.5 text-slate-400" />
              <span>Overview (39)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("custom")}
              title="Add custom tab"
              className={`h-6 w-6 rounded flex items-center justify-center transition-colors ${
                activeTab === "custom"
                  ? "bg-blue-50 text-[#213e8a]"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setRefreshTick((t) => t + 1)}
            title="Dashboard settings & refresh"
            className="text-slate-500 hover:text-slate-800 p-1 rounded hover:bg-slate-100"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* ROW 1: 3 Primary Donut Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          {/* Card 1: Fleet Status */}
          {matchesSearch("Fleet Status") && (
            <section className="bg-white border border-slate-200 rounded-xs shadow-2xs flex flex-col justify-between p-3">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-[13px] font-semibold text-slate-700">Fleet Status</h2>
                <button
                  type="button"
                  onClick={() => setExpandedWidget("Fleet Status")}
                  className="text-slate-400 hover:text-slate-700"
                  title="Expand"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 my-1">
                <div className="relative w-[220px] h-[220px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart key={`fleet-${refreshTick}`}>
                      <Pie
                        data={FLEET_STATUS_DATA}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={98}
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                      >
                        {FLEET_STATUS_DATA.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number, name: string) => [`${val.toLocaleString()} Vehicles`, name]}
                        contentStyle={{ fontSize: 11, borderRadius: 4 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[24px] font-bold text-slate-700 leading-tight">{d.totalVehicles}</span>
                    <span className="text-[11px] text-slate-500">Vehicles</span>
                  </div>
                </div>

                {/* Right Legend Pills */}
                <div className="flex flex-col gap-1.5 w-[132px]">
                  {FLEET_STATUS_DATA.map((item) => (
                    <div
                      key={item.name}
                      style={{ backgroundColor: item.bg }}
                      className="rounded px-2 py-1 border border-black/5"
                    >
                      <div
                        style={{ color: item.textColor }}
                        className="text-[11px] font-bold leading-tight"
                      >
                        {item.value} ({item.percent})
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-slate-600">
                        <span
                          className="w-2 h-2 rounded-full inline-block"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>{item.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-2 mt-1 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-600">Vehicle Availability</span>
                <span className="text-slate-500">
                  <strong className="text-slate-800">{d.availabilityPercent}</strong> ({d.availableVehicles} of {d.totalVehicles} Vehicles)
                </span>
              </div>
            </section>
          )}

          {/* Card 2: Vehicle Type */}
          {matchesSearch("Vehicle Type") && (
            <section className="bg-white border border-slate-200 rounded-xs shadow-2xs flex flex-col justify-between p-3">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-[13px] font-semibold text-slate-700">Vehicle Type</h2>
                <div className="flex items-center gap-2 text-slate-400">
                  <ImageIcon className="w-3.5 h-3.5 cursor-pointer hover:text-slate-700" />
                  <Maximize2
                    className="w-3.5 h-3.5 cursor-pointer hover:text-slate-700"
                    onClick={() => setExpandedWidget("Vehicle Type")}
                  />
                </div>
              </div>

              <div className="relative w-full h-[240px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart key={`vtype-${refreshTick}`}>
                    <Pie
                      data={VEHICLE_TYPE_DATA}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={106}
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                    >
                      {VEHICLE_TYPE_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number, name: string) => [`${val.toLocaleString()} Vehicles`, name]}
                      contentStyle={{ fontSize: 11, borderRadius: 4 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="text-[24px] font-bold text-slate-700">{d.totalVehicles}</span>
                </div>
              </div>
              <div className="h-3" />
            </section>
          )}

          {/* Card 3: Model wise Devices */}
          {matchesSearch("Model wise Devices") && (
            <section className="bg-white border border-slate-200 rounded-xs shadow-2xs flex flex-col justify-between p-3">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-[13px] font-semibold text-slate-700">Model wise Devices</h2>
                <div className="flex items-center gap-2 text-slate-400">
                  <ImageIcon className="w-3.5 h-3.5 cursor-pointer hover:text-slate-700" />
                  <Maximize2
                    className="w-3.5 h-3.5 cursor-pointer hover:text-slate-700"
                    onClick={() => setExpandedWidget("Model wise Devices")}
                  />
                </div>
              </div>

              <div className="relative w-full h-[240px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart key={`model-${refreshTick}`}>
                    <Pie
                      data={MODEL_DEVICES_DATA}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={106}
                      startAngle={90}
                      endAngle={-270}
                      stroke="none"
                    >
                      {MODEL_DEVICES_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: number, name: string) => [`${val.toLocaleString()} Devices`, name]}
                      contentStyle={{ fontSize: 11, borderRadius: 4 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="text-[24px] font-bold text-slate-700">{d.totalVehicles}</span>
                </div>
              </div>
              <div className="h-3" />
            </section>
          )}
        </div>

        {/* ROW 2: 6 Compact Operational Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5">
          {/* 1. Vehicle Status */}
          {matchesSearch("Vehicle Status") && (
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[142px] relative overflow-hidden">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Vehicle Status</h3>
                <Maximize2 className="w-3 h-3 text-slate-400 cursor-pointer" />
              </div>
              <div className="flex flex-col gap-2.5 mt-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded bg-amber-50 flex items-center justify-center text-amber-500">
                    <Bus className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[12px] font-bold text-amber-500 leading-tight">
                      {d.onTrip} <span className="text-[10px] font-normal text-slate-500">On Trip</span>
                    </div>
                    <span className="inline-block text-[9px] bg-amber-100 text-amber-700 px-1 rounded">
                      0.05% Vehicles
                    </span>
                  </div>
                </div>
                <div className="flex items-end justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-rose-50 flex items-center justify-center text-rose-500">
                      <Bus className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[12px] font-bold text-rose-600 leading-tight">
                        {d.offTrip} <span className="text-[10px] font-normal text-slate-500">Off Trip</span>
                      </div>
                      <span className="inline-block text-[9px] bg-rose-100 text-rose-700 px-1 rounded">
                        {((d.offTrip / d.totalVehicles) * 100).toFixed(2)}% Vehicles
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[13px] font-bold text-slate-800 leading-tight">{d.totalVehicles}</div>
                    <div className="text-[9px] text-slate-400">Vehicles</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. Daily Trips */}
          {matchesSearch("Daily Trips") && (
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[142px] relative overflow-hidden">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[12px] font-semibold text-slate-700">Daily Trips</h3>
                <div className="flex items-center gap-1 text-[9px] text-slate-400">
                  <span>Refresh Time : 06:00</span>
                  <RefreshCw className="w-2.5 h-2.5 cursor-pointer hover:text-slate-600" />
                  <Maximize2 className="w-2.5 h-2.5 cursor-pointer hover:text-slate-600" />
                </div>
              </div>
              <div className="z-10 mt-auto">
                <div className="text-[28px] font-semibold text-slate-800 leading-none">{d.dailyTrips}</div>
                <div className="text-[11px] text-slate-500 mt-1">Trips</div>
              </div>
              <div className="pointer-events-none absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-sky-100/80 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-sky-200/80 flex items-center justify-center text-sky-600">
                  <Bus className="w-8 h-8" />
                </div>
              </div>
            </div>
          )}

          {/* 3. Trip Attendance */}
          {matchesSearch("Trip Attendance") && (
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[142px] relative overflow-hidden">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[12px] font-semibold text-slate-700">Trip Attendance</h3>
                <div className="flex items-center gap-1 text-[9px] text-slate-400">
                  <span>Refresh Time : 06:00</span>
                  <RefreshCw className="w-2.5 h-2.5 cursor-pointer hover:text-slate-600" />
                  <Maximize2 className="w-2.5 h-2.5 cursor-pointer hover:text-slate-600" />
                </div>
              </div>
              <div className="z-10 mt-auto">
                <div className="text-[28px] font-semibold text-slate-800 leading-none">{d.boardedStudents.toLocaleString()}</div>
                <div className="text-[11px] text-slate-500 mt-1">Boarded Students</div>
              </div>
              <div className="pointer-events-none absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-teal-100/80 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-teal-200/80 flex items-center justify-center text-teal-600">
                  <CalendarCheck2 className="w-8 h-8" />
                </div>
              </div>
            </div>
          )}

          {/* 4. Trip Duration */}
          {matchesSearch("Trip Duration") && (
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[142px] relative overflow-hidden">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-[12px] font-semibold text-slate-700">Trip Duration</h3>
                <div className="flex items-center gap-1 text-[9px] text-slate-400">
                  <select
                    value={durationThreshold}
                    onChange={(e) => setDurationThreshold(e.target.value)}
                    className="bg-transparent text-[9px] text-slate-500 outline-none cursor-pointer"
                  >
                    <option>&gt;30 mins</option>
                    <option>&gt;45 mins</option>
                    <option>&gt;60 mins</option>
                  </select>
                  <Maximize2 className="w-2.5 h-2.5 cursor-pointer hover:text-slate-600" />
                </div>
              </div>
              <div className="z-10 mt-auto max-w-[65%]">
                <div className="text-[26px] font-semibold text-slate-800 leading-none">
                  {durationThreshold === ">30 mins" ? "3213" : durationThreshold === ">45 mins" ? "1840" : "612"}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 leading-tight">Trip Exceeding Duration</div>
              </div>
              <div className="pointer-events-none absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-purple-100/80 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-purple-200/80 flex items-center justify-center text-purple-600">
                  <Hourglass className="w-7 h-7" />
                </div>
              </div>
            </div>
          )}

          {/* 5. Double Route Buses */}
          {matchesSearch("Double Route Buses") && (
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[142px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Double Route Buses</h3>
                <Maximize2 className="w-3 h-3 text-slate-400 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between gap-2 my-auto">
                <div className="relative w-[78px] h-[78px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={doubleRouteData}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={26}
                        outerRadius={36}
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                      >
                        {doubleRouteData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] font-bold text-amber-500">
                    4%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[16px] font-bold text-slate-800 leading-tight">391</div>
                  <div className="text-[9px] text-slate-500 mb-2">Double Route Vehicle</div>
                  <div className="text-[16px] font-bold text-slate-800 leading-tight">10519</div>
                  <div className="text-[9px] text-slate-500">Vehicles</div>
                </div>
              </div>
            </div>
          )}

          {/* 6. Seat Occupancy */}
          {matchesSearch("Seat Occupancy") && (
            <div className="bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[142px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Seat Occupancy</h3>
                <Maximize2 className="w-3 h-3 text-slate-400 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between gap-2 my-auto">
                <div className="relative w-[78px] h-[78px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={seatOccupancyData}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={26}
                        outerRadius={36}
                        stroke="none"
                      >
                        <Cell fill="#43a047" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12px] font-bold text-green-600">
                    100%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[15px] font-bold text-slate-800 leading-tight">103630</div>
                  <div className="text-[9px] text-slate-500 mb-2">Students</div>
                  <div className="text-[15px] font-bold text-slate-800 leading-tight">56650</div>
                  <div className="text-[9px] text-slate-500">Available Seats</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ROW 3: Bottom Analytical & Alert Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-2.5">
          {/* Trip Punctuality Status */}
          {matchesSearch("Trip Punctuality Status") && (
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[160px] relative overflow-hidden">
              <div className="flex items-start justify-between gap-1">
                <h3 className="text-[12px] font-semibold text-slate-700 leading-snug">
                  Trip Punctuality Status
                </h3>
                <select
                  value={punctualityType}
                  onChange={(e) => setPunctualityType(e.target.value)}
                  className="text-[9px] text-slate-500 border border-slate-200 rounded px-1 py-0.5 bg-white outline-none shrink-0 whitespace-nowrap"
                >
                  <option>Start Delay Trips</option>
                  <option>End Delay Trips</option>
                </select>
              </div>
              <div className="z-10 mt-auto">
                <div className="text-[28px] font-semibold text-slate-800 leading-none">
                  {punctualityType === "Start Delay Trips" ? "404" : "192"}
                </div>
                <div className="text-[10px] text-slate-500 mt-1">{punctualityType}</div>
              </div>
              <div className="pointer-events-none absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-orange-100/80 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-orange-200/80 flex items-center justify-center text-orange-600">
                  <Bus className="w-8 h-8" />
                </div>
              </div>
            </div>
          )}

          {/* Point Not Allocated */}
          {matchesSearch("Point Not Allocated") && (
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[160px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Point Not Allocated</h3>
                <select
                  value={pointPeriod}
                  onChange={(e) => setPointPeriod(e.target.value)}
                  className="text-[9px] text-slate-600 border border-slate-200 rounded px-1.5 py-0.5 bg-white outline-none"
                >
                  <option>Today</option>
                  <option>This Week</option>
                </select>
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <div className="text-[18px] font-bold text-amber-500 leading-none">
                        {pointPeriod === "Today" ? "1020" : "1480"}
                      </div>
                      <div className="text-[10px] text-slate-500">Pickup</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <div className="text-[18px] font-bold text-pink-600 leading-none">
                        {pointPeriod === "Today" ? "441" : "612"}
                      </div>
                      <div className="text-[10px] text-slate-500">Drop</div>
                    </div>
                  </div>
                </div>
                <div className="relative flex flex-col items-center">
                  <div className="w-14 h-14 rounded bg-amber-400 border-2 border-amber-500 flex items-center justify-center text-white shadow-xs">
                    <Bus className="w-8 h-8" />
                  </div>
                  <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    ×
                  </span>
                  <div className="w-1.5 h-6 bg-amber-300" />
                </div>
              </div>
            </div>
          )}

          {/* Trip Not Allocated */}
          {matchesSearch("Trip Not Allocated") && (
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[160px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Trip Not Allocated</h3>
                <Maximize2 className="w-3 h-3 text-slate-400 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <ArrowUp className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <div className="text-[18px] font-bold text-amber-500 leading-none">921</div>
                      <div className="text-[10px] text-slate-500">Pickup</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center">
                      <ArrowDown className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <div className="text-[18px] font-bold text-pink-600 leading-none">630</div>
                      <div className="text-[10px] text-slate-500">Drop</div>
                    </div>
                  </div>
                </div>
                <div className="relative flex flex-col items-center gap-1">
                  <MapPin className="w-6 h-6 text-slate-400" />
                  <div className="w-14 h-12 rounded-t-lg bg-amber-300 border-2 border-amber-500 flex items-center justify-center text-amber-900">
                    <Bus className="w-7 h-7" />
                  </div>
                  <span className="absolute top-5 right-0 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center">
                    ×
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Web vs Mobile User */}
          {matchesSearch("Web vs Mobile User") && (
            <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[160px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Web vs Mobile User</h3>
                <Maximize2 className="w-3 h-3 text-slate-400 cursor-pointer" />
              </div>
              <div className="flex items-center justify-around h-[128px]">
                <div className="w-[150px] h-[125px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={WEB_VS_MOBILE_DATA}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={56}
                        stroke="none"
                      >
                        {WEB_VS_MOBILE_DATA.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => v.toLocaleString()} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-2 text-[11px]">
                  {WEB_VS_MOBILE_DATA.map((u) => (
                    <div key={u.name} className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: u.color }} />
                      <span className="text-slate-600">{u.name}:</span>
                      <span className="font-bold text-slate-800">{u.value.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Alert */}
          {matchesSearch("Alert") && (
            <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xs p-3 flex flex-col justify-between min-h-[160px]">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold text-slate-700">Alert</h3>
                <Maximize2 className="w-3 h-3 text-slate-400 cursor-pointer" />
              </div>
              <div className="flex items-center justify-between mt-auto pb-2">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-red-600">
                  <AlertTriangle className="w-8 h-8 fill-red-600 text-white" />
                </div>
                <div className="text-right">
                  <div className="text-[24px] font-bold text-red-600 tracking-tight leading-none">
                    {d.totalAlerts.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">Total Alerts</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expand Widget Modal */}
      {expandedWidget && (
        <div
          className="fixed inset-0 z-[2000] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setExpandedWidget(null)}
        >
          <div
            className="bg-white rounded shadow-xl max-w-lg w-full p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="text-sm font-bold text-slate-800">{expandedWidget} — Breakdown</h3>
              <button
                type="button"
                onClick={() => setExpandedWidget(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {(expandedWidget === "Fleet Status"
                ? FLEET_STATUS_DATA
                : expandedWidget === "Vehicle Type"
                  ? VEHICLE_TYPE_DATA
                  : MODEL_DEVICES_DATA
              ).map((row) => (
                <div key={row.name} className="flex items-center justify-between py-1 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: row.color }} />
                    <span className="text-slate-700 font-medium">{row.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {row.value.toLocaleString()} {row.percent ? `(${row.percent})` : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
