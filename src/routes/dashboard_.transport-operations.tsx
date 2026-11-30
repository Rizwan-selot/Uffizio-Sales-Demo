import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Ban,
  Bus,
  CalendarClock,
  CheckCircle2,
  Clock,
  Filter,
  Gauge,
  HelpCircle,
  Info,
  MessageSquareText,
  PlayCircle,
  RefreshCw,
  RotateCcw,
  Route as RouteIcon,
  School,
  ShieldAlert,
  TabletSmartphone,
  UserCheck,
  UserMinus,
  Users,
  X,
  XCircle,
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
  RegionKey,
  safePercent,
  TRANSPORT_OPS_DATASETS,
} from "@/components/dashboards/mock-transport-ops-data";

export const Route = createFileRoute("/dashboard_/transport-operations")({
  head: () => ({
    meta: [
      { title: "Transport Operations Overview | Uffizio SmartBus" },
      {
        name: "description",
        content:
          "FRS-ETSB-2137-001 SmartBus Transport Operations Overview Dashboard with 17 live operational widgets.",
      },
    ],
  }),
  component: TransportOperationsDashboardPage,
});

interface FormulaInfo {
  title: string;
  frIds: string;
  formula: string;
  notes: string;
}

function CircularGauge({
  percent,
  color,
  trackColor = "#e8eaed",
  size = 76,
  stroke = 8,
  label,
}: {
  percent: number;
  color: string;
  trackColor?: string;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const data = [
    { name: "Value", value: Math.max(0, percent) },
    { name: "Rest", value: Math.max(0, 100 - percent) },
  ];
  const inner = size / 2 - stroke;
  const outer = size / 2;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={inner}
            outerRadius={outer}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill={color} />
            <Cell fill={trackColor} />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[13px] font-bold leading-none text-[#222222]">
          {percent.toFixed(1)}%
        </span>
        {label && (
          <span className="text-[9px] text-[#8A8A8A] mt-0.5 leading-none">{label}</span>
        )}
      </div>
    </div>
  );
}

function TransportOperationsDashboardPage() {
  const [region, setRegion] = useState<RegionKey>("ALL");
  const [cycleDateRange, setCycleDateRange] = useState<"TODAY" | "WEEK" | "MONTH">("TODAY");
  const [filterBarOpen, setFilterBarOpen] = useState(true);
  const [formulaModal, setFormulaModal] = useState<FormulaInfo | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState("08:15 AM");

  const data = TRANSPORT_OPS_DATASETS[region];

  // Derived FRS calculations (all zero-safe per §5 Reliability)
  const calc = useMemo(() => {
    const pickupPct = safePercent(data.pickup.completed, data.pickup.planned);
    const dropPct = safePercent(data.drop.completed, data.drop.planned);

    const totalPlannedTrips = data.pickup.planned + data.drop.planned;
    const totalCompletedTrips = data.pickup.completed + data.drop.completed;
    const totalRunningTrips = data.pickup.active + data.drop.active;
    const totalMissedTrips = data.pickup.incomplete + data.drop.incomplete;
    const totalDelayedTrips = data.pickup.delayed + data.drop.delayed;
    const tripsLeft =
      data.pickup.notStarted +
      data.drop.notStarted +
      data.pickup.incomplete +
      data.drop.incomplete;
    const combinedPct = safePercent(totalCompletedTrips, totalPlannedTrips);

    const fleetUtilPct = safePercent(
      data.fleet.vehiclesCompletedOrPartial,
      data.fleet.vehiclesAssignedToTrips
    );
    const seatUtilPct = safePercent(
      data.seats.studentsOnboard,
      data.seats.assignedVehicleCapacity
    );

    const inactiveBuses = Math.max(0, data.buses.total - data.buses.active);
    const attendanceTotal = data.attendance.present + data.attendance.absent;
    const attendancePct = safePercent(data.attendance.present, attendanceTotal);

    const totalGender = data.studentEvents.male + data.studentEvents.female;
    const malePct = safePercent(data.studentEvents.male, totalGender);
    const femalePct = safePercent(data.studentEvents.female, totalGender);

    const cycleScale = cycleDateRange === "TODAY" ? 1 : cycleDateRange === "WEEK" ? 5 : 22;
    const scaledCycles = data.cycleGraph.map((c) => ({
      ...c,
      male: c.male * cycleScale,
      female: c.female * cycleScale,
    }));

    return {
      pickupPct,
      dropPct,
      totalPlannedTrips,
      totalCompletedTrips,
      totalRunningTrips,
      totalMissedTrips,
      totalDelayedTrips,
      tripsLeft,
      combinedPct,
      fleetUtilPct,
      seatUtilPct,
      inactiveBuses,
      attendancePct,
      malePct,
      femalePct,
      scaledCycles,
    };
  }, [data, cycleDateRange]);

  const handleRefresh = () => {
    const now = new Date();
    setLastRefreshed(
      now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  return (
    <div
      className="min-h-screen w-full pl-[86px] box-border bg-[#eceef2] text-[#222222]"
      style={{ fontFamily: '"Open Sans", "Open-Sans", sans-serif' }}
    >
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="transport-operations" />

      {/* Uffizio 4-Side 10px Outer Frame */}
      <div className="p-[10px] min-h-screen flex flex-col">
        <div className="bg-[#ffffff] border border-[#e5e5e5] shadow-[0px_1px_2px_#d2d2d2] flex-1 flex flex-col overflow-hidden">
          {/* Uffizio #234292 40px Top Header Bar */}
          <header className="h-[40px] bg-[#234292] text-[#ffffff] px-3.5 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <Gauge className="w-4 h-4 text-[#ffffff] shrink-0" />
              <h1 className="text-[15px] font-semibold tracking-[0.1px] truncate">
                SmartBus Dashboard — Transport Operations Overview
              </h1>
              <span className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold bg-[#1542b7] border border-white/20 rounded-[2px]">
                FRS-ETSB-2137-001
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden lg:inline text-[11px] text-white/80">
                Updated: {lastRefreshed}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                title="Refresh dashboard telemetry"
                className="w-7 h-7 flex items-center justify-center rounded-[4px] hover:bg-[#1542b7] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setFilterBarOpen((v) => !v)}
                title="Toggle operational filters"
                className={`w-7 h-7 flex items-center justify-center rounded-[4px] transition-colors cursor-pointer ${
                  filterBarOpen ? "bg-[#1542b7]" : "hover:bg-[#1542b7]"
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Uffizio Muted Filter Bar (#f5f5f5, 24px 0px-radius controls) */}
          {filterBarOpen && (
            <div className="bg-[#f5f5f5] border-b border-[#e5e5e5] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-1.5 text-[#4A4A4A] font-semibold">
                  <span>Region:</span>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as RegionKey)}
                    className="h-[24px] px-2 bg-[#ffffff] border border-[#cccccc] rounded-none text-[12px] text-[#000000] outline-none focus:border-[#234292]"
                  >
                    <option value="ALL">All Emirates (UAE)</option>
                    <option value="ABU_DHABI">Abu Dhabi</option>
                    <option value="DUBAI">Dubai</option>
                    <option value="SHARJAH">Sharjah</option>
                    <option value="NORTHERN">Northern Emirates</option>
                    <option value="ZERO_TEST">Zero-Data QA Check</option>
                  </select>
                </label>

                <div className="h-4 w-px bg-[#dddddd]" />

                <div className="flex items-center gap-1.5 text-[11px] text-[#4A4A4A]">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#ffffff] border border-[#dddddd] rounded-[2px]">
                    <span className="w-2 h-2 rounded-full bg-[#2e972e]" />
                    Completed / Running
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#ffffff] border border-[#dddddd] rounded-[2px]">
                    <span className="w-2 h-2 rounded-full bg-[#dbb239]" />
                    Delayed / Upcoming
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#ffffff] border border-[#dddddd] rounded-[2px]">
                    <span className="w-2 h-2 rounded-full bg-[#ff4545]" />
                    Fail / Missed
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {region === "ZERO_TEST" ? (
                  <button
                    type="button"
                    onClick={() => setRegion("ALL")}
                    className="h-[24px] px-2.5 bg-[#1542b7] text-white text-[11px] font-semibold rounded-[4px] hover:bg-[#234292] cursor-pointer"
                  >
                    Restore Live Mock Data
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRegion("ZERO_TEST")}
                    className="h-[24px] px-2.5 bg-[#ffffff] border border-[#cccccc] text-[#4A4A4A] text-[11px] font-semibold rounded-[4px] hover:bg-[#e8eaed] cursor-pointer"
                    title="Verify zero-division safety across all 17 widgets (FRS §5 Reliability)"
                  >
                    Simulate Zero Data
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Main Dashboard Grid Content */}
          <div className="p-3 bg-[#eceef2] flex-1 flex flex-col gap-2.5 overflow-y-auto">
            {/* =================================================================
                BAND 1: DOMAIN & DAILY OVERVIEW (5 Widgets: Schools, Students, Buses, Planned Trips, Attendance)
                ================================================================= */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-2.5">
              {/* Widget 4.2.12 — Schools */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <School className="w-4 h-4 text-[#234292]" />
                    <h2 className="text-[13px] font-semibold text-[#222222]">Schools</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Schools Widget",
                        frIds: "FR-DA-032 to FR-DA-035",
                        formula: "Total = Live + Not Live + No Transport",
                        notes: "Counts all school records configured in the ET SmartBus domain.",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                    title="View FRS logic"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between my-2">
                  <span className="text-[24px] font-bold text-[#222222] leading-none">
                    {data.schools.total.toLocaleString("en-US")}
                  </span>
                  <span className="text-[11px] font-semibold text-[#2e972e]">
                    {safePercent(data.schools.live, data.schools.total)}% Live
                  </span>
                </div>

                {/* Proportional 3-state bar */}
                <div className="w-full h-1.5 bg-[#e8eaed] rounded-[2px] overflow-hidden flex mb-2">
                  <div
                    style={{ width: `${safePercent(data.schools.live, data.schools.total)}%` }}
                    className="bg-[#2e972e] h-full"
                  />
                  <div
                    style={{ width: `${safePercent(data.schools.notLive, data.schools.total)}%` }}
                    className="bg-[#dbb239] h-full"
                  />
                  <div
                    style={{
                      width: `${safePercent(data.schools.noTransport, data.schools.total)}%`,
                    }}
                    className="bg-[#8A8A8A] h-full"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 text-center text-[10px]">
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] py-1">
                    <div className="font-bold text-[#2e972e] text-[12px]">{data.schools.live}</div>
                    <div className="text-[#4A4A4A]">Live</div>
                  </div>
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] py-1">
                    <div className="font-bold text-[#ce9a00] text-[12px]">
                      {data.schools.notLive}
                    </div>
                    <div className="text-[#4A4A4A]">Not Live</div>
                  </div>
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] py-1">
                    <div className="font-bold text-[#4A4A4A] text-[12px]">
                      {data.schools.noTransport}
                    </div>
                    <div className="text-[#4A4A4A]">No Transp.</div>
                  </div>
                </div>
              </section>

              {/* Widget 4.2.13 — Students */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#1542b7]" />
                    <h2 className="text-[13px] font-semibold text-[#222222]">Students</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Students Widget",
                        frIds: "FR-DA-036 to FR-DA-038",
                        formula: "Distinct students assigned to ≥1 Morning or Afternoon trip",
                        notes:
                          "Morning = distinct students on pick up trips; Afternoon = distinct students on drop trips.",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="my-2">
                  <div className="text-[24px] font-bold text-[#222222] leading-none">
                    {data.students.totalAssignedDistinct.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-[#8A8A8A] mt-0.5">
                    Distinct Students Assigned
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="bg-[#eef4ff] border border-[#d6e4ff] rounded-[2px] px-2 py-1.5">
                    <div className="text-[10px] text-[#4A4A4A] flex items-center gap-1">
                      <ArrowUpCircle className="w-3 h-3 text-[#1761D1]" />
                      Morning
                    </div>
                    <div className="text-[13px] font-bold text-[#1542b7] mt-0.5">
                      {data.students.morningDistinct.toLocaleString("en-US")}
                    </div>
                  </div>
                  <div className="bg-[#fff8e6] border border-[#f5e1a4] rounded-[2px] px-2 py-1.5">
                    <div className="text-[10px] text-[#4A4A4A] flex items-center gap-1">
                      <ArrowDownCircle className="w-3 h-3 text-[#ce9a00]" />
                      Afternoon
                    </div>
                    <div className="text-[13px] font-bold text-[#9a7300] mt-0.5">
                      {data.students.afternoonDistinct.toLocaleString("en-US")}
                    </div>
                  </div>
                </div>
              </section>

              {/* Widget 4.2.16 — Buses */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Bus className="w-4 h-4 text-[#234292]" />
                    <h2 className="text-[13px] font-semibold text-[#222222]">Buses</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Buses Widget",
                        frIds: "FR-DA-041 to FR-DA-045",
                        formula: "Inactive Buses = Total Buses − Active Buses",
                        notes:
                          "Active = running trip; Operated = distinct vehicles with ≥1 trip today; Unexecuted = Fail status.",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between my-1.5">
                  <span className="text-[24px] font-bold text-[#222222] leading-none">
                    {data.buses.total.toLocaleString("en-US")}
                  </span>
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-[#2e972e] text-white">
                    {data.buses.active.toLocaleString("en-US")} Active
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1 text-center text-[10px]">
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] py-1">
                    <div className="font-bold text-[#3535ff] text-[12px]">
                      {calc.inactiveBuses.toLocaleString("en-US")}
                    </div>
                    <div className="text-[#4A4A4A]">Inactive</div>
                  </div>
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] py-1">
                    <div className="font-bold text-[#27AE60] text-[12px]">
                      {data.buses.operated.toLocaleString("en-US")}
                    </div>
                    <div className="text-[#4A4A4A]">Operated</div>
                  </div>
                  <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] py-1">
                    <div className="font-bold text-[#ff4545] text-[12px]">
                      {data.buses.unexecuted.toLocaleString("en-US")}
                    </div>
                    <div className="text-[#4A4A4A]">Unexecuted</div>
                  </div>
                </div>
              </section>

              {/* Widget 4.1.17 — Planned Trips */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-[#1761D1]" />
                    <h2 className="text-[13px] font-semibold text-[#222222]">Planned Trips</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Planned Trips Widget",
                        frIds: "FR-DA-046 to FR-DA-052",
                        formula: "Total Planned = Morning Planned + Afternoon Planned",
                        notes:
                          "Tracks Running, Completed (Completed + Partially Completed), Missed (Fail), and Delayed trips.",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between my-1.5">
                  <span className="text-[24px] font-bold text-[#222222] leading-none">
                    {calc.totalPlannedTrips.toLocaleString("en-US")}
                  </span>
                  <span className="text-[10px] text-[#4A4A4A]">
                    AM <strong>{data.pickup.planned.toLocaleString("en-US")}</strong> · PM{" "}
                    <strong>{data.drop.planned.toLocaleString("en-US")}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1 text-center text-[10px]">
                  <div className="bg-[#eef8ee] border border-[#cde8cd] rounded-[2px] py-1">
                    <div className="font-bold text-[#2e972e] text-[11px]">
                      {calc.totalRunningTrips}
                    </div>
                    <div className="text-[#4A4A4A]">Run</div>
                  </div>
                  <div className="bg-[#edf7f1] border border-[#c7e9d4] rounded-[2px] py-1">
                    <div className="font-bold text-[#27AE60] text-[11px]">
                      {calc.totalCompletedTrips.toLocaleString("en-US")}
                    </div>
                    <div className="text-[#4A4A4A]">Done</div>
                  </div>
                  <div className="bg-[#fff7e0] border border-[#f2dc9b] rounded-[2px] py-1">
                    <div className="font-bold text-[#ce9a00] text-[11px]">
                      {calc.totalDelayedTrips}
                    </div>
                    <div className="text-[#4A4A4A]">Delay</div>
                  </div>
                  <div className="bg-[#ffefef] border border-[#f8caca] rounded-[2px] py-1">
                    <div className="font-bold text-[#ff4545] text-[11px]">
                      {calc.totalMissedTrips}
                    </div>
                    <div className="text-[#4A4A4A]">Miss</div>
                  </div>
                </div>
              </section>

              {/* Widget 4.2.14 — Attendance */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-[#27AE60]" />
                    <h2 className="text-[13px] font-semibold text-[#222222]">Attendance</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Attendance Widget",
                        frIds: "FR-DA-039",
                        formula: "Attendance Rate = Present / (Present + Absent) × 100",
                        notes: "Displays daily Present and Absent student counts across active trips.",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 mt-1.5">
                  <CircularGauge
                    percent={calc.attendancePct}
                    color="#27AE60"
                    size={72}
                    stroke={7}
                    label="Present"
                  />
                  <div className="flex-1 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between bg-[#edf7f1] border border-[#cde8d6] rounded-[2px] px-2 py-1">
                      <span className="text-[#4A4A4A]">Present</span>
                      <span className="font-bold text-[#27AE60]">
                        {data.attendance.present.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between bg-[#ffefef] border border-[#f8caca] rounded-[2px] px-2 py-1">
                      <span className="text-[#4A4A4A]">Absent</span>
                      <span className="font-bold text-[#ff4545]">
                        {data.attendance.absent.toLocaleString("en-US")}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* =================================================================
                BAND 2: CORE TRIP EXECUTION CENTER (Pick Up Trips, Combined Trips, Drop Trips)
                ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
              {/* Widget 4.2.1 — Pick Up Trips */}
              <section className="lg:col-span-4 bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-[3px] bg-[#1761D1] text-white flex items-center justify-center">
                      <ArrowUpCircle className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-[14px] font-semibold text-[#222222] leading-tight">
                        Pick Up Trips
                      </h2>
                      <span className="text-[10px] text-[#8A8A8A]">Morning Shift Execution</span>
                    </div>
                  </div>
                  <span className="text-[12px] font-bold text-[#234292] bg-[#eef4ff] border border-[#d6e4ff] px-2 py-0.5 rounded-[2px]">
                    {data.pickup.planned.toLocaleString("en-US")} Planned
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-3">
                  <CircularGauge
                    percent={calc.pickupPct}
                    color="#1761D1"
                    size={84}
                    stroke={8}
                    label="Complete"
                  />
                  <div className="flex-1 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] p-2">
                      <div className="text-[10px] text-[#8A8A8A]">Completed</div>
                      <div className="text-[16px] font-bold text-[#27AE60] leading-tight mt-0.5">
                        {data.pickup.completed.toLocaleString("en-US")}
                      </div>
                    </div>
                    <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] p-2">
                      <div className="text-[10px] text-[#8A8A8A]">Active (Running)</div>
                      <div className="text-[16px] font-bold text-[#2e972e] leading-tight mt-0.5">
                        {data.pickup.active.toLocaleString("en-US")}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#fff8e6] border border-[#f2dc9b] rounded-[2px]">
                    <span className="text-[#4A4A4A] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#ce9a00]" />
                      Delayed
                    </span>
                    <strong className="text-[#9a7300]">{data.pickup.delayed}</strong>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#eef5ff] border border-[#cfe0ff] rounded-[2px]">
                    <span className="text-[#4A4A4A] flex items-center gap-1">
                      <PlayCircle className="w-3 h-3 text-[#009AF0]" />
                      Not Started
                    </span>
                    <strong className="text-[#1542b7]">{data.pickup.notStarted}</strong>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#ffefef] border border-[#f8caca] rounded-[2px]">
                    <span className="text-[#4A4A4A] flex items-center gap-1">
                      <XCircle className="w-3 h-3 text-[#ff4545]" />
                      Incomplete
                    </span>
                    <strong className="text-[#ff4545]">{data.pickup.incomplete}</strong>
                  </div>
                </div>
              </section>

              {/* Widget 4.2.3 — Combined Trips (Centerpiece Progress Card) */}
              <section className="lg:col-span-4 bg-[#ffffff] border border-[#234292]/30 rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between relative overflow-hidden">
                <div className="h-1 bg-[#234292] absolute top-0 left-0 right-0" />
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#234292] leading-tight">
                      Combined Trips Progress
                    </h2>
                    <span className="text-[10px] text-[#8A8A8A]">
                      All Pick Up &amp; Drop Trips ({calc.totalPlannedTrips.toLocaleString("en-US")} Total)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Combined Trips Widget",
                        frIds: "FR-DA-015 to FR-DA-017",
                        formula:
                          "Completion % = Completed Trips / Total Trips × 100 | Trips Left = Upcoming + Fail",
                        notes:
                          "Combines Completed and Partially Completed trips across both Morning and Afternoon shifts.",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-around my-1.5">
                  <CircularGauge
                    percent={calc.combinedPct}
                    color="#234292"
                    trackColor="#dfe5f2"
                    size={104}
                    stroke={11}
                    label="Completed"
                  />
                  <div className="space-y-2.5 min-w-[140px]">
                    <div className="border-l-[3px] border-[#27AE60] pl-2.5">
                      <div className="text-[10px] text-[#8A8A8A] uppercase font-semibold">
                        Total Completed
                      </div>
                      <div className="text-[19px] font-bold text-[#222222] leading-tight">
                        {calc.totalCompletedTrips.toLocaleString("en-US")}
                      </div>
                    </div>
                    <div className="border-l-[3px] border-[#dbb239] pl-2.5">
                      <div className="text-[10px] text-[#8A8A8A] uppercase font-semibold">
                        Trips Left
                      </div>
                      <div className="text-[19px] font-bold text-[#222222] leading-tight">
                        {calc.tripsLeft.toLocaleString("en-US")}
                      </div>
                      <div className="text-[10px] text-[#8A8A8A]">Upcoming + Fail</div>
                    </div>
                  </div>
                </div>

                {/* Split bar comparing AM vs PM completion */}
                <div className="pt-2 border-t border-[#eeeeee] flex items-center justify-between text-[11px]">
                  <span className="text-[#4A4A4A]">
                    Pick Up: <strong className="text-[#1761D1]">{calc.pickupPct}%</strong>
                  </span>
                  <span className="text-[#4A4A4A]">
                    Drop: <strong className="text-[#27AE60]">{calc.dropPct}%</strong>
                  </span>
                </div>
              </section>

              {/* Widget 4.2.2 — Drop Trips */}
              <section className="lg:col-span-4 bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-[3px] bg-[#27AE60] text-white flex items-center justify-center">
                      <ArrowDownCircle className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-[14px] font-semibold text-[#222222] leading-tight">
                        Drop Trips
                      </h2>
                      <span className="text-[10px] text-[#8A8A8A]">Afternoon Shift Execution</span>
                    </div>
                  </div>
                  <span className="text-[12px] font-bold text-[#27AE60] bg-[#edf7f1] border border-[#c7e9d4] px-2 py-0.5 rounded-[2px]">
                    {data.drop.planned.toLocaleString("en-US")} Planned
                  </span>
                </div>

                <div className="flex items-center gap-4 mb-3">
                  <CircularGauge
                    percent={calc.dropPct}
                    color="#27AE60"
                    size={84}
                    stroke={8}
                    label="Complete"
                  />
                  <div className="flex-1 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] p-2">
                      <div className="text-[10px] text-[#8A8A8A]">Completed</div>
                      <div className="text-[16px] font-bold text-[#27AE60] leading-tight mt-0.5">
                        {data.drop.completed.toLocaleString("en-US")}
                      </div>
                    </div>
                    <div className="bg-[#f5f5f5] border border-[#e5e5e5] rounded-[2px] p-2">
                      <div className="text-[10px] text-[#8A8A8A]">Active (Running)</div>
                      <div className="text-[16px] font-bold text-[#2e972e] leading-tight mt-0.5">
                        {data.drop.active.toLocaleString("en-US")}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#fff8e6] border border-[#f2dc9b] rounded-[2px]">
                    <span className="text-[#4A4A4A] flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#ce9a00]" />
                      Delayed
                    </span>
                    <strong className="text-[#9a7300]">{data.drop.delayed}</strong>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#eef5ff] border border-[#cfe0ff] rounded-[2px]">
                    <span className="text-[#4A4A4A] flex items-center gap-1">
                      <PlayCircle className="w-3 h-3 text-[#009AF0]" />
                      Not Started
                    </span>
                    <strong className="text-[#1542b7]">
                      {data.drop.notStarted.toLocaleString("en-US")}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1.5 bg-[#ffefef] border border-[#f8caca] rounded-[2px]">
                    <span className="text-[#4A4A4A] flex items-center gap-1">
                      <XCircle className="w-3 h-3 text-[#ff4545]" />
                      Incomplete
                    </span>
                    <strong className="text-[#ff4545]">{data.drop.incomplete}</strong>
                  </div>
                </div>
              </section>
            </div>

            {/* =================================================================
                BAND 3: FLEET PERFORMANCE, TELEMATICS & ALERTS (7 Widgets)
                Fleet Utilization, Seat Utilized, Total KM, Average Speed,
                Object Alert, Tablet Messages, Cancelled Trips (Pending ET)
                ================================================================= */}
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-2.5">
              {/* Widget 4.2.7 — Fleet Utilization */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[12px] font-semibold text-[#222222]">Fleet Utilization</h3>
                  <Info
                    className="w-3.5 h-3.5 text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                    onClick={() =>
                      setFormulaModal({
                        title: "Fleet Utilization Widget",
                        frIds: "FR-DA-027",
                        formula:
                          "Vehicles with Completed/Partial Trips ÷ Vehicles Assigned to Trips × 100",
                        notes: "Excludes vehicles not assigned to any trip.",
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-center my-1">
                  <CircularGauge percent={calc.fleetUtilPct} color="#1542b7" size={68} stroke={7} />
                </div>
                <div className="text-center text-[10px] text-[#8A8A8A]">
                  {data.fleet.vehiclesCompletedOrPartial.toLocaleString("en-US")} /{" "}
                  {data.fleet.vehiclesAssignedToTrips.toLocaleString("en-US")} assigned
                </div>
              </section>

              {/* Widget 4.2.8 — Seat Utilized */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-[12px] font-semibold text-[#222222]">Seat Utilized</h3>
                  <Info
                    className="w-3.5 h-3.5 text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                    onClick={() =>
                      setFormulaModal({
                        title: "Seat Utilized Widget",
                        frIds: "FR-DA-028",
                        formula: "Students Onboard ÷ Assigned Vehicle Student Capacity × 100",
                        notes: "Measures live seat occupancy across active assigned buses.",
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-center my-1">
                  <CircularGauge percent={calc.seatUtilPct} color="#2e972e" size={68} stroke={7} />
                </div>
                <div className="text-center text-[10px] text-[#8A8A8A]">
                  {data.seats.studentsOnboard.toLocaleString("en-US")} /{" "}
                  {data.seats.assignedVehicleCapacity.toLocaleString("en-US")} seats
                </div>
              </section>

              {/* Widget 4.2.9 — Total KM */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold text-[#222222]">Total KM</h3>
                  <RouteIcon className="w-4 h-4 text-[#009AF0]" />
                </div>
                <div className="my-auto py-2">
                  <div className="text-[21px] font-bold text-[#222222] leading-tight">
                    {data.distanceKm.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] font-semibold text-[#009AF0]">Kilometers</div>
                </div>
                <div className="text-[10px] text-[#8A8A8A] border-t border-[#eeeeee] pt-1.5">
                  All trip distance today
                </div>
              </section>

              {/* Widget 4.2.10 — Average Speed */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold text-[#222222]">Average Speed</h3>
                  <Gauge className="w-4 h-4 text-[#1761D1]" />
                </div>
                <div className="my-auto py-2">
                  <div className="text-[21px] font-bold text-[#222222] leading-tight">
                    {data.avgSpeedKmh.toFixed(1)}
                  </div>
                  <div className="text-[11px] font-semibold text-[#1761D1]">km/h</div>
                </div>
                <div className="text-[10px] text-[#8A8A8A] border-t border-[#eeeeee] pt-1.5">
                  Completed &amp; partial trips
                </div>
              </section>

              {/* Widget 4.2.5 — Object Alert */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold text-[#222222]">Object Alert</h3>
                  <ShieldAlert className="w-4 h-4 text-[#ff4545]" />
                </div>
                <div className="my-auto py-1">
                  <div className="text-[21px] font-bold text-[#ff4545] leading-tight">
                    {data.objectAlerts.total.toLocaleString("en-US")}
                  </div>
                  <div className="text-[10px] text-[#8A8A8A]">Telematics &amp; IoT Today</div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#4A4A4A] border-t border-[#eeeeee] pt-1.5">
                  <span>Speed: <strong>{data.objectAlerts.overspeed.toLocaleString("en-US")}</strong></span>
                  <span>SOS: <strong className="text-[#ff4545]">{data.objectAlerts.sos}</strong></span>
                </div>
              </section>

              {/* Widget 4.2.6 — Tablet Messages */}
              <section className="bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold text-[#222222]">Tablet Messages</h3>
                  <TabletSmartphone className="w-4 h-4 text-[#234292]" />
                </div>
                <div className="my-auto py-1">
                  <div className="text-[21px] font-bold text-[#234292] leading-tight">
                    {data.tabletMessages.nannyToday.toLocaleString("en-US")}
                  </div>
                  <div className="text-[10px] text-[#8A8A8A]">Nanny Messages Today</div>
                </div>
                <div className="flex items-center justify-between text-[10px] text-[#4A4A4A] border-t border-[#eeeeee] pt-1.5">
                  <span>All Nannies:</span>
                  <strong>{data.tabletMessages.allNanniesDay.toLocaleString("en-US")}</strong>
                </div>
              </section>

              {/* Widget 4.2.15 — Cancelled Trips (Pending ET Confirmation per FRS §2.2 & §9.2) */}
              <section className="bg-[#fafafa] border border-dashed border-[#cccccc] rounded-[4px] p-3 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <h3 className="text-[12px] font-semibold text-[#4A4A4A]">Cancelled Trips</h3>
                  <Ban className="w-4 h-4 text-[#8A8A8A]" />
                </div>
                <div className="my-auto py-1">
                  <div className="text-[21px] font-bold text-[#8A8A8A] leading-tight">0</div>
                  <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 text-[9px] font-semibold bg-[#fff8e6] text-[#9a7300] border border-[#f2dc9b] rounded-[2px]">
                    <HelpCircle className="w-2.5 h-2.5" />
                    Pending ET Logic
                  </span>
                </div>
                <div className="text-[10px] text-[#8A8A8A] border-t border-[#e5e5e5] pt-1.5">
                  FR-DA-040 · Awaiting ET
                </div>
              </section>
            </div>

            {/* =================================================================
                BAND 4: STUDENT INTELLIGENCE (Student Events + Transported Students by Cycle Graph)
                ================================================================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
              {/* Widget 4.2.4 — Student Events */}
              <section className="lg:col-span-5 bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#234292]" />
                    <h2 className="text-[14px] font-semibold text-[#222222]">Student Events</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFormulaModal({
                        title: "Student Events Widget",
                        frIds: "FR-DA-018 to FR-DA-023",
                        formula:
                          "Gender Split (Male / Female) + On Board, Off Board, Absent & Attendance Reset counts",
                        notes:
                          "FR-DA-023 (Student Message Information) is reserved pending ET confirmation (Open Question #1).",
                      })
                    }
                    className="text-[#8A8A8A] hover:text-[#234292] cursor-pointer"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Gender Distribution Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-semibold text-[#1542b7]">
                      Male: {data.studentEvents.male.toLocaleString("en-US")} ({calc.malePct}%)
                    </span>
                    <span className="font-semibold text-[#c2185b]">
                      Female: {data.studentEvents.female.toLocaleString("en-US")} ({calc.femalePct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#e8eaed] rounded-[2px] overflow-hidden flex">
                    <div
                      style={{ width: `${calc.malePct}%` }}
                      className="bg-[#1761D1] h-full transition-all"
                    />
                    <div
                      style={{ width: `${calc.femalePct}%` }}
                      className="bg-[#d81b60] h-full transition-all"
                    />
                  </div>
                </div>

                {/* 4 Operational Student Status Tiles */}
                <div className="grid grid-cols-2 gap-2 mb-2.5">
                  <div className="bg-[#edf7f1] border border-[#c7e9d4] rounded-[3px] p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-[#4A4A4A]">Picked Up (On Board)</div>
                      <div className="text-[17px] font-bold text-[#27AE60] leading-tight mt-0.5">
                        {data.studentEvents.pickedUp.toLocaleString("en-US")}
                      </div>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-[#27AE60]" />
                  </div>

                  <div className="bg-[#eef4ff] border border-[#d6e4ff] rounded-[3px] p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-[#4A4A4A]">Disembarked (Off Board)</div>
                      <div className="text-[17px] font-bold text-[#1542b7] leading-tight mt-0.5">
                        {data.studentEvents.disembarked.toLocaleString("en-US")}
                      </div>
                    </div>
                    <ArrowDownCircle className="w-5 h-5 text-[#1542b7]" />
                  </div>

                  <div className="bg-[#ffefef] border border-[#f8caca] rounded-[3px] p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-[#4A4A4A]">Did Not Appear (Absent)</div>
                      <div className="text-[17px] font-bold text-[#ff4545] leading-tight mt-0.5">
                        {data.studentEvents.absent.toLocaleString("en-US")}
                      </div>
                    </div>
                    <UserMinus className="w-5 h-5 text-[#ff4545]" />
                  </div>

                  <div className="bg-[#fff8e6] border border-[#f2dc9b] rounded-[3px] p-2.5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-[#4A4A4A]">Attendance Reset</div>
                      <div className="text-[17px] font-bold text-[#ce9a00] leading-tight mt-0.5">
                        {data.studentEvents.attendanceReset.toLocaleString("en-US")}
                      </div>
                    </div>
                    <RotateCcw className="w-5 h-5 text-[#ce9a00]" />
                  </div>
                </div>

                {/* FR-DA-023 Pending ET Slot */}
                <div className="bg-[#f5f5f5] border border-dashed border-[#cccccc] rounded-[2px] px-2.5 py-1.5 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-[#4A4A4A]">
                    <MessageSquareText className="w-3.5 h-3.5 text-[#8A8A8A]" />
                    Student Message Info (FR-DA-023)
                  </span>
                  <span className="text-[10px] font-semibold text-[#9a7300] bg-[#fff8e6] border border-[#f2dc9b] px-1.5 py-0.5 rounded-[2px]">
                    Pending ET Confirmation
                  </span>
                </div>
              </section>

              {/* Widget 4.2.11 — Transported Students by Cycle Graph */}
              <section className="lg:col-span-7 bg-[#ffffff] border border-[#e5e5e5] rounded-[4px] shadow-[0px_1px_2px_#d2d2d2] p-3.5 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eeeeee] pb-2 mb-2">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#222222] leading-tight">
                      Transported Students by Cycle
                    </h2>
                    <span className="text-[10px] text-[#8A8A8A]">
                      FR-DA-031 · Male vs Female transported students across school cycles
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-3 text-[11px] mr-1">
                      <span className="flex items-center gap-1 text-[#4A4A4A]">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-[#1761D1]" />
                        Male
                      </span>
                      <span className="flex items-center gap-1 text-[#4A4A4A]">
                        <span className="w-2.5 h-2.5 rounded-[2px] bg-[#d81b60]" />
                        Female
                      </span>
                    </div>
                    <select
                      value={cycleDateRange}
                      onChange={(e) =>
                        setCycleDateRange(e.target.value as "TODAY" | "WEEK" | "MONTH")
                      }
                      className="h-[24px] px-2 bg-[#ffffff] border border-[#cccccc] rounded-none text-[11px] text-[#222222] outline-none"
                    >
                      <option value="TODAY">Today</option>
                      <option value="WEEK">Last 5 Days</option>
                      <option value="MONTH">This Month</option>
                    </select>
                  </div>
                </div>

                <div className="h-[215px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={calc.scaledCycles}
                      margin={{ top: 10, right: 14, left: 0, bottom: 4 }}
                      barGap={6}
                    >
                      <CartesianGrid stroke="#e8eaed" vertical={false} />
                      <XAxis
                        dataKey="cycle"
                        interval={0}
                        tick={{ fill: "#4A4A4A", fontSize: 11, fontWeight: 600 }}
                        axisLine={{ stroke: "#cccccc" }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: "#8A8A8A", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          `${value.toLocaleString("en-US")} Students`,
                          name === "male" ? "Male" : "Female",
                        ]}
                        contentStyle={{
                          fontSize: 11,
                          borderRadius: 4,
                          borderColor: "#dddddd",
                          boxShadow: "0 2px 10px rgba(0,0,0,0.12)",
                        }}
                      />
                      <Bar dataKey="male" name="male" fill="#1761D1" radius={[3, 3, 0, 0]} maxBarSize={38} />
                      <Bar dataKey="female" name="female" fill="#d81b60" radius={[3, 3, 0, 0]} maxBarSize={38} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* Uffizio #234192 Modal for FRS Formula & Audit Inspection */}
      {formulaModal && (
        <div
          className="fixed inset-0 z-[2000] bg-black/45 flex items-center justify-center p-4"
          onClick={() => setFormulaModal(null)}
        >
          <div
            className="bg-[#ffffff] border border-[#cccccc] shadow-[0_2px_10px_rgba(0,0,0,0.25)] w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[38px] bg-[#234192] text-white px-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-[13px] font-semibold">{formulaModal.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setFormulaModal(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2.5 text-[12px] text-[#222222]">
              <div>
                <span className="text-[#8A8A8A] font-semibold">Requirement IDs: </span>
                <span className="font-bold text-[#234292]">{formulaModal.frIds}</span>
              </div>
              <div className="bg-[#f5f5f5] border border-[#e5e5e5] p-2.5 rounded-[2px] font-mono text-[11px] text-[#111111]">
                {formulaModal.formula}
              </div>
              <p className="text-[#4A4A4A] leading-relaxed">{formulaModal.notes}</p>
            </div>
            <div className="px-4 py-2.5 bg-[#f5f5f5] border-t border-[#e5e5e5] flex justify-end">
              <button
                type="button"
                onClick={() => setFormulaModal(null)}
                className="px-4 py-1.5 bg-[#234192] hover:bg-[#1d3678] text-white text-[12px] font-semibold rounded-[4px] cursor-pointer"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
