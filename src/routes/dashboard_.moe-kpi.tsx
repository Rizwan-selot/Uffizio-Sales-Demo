import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  AlertCircle,
  Bus,
  CheckCircle2,
  Clock,
  Filter,
  Gauge,
  MapPin,
  Maximize2,
  Route as RouteIcon,
  School,
  Search,
  ShieldCheck,
  UserCheck,
  UserRound,
  Wrench,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import {
  MOE_FLEET_UTILIZATION,
  MOE_KG_TIMING_BUCKETS,
  MOE_TIMING_BUCKETS,
  MOE_TRIP_STATUS_ROWS,
} from "@/components/dashboards/mock-dashboards-data";

export const Route = createFileRoute("/dashboard_/moe-kpi")({
  head: () => ({
    meta: [
      { title: "MOE KPI Dashboard | Uffizio ET SmartBus" },
      { name: "description", content: "Ministry of Education KPI Dashboard for ET SmartBus fleet and student operations." },
    ],
  }),
  component: MoeKpiDashboardPage,
});

function MoeKpiDashboardPage() {
  const [dateFilterOpen, setDateFilterOpen] = useState(false);
  const [selectedEmirate, setSelectedEmirate] = useState("All Emirates");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const completedStatsRing = [
    { name: "On Time", value: 38, color: "#16a34a" },
    { name: "Delayed", value: 24, color: "#ef4444" },
    { name: "Early", value: 38, color: "#facc15" },
  ];

  const renderUtilIcon = (icon: string, color: string) => {
    const props = { className: "w-4 h-4", style: { color } };
    switch (icon) {
      case "injury":
        return <AlertCircle {...props} />;
      case "shield":
        return <ShieldCheck {...props} />;
      case "wrench":
        return <Wrench {...props} />;
      case "route":
        return <RouteIcon {...props} />;
      case "pin":
        return <MapPin {...props} />;
      case "clock":
        return <Clock {...props} />;
      case "gauge":
        return <Gauge {...props} />;
      default:
        return <Bus {...props} />;
    }
  };

  return (
    <div className="et-dash-shell is-dark">
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="moe-kpi" />

      <div className="et-dash-main">
        {/* Top Dark Header */}
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">MOE KPI Dashboard</span>
          <div className="et-dash-topbar-actions">
            {searchOpen && (
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded px-2 py-0.5">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search KPI..."
                  className="bg-transparent text-xs text-slate-100 placeholder-slate-400 outline-none w-32"
                />
                <button type="button" onClick={() => { setSearchText(""); setSearchOpen(false); }}>
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
                </button>
              </div>
            )}
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Search"
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Filter"
              onClick={() => setDateFilterOpen((v) => !v)}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        {dateFilterOpen && (
          <div className="bg-[#161c2a] border border-[#263147] rounded-md px-3 py-2 flex items-center gap-3 text-xs text-slate-300">
            <span className="font-semibold text-slate-200">Region:</span>
            <select
              value={selectedEmirate}
              onChange={(e) => setSelectedEmirate(e.target.value)}
              className="bg-[#0f1420] border border-slate-700 rounded px-2 py-1 text-xs text-slate-100"
            >
              <option>All Emirates</option>
              <option>Abu Dhabi</option>
              <option>Dubai</option>
              <option>Sharjah</option>
              <option>Ajman &amp; RAK</option>
            </select>
            <span className="text-slate-500">Live KPI snapshot ({selectedEmirate})</span>
          </div>
        )}

        {/* TOP KPI STRIP (4 Gradient-Tinted Dark Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          {/* Schools */}
          <div className="rounded-lg border border-teal-500/25 bg-gradient-to-r from-[#13242b] to-[#131b26] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Schools</div>
              <div className="text-[24px] font-bold text-white mt-0.5">600</div>
            </div>
            <div className="w-11 h-11 rounded-lg border border-teal-500/35 bg-teal-500/10 flex items-center justify-center text-teal-400">
              <School className="w-5 h-5" />
            </div>
          </div>

          {/* Drivers */}
          <div className="rounded-lg border border-emerald-500/25 bg-gradient-to-r from-[#132620] to-[#131b26] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Drivers</div>
              <div className="text-[24px] font-bold text-white mt-0.5">14,950</div>
            </div>
            <div className="w-11 h-11 rounded-lg border border-emerald-500/35 bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Gauge className="w-5 h-5" />
            </div>
          </div>

          {/* Supervisors */}
          <div className="rounded-lg border border-fuchsia-500/25 bg-gradient-to-r from-[#231630] to-[#151a27] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Supervisors</div>
              <div className="text-[24px] font-bold text-white mt-0.5">9,076</div>
            </div>
            <div className="w-11 h-11 rounded-lg border border-fuchsia-500/35 bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>

          {/* Buses */}
          <div className="rounded-lg border border-sky-500/25 bg-gradient-to-r from-[#131f33] to-[#141a27] px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Buses</div>
              <div className="text-[24px] font-bold text-white mt-0.5">10,519</div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right text-[10px] leading-relaxed text-slate-300">
                <div>
                  Single: <span className="font-semibold text-white">71 - 0.67%</span>
                </div>
                <div>
                  Double: <span className="font-semibold text-white">391 - 3.72%</span>
                </div>
                <div>
                  Triple: <span className="font-semibold text-white">810 - 7.70%</span>
                </div>
              </div>
              <div className="w-11 h-11 rounded-lg border border-sky-500/35 bg-sky-500/10 flex items-center justify-center text-sky-400">
                <Bus className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE ROW: 3 Equal Dark Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          {/* Card 1: Trip Status Summary List */}
          <section className="rounded-lg bg-[#161c2a] border border-[#242e42] p-3.5 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[13px] font-semibold text-slate-100">Trip Summary</h2>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="flex flex-col divide-y divide-slate-800/80 flex-1 justify-between">
              {MOE_TRIP_STATUS_ROWS.map((row) => (
                <div key={row.id} className="flex items-center justify-between py-2 text-[12px]">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-6 h-6 rounded-md flex items-center justify-center"
                      style={{ backgroundColor: row.iconBg, color: row.iconColor }}
                    >
                      {row.kind === "activity" ? (
                        <Activity className="w-3.5 h-3.5" />
                      ) : row.kind === "completed" || row.kind === "ontime" ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <span className="text-slate-300">{row.label}</span>
                  </div>
                  <span className="font-bold text-slate-100">{row.count}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Card 2: Trip Timing Analysis */}
          <section className="rounded-lg bg-[#161c2a] border border-[#242e42] p-3.5 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[13px] font-semibold text-slate-100">Trip Timing Analysis</h2>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="h-[225px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOE_TIMING_BUCKETS} margin={{ top: 10, right: 8, left: -24, bottom: 8 }}>
                  <CartesianGrid stroke="#252f44" vertical={false} />
                  <XAxis
                    dataKey="label"
                    interval={0}
                    tick={{ fill: "#8b98b0", fontSize: 9.5 }}
                    axisLine={{ stroke: "#2b364d" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 10]}
                    ticks={[0, 2, 4, 6, 8, 10]}
                    tick={{ fill: "#8b98b0", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f1522", borderColor: "#2c3852", fontSize: 11 }}
                  />
                  <Bar dataKey="count" radius={[3, 3, 0, 0]}>
                    {MOE_TIMING_BUCKETS.map((b) => (
                      <Cell key={b.label} fill={b.dotColor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-5 gap-1.5 mt-2">
              {MOE_TIMING_BUCKETS.map((bucket) => (
                <div
                  key={bucket.label}
                  className="bg-[#111622] border border-[#222b3e] rounded-md py-2 px-1 flex flex-col items-center text-center"
                >
                  <span
                    className="w-2 h-2 rounded-xs mb-1"
                    style={{ backgroundColor: bucket.dotColor }}
                  />
                  <span className="text-[13px] font-bold text-white leading-tight">{bucket.count}</span>
                  <span className="text-[9px] text-slate-400 mt-0.5 leading-tight">{bucket.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Card 3: Student Summary */}
          <section className="rounded-lg bg-[#161c2a] border border-[#242e42] p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-slate-100">Student Summary</h2>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            </div>

            <div className="rounded-md bg-[#111622] border border-[#222b3e] py-3.5 text-center">
              <div className="text-[11px] text-slate-400">Total Assigned Students</div>
              <div className="text-[22px] font-bold text-white mt-0.5">0</div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 flex-1">
              {/* Male */}
              <div className="rounded-md bg-[#111622] border border-[#222b3e] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center">
                      <UserRound className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[12px] font-semibold text-slate-100">Male</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-sky-500 text-white text-[10px] font-bold">
                    0
                  </span>
                </div>
                <div className="space-y-3 mt-4 text-[11px]">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>On Board</span>
                    <span className="font-bold text-white">0</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Disembarked</span>
                    <span className="font-bold text-white">0</span>
                  </div>
                </div>
              </div>

              {/* Female */}
              <div className="rounded-md bg-[#111622] border border-[#222b3e] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-6 h-6 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center">
                      <UserRound className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[12px] font-semibold text-slate-100">Female</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-pink-600 text-white text-[10px] font-bold">
                    0
                  </span>
                </div>
                <div className="space-y-3 mt-4 text-[11px]">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>On Board</span>
                    <span className="font-bold text-white">0</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Disembarked</span>
                    <span className="font-bold text-white">0</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div className="rounded-md bg-[#111622] border border-[#222b3e] py-2 text-center">
                <div className="text-[10px] text-slate-400">On Board</div>
                <div className="text-[13px] font-bold text-white mt-0.5">0</div>
              </div>
              <div className="rounded-md bg-[#111622] border border-[#222b3e] py-2 text-center">
                <div className="text-[10px] text-slate-400">Disembarked</div>
                <div className="text-[13px] font-bold text-white mt-0.5">0</div>
              </div>
              <div className="rounded-md bg-[#1da1f2] py-2 text-center text-white">
                <div className="text-[10px] font-medium">Male %</div>
                <div className="text-[13px] font-bold mt-0.5">0</div>
              </div>
              <div className="rounded-md bg-[#e91e63] py-2 text-center text-white">
                <div className="text-[10px] font-medium">Female %</div>
                <div className="text-[13px] font-bold mt-0.5">0</div>
              </div>
            </div>
          </section>
        </div>

        {/* BOTTOM ROW: 3 Equal Dark Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
          {/* Card 1: Fleet Utilization Overview */}
          <section className="rounded-lg bg-[#161c2a] border border-[#242e42] p-3.5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[13px] font-semibold text-slate-100">Fleet Utilization Overview</h2>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 flex-1">
              {MOE_FLEET_UTILIZATION.map((item) => (
                <div
                  key={item.label}
                  className="rounded-md bg-[#111622] border border-[#222b3e] p-3 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-md bg-[#1a2234] flex items-center justify-center shrink-0">
                    {renderUtilIcon(item.icon, item.color)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-white leading-tight truncate">
                      {item.value}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-0.5">{item.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Card 2: Completed Trip Statistics */}
          <section className="rounded-lg bg-[#161c2a] border border-[#242e42] p-3.5 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[13px] font-semibold text-slate-100">Completed Trip Statistics</h2>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="flex items-center justify-between flex-1 px-2">
              <div className="flex flex-col gap-3 text-[11px] text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#16a34a]" />
                  <span>On Time (0)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#ef4444]" />
                  <span>Delayed (0)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#facc15]" />
                  <span>Early (0)</span>
                </div>
              </div>
              <div className="w-[210px] h-[210px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={completedStatsRing}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={92}
                      startAngle={90}
                      endAngle={-270}
                      stroke="#161c2a"
                      strokeWidth={3}
                    >
                      {completedStatsRing.map((seg) => (
                        <Cell key={seg.name} fill={seg.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f1522", borderColor: "#2c3852", fontSize: 11 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Card 3: KG Students Trip Timing */}
          <section className="rounded-lg bg-[#161c2a] border border-[#242e42] p-3.5 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-[13px] font-semibold text-slate-100">KG Students Trip Timing</h2>
              <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="h-[225px] w-full mt-auto">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOE_KG_TIMING_BUCKETS} margin={{ top: 10, right: 12, left: -24, bottom: 8 }}>
                  <CartesianGrid stroke="#252f44" vertical={false} />
                  <XAxis
                    dataKey="label"
                    interval={0}
                    tick={{ fill: "#8b98b0", fontSize: 9.5 }}
                    axisLine={{ stroke: "#2b364d" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 10]}
                    ticks={[0, 2, 4, 6, 8, 10]}
                    tick={{ fill: "#8b98b0", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f1522", borderColor: "#2c3852", fontSize: 11 }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
