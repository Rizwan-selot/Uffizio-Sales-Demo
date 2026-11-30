import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Bell,
  Bus,
  CalendarClock,
  CheckCircle2,
  FileText,
  Gauge,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  PieChart,
  RefreshCw,
  RotateCcw,
  Route as RouteIcon,
  School,
  Settings,
  User,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import LogoSlot from './LogoSlot.jsx';
import { DASHBOARD_DATASETS, safePercent } from './mockDashboardData.js';

function DonutGauge({ percent, color, size = 92, strokeWidth = 9, sublabel }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2 - 2;
  const cx = size / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative inline-flex flex-col items-center justify-center shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="#e8eaed" strokeWidth={strokeWidth} />
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cx})`}
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <text
          x={cx}
          y={sublabel ? cx - 1 : cx + 5}
          textAnchor="middle"
          fontSize={size >= 100 ? '16' : '14'}
          fontWeight="700"
          fill="#07163d"
        >
          {clamped}%
        </text>
        {sublabel && (
          <text x={cx} y={cx + 13} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#8A8A8A">
            {sublabel}
          </text>
        )}
      </svg>
    </div>
  );
}

function SpeedArcGauge({ speed, max = 100 }) {
  const ratio = Math.max(0, Math.min(1, speed / max));
  const arcLen = Math.PI * 44;
  const offset = arcLen * (1 - ratio);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width="116" height="68" viewBox="0 0 116 68">
        <path d="M 14 58 A 44 44 0 0 1 102 58" fill="none" stroke="#e8eaed" strokeWidth="9" strokeLinecap="round" />
        <path
          d="M 14 58 A 44 44 0 0 1 102 58"
          fill="none"
          stroke="var(--sb-cobalt)"
          strokeWidth="9"
          strokeDasharray={arcLen}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
        <text x="58" y="47" textAnchor="middle" fontSize="18" fontWeight="700" fill="#07163d">
          {speed}
        </text>
        <text x="58" y="61" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#8A8A8A">
          km/h avg
        </text>
      </svg>
    </div>
  );
}

function CycleGroupedBarChart({ data }) {
  const maxVal = Math.max(10, ...data.flatMap((d) => [d.male, d.female]));
  const step = Math.ceil(maxVal / 4 / 10) * 10 || 20;
  const yMax = step * 4;
  const ticks = [0, step, step * 2, step * 3, yMax];

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <svg viewBox="0 0 460 220" className="w-full h-[215px]">
        {ticks.map((t) => {
          const y = 185 - (t / yMax) * 160;
          return (
            <g key={t}>
              <line x1="42" y1={y} x2="448" y2={y} stroke="#eceef2" strokeDasharray="3 3" />
              <text x="36" y={y + 4} textAnchor="end" fontSize="10" fill="#8A8A8A">
                {t}
              </text>
            </g>
          );
        })}

        {data.map((row, i) => {
          const groupWidth = (448 - 52) / data.length;
          const centerX = 52 + groupWidth * i + groupWidth / 2;
          const maleH = (row.male / yMax) * 160;
          const femaleH = (row.female / yMax) * 160;
          return (
            <g key={row.cycle}>
              <rect
                x={centerX - 30}
                y={185 - maleH}
                width="26"
                height={Math.max(0, maleH)}
                rx="3"
                fill="#234292"
              >
                <title>{`${row.cycle} Male: ${row.male}`}</title>
              </rect>
              <rect
                x={centerX + 4}
                y={185 - femaleH}
                width="26"
                height={Math.max(0, femaleH)}
                rx="3"
                fill="#ce5f95"
              >
                <title>{`${row.cycle} Female: ${row.female}`}</title>
              </rect>
              <text x={centerX} y="204" textAnchor="middle" fontSize="11" fontWeight="600" fill="#4A4A4A">
                {row.cycle}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex items-center justify-center gap-5 text-[11.5px] font-semibold text-[#4A4A4A] pt-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[2px] bg-[#234292]" />
          Male
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-[2px] bg-[#ce5f95]" />
          Female
        </span>
      </div>
    </div>
  );
}

function TripBreakdownCard({ title, subtitle, stats, accentColor }) {
  const completedPct = safePercent(stats.completed, stats.totalPlanned);
  const activePct = safePercent(stats.active, stats.totalPlanned);
  const notStartedPct = safePercent(stats.notStarted, stats.totalPlanned);
  const incompletePct = safePercent(stats.incomplete, stats.totalPlanned);

  return (
    <div
      className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between transition-all hover:shadow-md hover:border-[#c6d3ec]"
      style={{ borderTop: `3px solid ${accentColor}` }}
    >
      <div className="flex items-start justify-between border-b border-[#eeeeee] pb-2.5 mb-3">
        <div>
          <h2 className="text-[14px] font-bold text-[#222222] leading-tight">{title}</h2>
          <p className="text-[10.5px] text-[#8A8A8A] mt-0.5">{subtitle}</p>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#f1f4fb] text-[var(--sb-primary)] border border-[#dce4f5]">
          Planned: {stats.totalPlanned}
        </span>
      </div>

      <div className="mb-3.5">
        <div className="flex items-baseline justify-between text-[11px] mb-1.5">
          <span className="text-[#4A4A4A] font-semibold">Completion Rate</span>
          <span className="font-bold text-[var(--running-color)] text-[12px]">
            {stats.completed} / {stats.totalPlanned}{' '}
            <span className="text-[11px] font-semibold">({completedPct}%)</span>
          </span>
        </div>
        <div className="h-2.5 w-full bg-[#eceef2] rounded-full overflow-hidden flex">
          <div className="h-full transition-all duration-500" style={{ width: `${completedPct}%`, background: 'var(--running-color)' }} />
          <div className="h-full transition-all duration-500" style={{ width: `${activePct}%`, background: 'var(--sb-cobalt)' }} />
          <div className="h-full transition-all duration-500" style={{ width: `${notStartedPct}%`, background: '#b8bec9' }} />
          <div className="h-full transition-all duration-500" style={{ width: `${incompletePct}%`, background: 'var(--stop-color)' }} />
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 text-center">
        <div className="rounded-[4px] py-2 px-1 bg-[#e8f6e8] border border-[#d0ecd0] text-[#1f7d1f]">
          <div className="text-[15px] font-bold tabular-nums leading-tight">{stats.completed}</div>
          <div className="text-[9.5px] font-semibold mt-0.5">Completed</div>
        </div>
        <div className="rounded-[4px] py-2 px-1 bg-[#eaf1fe] border border-[#d0e0fc] text-[var(--sb-cobalt)]">
          <div className="text-[15px] font-bold tabular-nums leading-tight">{stats.active}</div>
          <div className="text-[9.5px] font-semibold mt-0.5">Active</div>
        </div>
        <div className="rounded-[4px] py-2 px-1 bg-[#fff5d8] border border-[#f5e0a3] text-[#a86e00]">
          <div className="text-[15px] font-bold tabular-nums leading-tight">{stats.delayed}</div>
          <div className="text-[9.5px] font-semibold mt-0.5">Delayed</div>
        </div>
        <div className="rounded-[4px] py-2 px-1 bg-[#f2f3f7] border border-[#e0e2e9] text-[#4A4A4A]">
          <div className="text-[15px] font-bold tabular-nums leading-tight">{stats.notStarted}</div>
          <div className="text-[9.5px] font-semibold mt-0.5">Not Started</div>
        </div>
        <div className="rounded-[4px] py-2 px-1 bg-[#ffe5e5] border border-[#f8c6c6] text-[#c62828]">
          <div className="text-[15px] font-bold tabular-nums leading-tight">{stats.incomplete}</div>
          <div className="text-[9.5px] font-semibold mt-0.5">Incomplete</div>
        </div>
      </div>
    </div>
  );
}

export default function AdminWebTemplate({ logo }) {
  const [datasetKey, setDatasetKey] = useState('all');
  const [cycleShift, setCycleShift] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const data = DASHBOARD_DATASETS[datasetKey];

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const cycleChartData = data.transportedByCycle.map((row) => {
    if (cycleShift === 'morning') {
      return { cycle: row.cycle, male: Math.round(row.male * 0.52), female: Math.round(row.female * 0.52) };
    }
    if (cycleShift === 'afternoon') {
      return { cycle: row.cycle, male: Math.round(row.male * 0.48), female: Math.round(row.female * 0.48) };
    }
    return row;
  });

  const combinedTotal = data.pickupTrips.totalPlanned + data.dropTrips.totalPlanned;
  const combinedCompleted = data.pickupTrips.completed + data.dropTrips.completed;
  const combinedLeft =
    data.pickupTrips.notStarted +
    data.pickupTrips.incomplete +
    data.dropTrips.notStarted +
    data.dropTrips.incomplete;
  const combinedPct = safePercent(combinedCompleted, combinedTotal);

  const fleetUtilPct = safePercent(data.fleet.completedOrPartialVehicles, data.fleet.assignedVehicles);
  const seatUtilPct = safePercent(data.seats.studentsOnboard, data.seats.assignedCapacity);
  const inactiveBuses = Math.max(0, data.fleet.totalBuses - data.fleet.activeBuses);

  const plannedRunning = data.pickupTrips.active + data.dropTrips.active;
  const plannedMissed = data.pickupTrips.incomplete + data.dropTrips.incomplete;
  const plannedDelayed = data.pickupTrips.delayed + data.dropTrips.delayed;
  const morningSharePct = safePercent(data.pickupTrips.totalPlanned, combinedTotal);

  const totalGender = data.studentEvents.male + data.studentEvents.female;
  const malePct = safePercent(data.studentEvents.male, totalGender);
  const femalePct = totalGender > 0 ? Math.round((100 - malePct) * 10) / 10 : 0;

  const attendanceTotal = data.attendance.present + data.attendance.absent;
  const attendancePct = safePercent(data.attendance.present, attendanceTotal);

  const liveSchoolPct = safePercent(data.schools.live, data.schools.total);
  const notLiveSchoolPct = safePercent(data.schools.notLive, data.schools.total);
  const noTransportPct = safePercent(data.schools.noTransport, data.schools.total);

  const avgKmPerBus =
    data.fleet.operatedBuses > 0 ? (data.performance.totalKm / data.fleet.operatedBuses).toFixed(1) : '0.0';

  const nannySharePct = safePercent(data.tabletMessages.nannyToday, data.tabletMessages.allNanniesDay);

  return (
    <div className="w-full min-h-screen bg-sb-canvas flex font-sans select-none">
      {/* Fixed Uffizio Left Navigation Rail (90px, #07163d) with Dynamic Company Logo */}
      <aside className="w-[84px] lg:w-[90px] bg-sb-rail text-white flex flex-col items-center py-3 shrink-0 sticky top-0 h-screen">
        <LogoSlot logo={logo} surface="circle-dark" className="w-[68px] h-[68px] mb-3" />

        <div className="flex items-center gap-3 mb-4 text-white/85">
          <User className="w-4 h-4" />
          <div className="relative">
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-sb-stop absolute -top-0.5 -right-0.5" />
          </div>
        </div>

        <div className="w-full flex flex-col">
          {[
            { icon: LayoutDashboard, label: 'Dashboard', active: true },
            { icon: MapPin, label: 'Tracking', active: false },
            { icon: FileText, label: 'Reports', active: false },
            { icon: PieChart, label: 'Chart', active: false },
            { icon: Settings, label: 'Settings', active: false },
          ].map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`w-full h-[76px] flex flex-col items-center justify-center gap-1.5 text-[12px] ${
                active ? 'bg-sb-cobalt text-white font-semibold' : 'text-white/85'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area — Uffizio 10px Outer Frame */}
      <main className="flex-1 min-w-0 p-[10px] flex flex-col">
        <div className="bg-white border border-sb-cardBorder shadow-sb-card flex-1 flex flex-col overflow-hidden">
          {/* Top #234292 SmartBus Header Bar (40px) */}
          <header className="h-[40px] bg-sb-primary px-4 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <h1 className="text-[15px] font-semibold truncate">
                SmartBus Dashboard — Transport Operations Overview
              </h1>
              <span className="hidden md:inline-block text-[10.5px] font-semibold bg-white/15 px-2 py-0.5 rounded text-[#f0f0f0]">
                FRS-ETSB-2137-001
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <select
                value={datasetKey}
                onChange={(e) => setDatasetKey(e.target.value)}
                aria-label="Select School Dataset"
                className="h-[24px] px-2 text-[12px] bg-white text-[#111111] border border-[#cccccc] rounded-none outline-none"
              >
                <option value="all">All Schools (ET Network)</option>
                <option value="stxaviers">St. Xavier&apos;s High School</option>
                <option value="empty">Holiday / No Scheduled Trips</option>
              </select>
              <span className="hidden sm:inline-flex h-[24px] items-center text-[11.5px] bg-white/15 px-2.5 rounded-[2px] text-white font-semibold">
                {data.date}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                className="w-[26px] h-[26px] rounded-[3px] flex items-center justify-center hover:bg-white/15"
                title="Refresh Dashboard"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </header>

          {/* Dashboard Canvas */}
          <div className="flex-1 overflow-y-auto p-3.5 pb-20 bg-[#f5f5f5]">
            <div className="flex flex-col gap-3">
              {/* ROW 1: Pick Up | Drop | Combined */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                <div className="lg:col-span-4 flex flex-col [&>div]:flex-1">
                  <TripBreakdownCard
                    title="Pick Up Trips"
                    subtitle="Morning scheduled school pickup operations"
                    stats={data.pickupTrips}
                    accentColor="var(--sb-primary)"
                  />
                </div>

                <div className="lg:col-span-4 flex flex-col [&>div]:flex-1">
                  <TripBreakdownCard
                    title="Drop Trips"
                    subtitle="Afternoon scheduled return drop operations"
                    stats={data.dropTrips}
                    accentColor="var(--sb-cobalt)"
                  />
                </div>

                <div
                  className="lg:col-span-4 bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between transition-all hover:shadow-md hover:border-[#c6d3ec]"
                  style={{ borderTop: '3px solid var(--running-color)' }}
                >
                  <div className="flex items-start justify-between border-b border-[#eeeeee] pb-2.5 mb-2">
                    <div>
                      <h2 className="text-[14px] font-bold text-[#222222] flex items-center gap-1.5 leading-tight">
                        <CheckCircle2 className="w-4 h-4 text-[var(--running-color)]" />
                        Combined Trips
                      </h2>
                      <p className="text-[10.5px] text-[#8A8A8A] mt-0.5">
                        Unified daily pickup &amp; drop completion
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--sb-cobalt)]">
                      Live Tracking <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4 my-auto">
                    <div className="flex-1 grid grid-cols-1 gap-2">
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-[4px] bg-[#f5f6fa] border border-[#e6e9f0]">
                        <span className="text-[11px] font-semibold text-[#4A4A4A]">Total Planned</span>
                        <strong className="text-[15px] text-[#07163d] tabular-nums">{combinedTotal}</strong>
                      </div>
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-[4px] bg-[#e8f6e8] border border-[#d0ecd0]">
                        <span className="text-[11px] font-semibold text-[#1f7d1f]">Total Completed</span>
                        <strong className="text-[15px] text-[#1f7d1f] tabular-nums">{combinedCompleted}</strong>
                      </div>
                      <div className="flex items-center justify-between px-3 py-1.5 rounded-[4px] bg-[#fff5d8] border border-[#f5e0a3]">
                        <span className="text-[11px] font-semibold text-[#a86e00]">Trips Left (Upcoming + Fail)</span>
                        <strong className="text-[15px] text-[#a86e00] tabular-nums">{combinedLeft}</strong>
                      </div>
                    </div>

                    <DonutGauge
                      percent={combinedPct}
                      color="var(--running-color)"
                      size={104}
                      strokeWidth={10}
                      sublabel="Completed"
                    />
                  </div>
                </div>
              </div>

              {/* ROW 2: Fleet | Seat | Total KM | Speed | Alerts | Tablet Messages */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5 mb-2">
                    <span className="text-[12.5px] font-bold text-[#222222]">Fleet Utilization</span>
                    <Bus className="w-3.5 h-3.5 text-[var(--sb-primary)]" />
                  </div>
                  <div className="flex justify-center my-1">
                    <DonutGauge percent={fleetUtilPct} color="var(--sb-primary)" size={84} strokeWidth={8} />
                  </div>
                  <div className="text-[10.5px] text-[#4A4A4A] bg-[#f5f6fa] rounded px-2 py-1 text-center font-semibold">
                    {data.fleet.completedOrPartialVehicles} / {data.fleet.assignedVehicles} assigned buses
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5 mb-2">
                    <span className="text-[12.5px] font-bold text-[#222222]">Seat Utilized</span>
                    <Users className="w-3.5 h-3.5 text-[var(--sb-cobalt)]" />
                  </div>
                  <div className="flex justify-center my-1">
                    <DonutGauge percent={seatUtilPct} color="var(--sb-cobalt)" size={84} strokeWidth={8} />
                  </div>
                  <div className="text-[10.5px] text-[#4A4A4A] bg-[#f5f6fa] rounded px-2 py-1 text-center font-semibold">
                    {data.seats.studentsOnboard.toLocaleString()} / {data.seats.assignedCapacity.toLocaleString()} seats
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                    <span className="text-[12.5px] font-bold text-[#222222]">Total KM</span>
                    <RouteIcon className="w-3.5 h-3.5 text-[var(--sb-primary)]" />
                  </div>
                  <div className="my-2 text-center">
                    <div className="text-[24px] font-bold text-[#07163d] tabular-nums leading-tight">
                      {data.performance.totalKm.toLocaleString()}
                    </div>
                    <div className="text-[10.5px] font-semibold text-[#8A8A8A]">Kilometres Today</div>
                  </div>
                  <div className="flex justify-between items-center text-[10.5px] bg-[#f5f6fa] rounded px-2.5 py-1">
                    <span className="text-[#8A8A8A]">Avg / Operated Bus</span>
                    <strong className="text-[var(--sb-primary)]">{avgKmPerBus} km</strong>
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5">
                    <span className="text-[12.5px] font-bold text-[#222222]">Average Speed</span>
                    <Gauge className="w-3.5 h-3.5 text-[var(--sb-cobalt)]" />
                  </div>
                  <div className="my-1">
                    <SpeedArcGauge speed={data.performance.averageSpeedKmh} />
                  </div>
                  <div className="text-[10px] text-[#4A4A4A] bg-[#f5f6fa] rounded px-2 py-1 text-center font-semibold">
                    Completed &amp; Partial Trips
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5 mb-2">
                    <span className="text-[12.5px] font-bold text-[#222222] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-[var(--stop-color)]" />
                      Object Alert
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#ffe5e5] text-[#c62828] font-bold text-[12px] tabular-nums">
                      {data.objectAlertsToday}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10.5px] my-auto">
                    <div className="bg-[#fff5f5] border border-[#f8d7d7] rounded px-2 py-1 flex justify-between">
                      <span className="text-[#666]">Overspeed</span>
                      <strong className="text-[#c62828]">{data.alertBreakdown.overspeed}</strong>
                    </div>
                    <div className="bg-[#fff8eb] border border-[#f5e1b5] rounded px-2 py-1 flex justify-between">
                      <span className="text-[#666]">Deviation</span>
                      <strong className="text-[#b87a00]">{data.alertBreakdown.routeDeviation}</strong>
                    </div>
                    <div className="bg-[#f2f6ff] border border-[#d6e2fb] rounded px-2 py-1 flex justify-between">
                      <span className="text-[#666]">Geofence</span>
                      <strong className="text-[var(--sb-primary)]">{data.alertBreakdown.geofence}</strong>
                    </div>
                    <div className="bg-[#ffe5e5] border border-[#f5bcbc] rounded px-2 py-1 flex justify-between">
                      <span className="text-[#c62828] font-semibold">SOS</span>
                      <strong className="text-[#c62828]">{data.alertBreakdown.sos}</strong>
                    </div>
                  </div>
                  <div className="text-[10px] text-[#8A8A8A] text-center mt-1.5">
                    Vehicle telematics &amp; IoT alerts today
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-1.5 mb-2">
                    <span className="text-[12.5px] font-bold text-[#222222]">Tablet Messages</span>
                    <MessageSquare className="w-3.5 h-3.5 text-[var(--sb-cobalt)]" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 my-auto text-center">
                    <div className="rounded bg-[#eaf1fe] border border-[#d0e0fc] p-2">
                      <div className="text-[17px] font-bold text-[var(--sb-cobalt)] tabular-nums">
                        {data.tabletMessages.nannyToday}
                      </div>
                      <div className="text-[9.5px] font-semibold text-[#4A4A4A]">Nanny Today</div>
                    </div>
                    <div className="rounded bg-[#f5f6fa] border border-[#e0e4ec] p-2">
                      <div className="text-[17px] font-bold text-[#07163d] tabular-nums">
                        {data.tabletMessages.allNanniesDay}
                      </div>
                      <div className="text-[9.5px] font-semibold text-[#4A4A4A]">All Nannies</div>
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="h-1.5 w-full bg-[#e8eaed] rounded-full overflow-hidden">
                      <div className="h-full bg-[var(--sb-cobalt)] transition-all duration-500" style={{ width: `${nannySharePct}%` }} />
                    </div>
                    <div className="text-[9.5px] text-[#8A8A8A] text-center mt-1">
                      {nannySharePct}% sent in current shift
                    </div>
                  </div>
                </div>
              </div>

              {/* ROW 3: Transported Students by Cycle | Student Events | Planned Trips */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                <div className="lg:col-span-5 bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2.5 mb-3">
                    <div>
                      <h2 className="text-[14px] font-bold text-[#222222]">Transported Students by Cycle</h2>
                      <p className="text-[10.5px] text-[#8A8A8A]">
                        Grouped by Male &amp; Female across school cycles
                      </p>
                    </div>
                    <div className="inline-flex rounded border border-[#d5d9e2] overflow-hidden text-[10.5px] font-semibold">
                      {['all', 'morning', 'afternoon'].map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setCycleShift(mode)}
                          className={`px-2 py-1 capitalize transition-colors ${
                            cycleShift === mode
                              ? 'bg-[var(--sb-primary)] text-white'
                              : 'bg-white text-[#4A4A4A] hover:bg-[#f2f5fc]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                  <CycleGroupedBarChart data={cycleChartData} />
                </div>

                <div className="lg:col-span-4 bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[var(--sb-primary)]" />
                      <h2 className="text-[14px] font-bold text-[#222222]">Student Events</h2>
                    </div>
                    <span className="text-[11px] font-bold text-[#07163d]">
                      Total: {totalGender.toLocaleString()}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between text-[11px] font-semibold mb-1">
                      <span className="text-[var(--sb-primary)]">
                        Male: {data.studentEvents.male.toLocaleString()} ({malePct}%)
                      </span>
                      <span className="text-[#ce5f95]">
                        Female: {data.studentEvents.female.toLocaleString()} ({femalePct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#eceef2]">
                      <div className="h-full bg-[#234292]" style={{ width: `${malePct}%` }} />
                      <div className="h-full bg-[#ce5f95]" style={{ width: `${femalePct}%` }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 flex-1">
                    <div className="p-3 rounded-[5px] bg-[#e8f6e8] border border-[#d0ecd0] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#1f7d1f]">
                        <span className="text-[11px] font-semibold">Picked-Up (On Board)</span>
                        <UserPlus className="w-4 h-4" />
                      </div>
                      <div className="text-[22px] font-bold text-[#1f7d1f] tabular-nums mt-1">
                        {data.studentEvents.onBoard.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3 rounded-[5px] bg-[#eaf1fe] border border-[#d0e0fc] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[var(--sb-cobalt)]">
                        <span className="text-[11px] font-semibold">Disembarked (Off Board)</span>
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <div className="text-[22px] font-bold text-[var(--sb-cobalt)] tabular-nums mt-1">
                        {data.studentEvents.offBoard.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3 rounded-[5px] bg-[#ffe5e5] border border-[#f8c6c6] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#c62828]">
                        <span className="text-[11px] font-semibold">Did Not Appear (Absent)</span>
                        <UserMinus className="w-4 h-4" />
                      </div>
                      <div className="text-[22px] font-bold text-[#c62828] tabular-nums mt-1">
                        {data.studentEvents.absent.toLocaleString()}
                      </div>
                    </div>

                    <div className="p-3 rounded-[5px] bg-[#fff5d8] border border-[#f5e0a3] flex flex-col justify-between">
                      <div className="flex items-center justify-between text-[#a86e00]">
                        <span className="text-[11px] font-semibold">Attendance Reset</span>
                        <RotateCcw className="w-4 h-4" />
                      </div>
                      <div className="text-[22px] font-bold text-[#a86e00] tabular-nums mt-1">
                        {data.studentEvents.attendanceReset}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 px-3 py-1.5 rounded bg-[#f5f6fa] border border-[#dce1ea] flex justify-between items-center text-[10.5px]">
                    <span className="text-[#4A4A4A] font-semibold">Student Message Info (FR-DA-023)</span>
                    <span className="px-2 py-0.5 rounded bg-[#fff3d1] text-[#a86e00] font-bold text-[9.5px]">
                      Pending ET Confirmation
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-3 bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="w-4 h-4 text-[var(--sb-primary)]" />
                      <h2 className="text-[14px] font-bold text-[#222222]">Planned Trips</h2>
                    </div>
                    <strong className="text-[16px] text-[#07163d] tabular-nums">{combinedTotal}</strong>
                  </div>

                  <div className="mb-3">
                    <div className="flex justify-between text-[11px] font-semibold mb-1">
                      <span className="text-[var(--sb-primary)]">Morning: {data.pickupTrips.totalPlanned}</span>
                      <span className="text-[var(--sb-cobalt)]">Afternoon: {data.dropTrips.totalPlanned}</span>
                    </div>
                    <div className="h-2 w-full rounded-full overflow-hidden flex bg-[#eceef2]">
                      <div className="h-full bg-[var(--sb-primary)]" style={{ width: `${morningSharePct}%` }} />
                      <div className="h-full bg-[#4d77e4]" style={{ width: `${combinedTotal > 0 ? 100 - morningSharePct : 0}%` }} />
                    </div>
                  </div>

                  <div className="space-y-2 flex-1 flex flex-col justify-center">
                    {[
                      { label: 'Running Trips', val: plannedRunning, dot: 'var(--sb-cobalt)', bg: '#eaf1fe', txt: 'var(--sb-cobalt)' },
                      { label: 'Completed Trips', val: combinedCompleted, dot: 'var(--running-color)', bg: '#e8f6e8', txt: '#1f7d1f' },
                      { label: 'Missed Trips (Fail)', val: plannedMissed, dot: 'var(--stop-color)', bg: '#ffe5e5', txt: '#c62828' },
                      { label: 'Delayed Trips', val: plannedDelayed, dot: '#db8b00', bg: '#fff5d8', txt: '#a86e00' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="flex items-center justify-between px-2.5 py-2 rounded-[4px]"
                        style={{ background: item.bg }}
                      >
                        <span className="flex items-center gap-2 text-[11.5px] font-semibold" style={{ color: item.txt }}>
                          <span className="w-2 h-2 rounded-full" style={{ background: item.dot }} />
                          {item.label}
                        </span>
                        <strong className="text-[14px] tabular-nums" style={{ color: item.txt }}>
                          {item.val}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ROW 4: Schools | Students | Attendance | Buses | Cancelled */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2.5">
                    <span className="text-[13px] font-bold text-[#222222] flex items-center gap-1.5">
                      <School className="w-4 h-4 text-[var(--sb-primary)]" /> Schools
                    </span>
                    <strong className="text-[16px] text-[#07163d] tabular-nums">{data.schools.total}</strong>
                  </div>
                  <div className="h-2 w-full rounded-full overflow-hidden flex bg-[#eceef2] mb-3">
                    <div className="h-full bg-[var(--running-color)]" style={{ width: `${liveSchoolPct}%` }} />
                    <div className="h-full bg-[#db8b00]" style={{ width: `${notLiveSchoolPct}%` }} />
                    <div className="h-full bg-[#9ca3af]" style={{ width: `${noTransportPct}%` }} />
                  </div>
                  <div className="space-y-1.5 text-[11.5px]">
                    <div className="flex justify-between"><span className="text-[#1f7d1f] font-semibold">● Live</span><strong>{data.schools.live}</strong></div>
                    <div className="flex justify-between"><span className="text-[#a86e00] font-semibold">● Not Live</span><strong>{data.schools.notLive}</strong></div>
                    <div className="flex justify-between"><span className="text-[#666666] font-semibold">● No Transport</span><strong>{data.schools.noTransport}</strong></div>
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2.5">
                    <span className="text-[13px] font-bold text-[#222222] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[var(--sb-cobalt)]" /> Students
                    </span>
                    <strong className="text-[16px] text-[#07163d] tabular-nums">
                      {data.students.totalDistinctAssigned.toLocaleString()}
                    </strong>
                  </div>
                  <div className="text-[10.5px] text-[#8A8A8A] mb-2">Distinct students assigned to trips</div>
                  <div className="space-y-2 text-[11.5px]">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[var(--sb-primary)] font-semibold">Morning (Pickup)</span>
                        <strong>{data.students.morningPickup.toLocaleString()}</strong>
                      </div>
                      <div className="h-1.5 bg-[#eceef2] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--sb-primary)]"
                          style={{ width: `${safePercent(data.students.morningPickup, data.students.totalDistinctAssigned)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-[var(--sb-cobalt)] font-semibold">Afternoon (Drop)</span>
                        <strong>{data.students.afternoonDrop.toLocaleString()}</strong>
                      </div>
                      <div className="h-1.5 bg-[#eceef2] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--sb-cobalt)]"
                          style={{ width: `${safePercent(data.students.afternoonDrop, data.students.totalDistinctAssigned)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2.5">
                    <span className="text-[13px] font-bold text-[#222222] flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[var(--running-color)]" /> Attendance
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#e8f6e8] text-[#1f7d1f] font-bold text-[12px]">
                      {attendancePct}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 my-auto text-center">
                    <div className="rounded bg-[#e8f6e8] border border-[#d0ecd0] p-2">
                      <div className="text-[16px] font-bold text-[#1f7d1f] tabular-nums">
                        {data.attendance.present.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-semibold text-[#1f7d1f]">Present</div>
                    </div>
                    <div className="rounded bg-[#ffe5e5] border border-[#f8c6c6] p-2">
                      <div className="text-[16px] font-bold text-[#c62828] tabular-nums">
                        {data.attendance.absent.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-semibold text-[#c62828]">Absent</div>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-[#ffe2e2] rounded-full overflow-hidden mt-3">
                    <div className="h-full bg-[var(--running-color)] transition-all duration-500" style={{ width: `${attendancePct}%` }} />
                  </div>
                </div>

                <div className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2.5">
                    <span className="text-[13px] font-bold text-[#222222] flex items-center gap-1.5">
                      <Bus className="w-4 h-4 text-[var(--sb-primary)]" /> Buses
                    </span>
                    <strong className="text-[16px] text-[#07163d] tabular-nums">{data.fleet.totalBuses}</strong>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px] my-auto">
                    <div className="rounded bg-[#e8f6e8] px-2.5 py-1.5 flex justify-between items-center">
                      <span className="text-[#1f7d1f] font-semibold">Active</span>
                      <strong className="text-[#1f7d1f]">{data.fleet.activeBuses}</strong>
                    </div>
                    <div className="rounded bg-[#f2f3f7] px-2.5 py-1.5 flex justify-between items-center">
                      <span className="text-[#4A4A4A] font-semibold">Inactive</span>
                      <strong className="text-[#222222]">{inactiveBuses}</strong>
                    </div>
                    <div className="rounded bg-[#eaf1fe] px-2.5 py-1.5 flex justify-between items-center">
                      <span className="text-[var(--sb-cobalt)] font-semibold">Operated</span>
                      <strong className="text-[var(--sb-cobalt)]">{data.fleet.operatedBuses}</strong>
                    </div>
                    <div className="rounded bg-[#ffe5e5] px-2.5 py-1.5 flex justify-between items-center">
                      <span className="text-[#c62828] font-semibold">Unexecuted</span>
                      <strong className="text-[#c62828]">{data.fleet.unexecutedBuses}</strong>
                    </div>
                  </div>
                </div>

                <div
                  className="bg-white border border-[var(--sb-card-border)] rounded-[6px] shadow-[var(--sb-shadow-card)] p-4 flex flex-col justify-between"
                  style={{ borderTop: '3px solid var(--stop-color)' }}
                >
                  <div className="flex items-center justify-between border-b border-[#eeeeee] pb-2 mb-2">
                    <span className="text-[13px] font-bold text-[#222222] flex items-center gap-1.5">
                      <Ban className="w-4 h-4 text-[var(--stop-color)]" /> Cancelled
                    </span>
                    <strong className="text-[16px] text-[#c62828] tabular-nums">{data.cancelledTrips}</strong>
                  </div>
                  <div className="rounded bg-[#f7f8fb] border border-[#e2e5ed] p-2.5 text-[10.5px] text-[#4A4A4A] leading-snug my-auto">
                    Detailed cancelled trip fields &amp; calculation logic are reserved pending final sign-off with ET (<strong>FR-DA-040</strong>).
                  </div>
                  <span className="mt-2 self-start px-2 py-0.5 rounded bg-[#fff3d1] text-[#a86e00] font-bold text-[9.5px]">
                    Pending ET Confirmation
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
