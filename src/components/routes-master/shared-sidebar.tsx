import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  ChartPie,
  FileText,
  Gauge,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Settings,
  UserRound,
} from "lucide-react";
import { useDemoData } from "@/lib/demo-data-context";

interface SharedSidebarProps {
  activeModule?:
    | "Dashboard"
    | "Tracking"
    | "Reports"
    | "Chart"
    | "Settings"
    | "Routes"
    | "DesignSystem";
  activeDashboardKey?:
    | "dashboard"
    | "transport-operations"
    | "trip-dashboard"
    | "moe-kpi"
    | "incident-location"
    | "iot-incident-operation"
    | "safety-incident-operation";
  defaultMenuOpen?: boolean;
}

const DASHBOARD_MENU_ITEMS: Array<{
  key: NonNullable<SharedSidebarProps["activeDashboardKey"]>;
  label: string;
  href: string;
}> = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard" },
  {
    key: "transport-operations",
    label: "Transport Operations",
    href: "/dashboard/transport-operations",
  },
  { key: "trip-dashboard", label: "Trip Dashboard", href: "/dashboard/trip-dashboard" },
  { key: "moe-kpi", label: "MOE KPI Dashboard", href: "/dashboard/moe-kpi" },
  {
    key: "incident-location",
    label: "Incident Location Dashboard",
    href: "/dashboard/incident-location",
  },
  {
    key: "iot-incident-operation",
    label: "IOT Incident Operation",
    href: "/dashboard/iot-incident-operation",
  },
  {
    key: "safety-incident-operation",
    label: "Safety Incident Operation",
    href: "/dashboard/safety-incident-operation",
  },
];

const SETTINGS_CATEGORIES: Record<
  string,
  Array<{ label: string; href: string | null }>
> = {
  General: [
    { label: "Transporter", href: null },
    { label: "Sub Users", href: null },
    { label: "Branch", href: null },
    { label: "Vehicle", href: null },
    { label: "Driver", href: null },
    { label: "Alert", href: null },
    { label: "Class", href: null },
    { label: "Division", href: null },
    { label: "Academic Year", href: null },
    { label: "Reminder Rule", href: null },
  ],
  Master: [
    { label: "Student", href: null },
    { label: "Create Trips", href: "/create-trips" },
    { label: "Route", href: "/routes" },
    { label: "Trip Schedules", href: null },
    { label: "Route Optimization", href: null },
    { label: "Holiday", href: null },
    { label: "Expense", href: null },
    { label: "Vehicle Group", href: null },
    { label: "Allocated Users", href: null },
    { label: "Announcement", href: null },
    { label: "Temporary Tracking", href: null },
    { label: "Bulk Trip Modification", href: null },
    { label: "Address", href: null },
    { label: "Geofence", href: null },
  ],
  Tire: [
    { label: "Tire", href: null },
    { label: "Define Axle", href: null },
    { label: "Pressure Sensor", href: null },
    { label: "Tire Inspection", href: null },
  ],
  Technician: [{ label: "Manage Technician", href: null }],
  "Transport Tariff": [
    { label: "Transport Tariff Plan", href: null },
    { label: "Define Transport Fees", href: null },
  ],
  DVIR: [{ label: "Manage DVIR", href: null }],
};

export function SharedSidebar({
  activeModule = "Settings",
  activeDashboardKey,
  defaultMenuOpen = false,
}: SharedSidebarProps) {
  const { customLogo, customBrandName } = useDemoData();
  const [isDashboardFlyoutOpen, setIsDashboardFlyoutOpen] = useState(false);
  const [isSettingsFlyoutOpen, setIsSettingsFlyoutOpen] = useState(defaultMenuOpen);
  const [selectedPrimary, setSelectedPrimary] = useState<string | null>(
    defaultMenuOpen ? "Master" : null
  );
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dashboardCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelDashboardClose = () => {
    if (dashboardCloseTimerRef.current) {
      clearTimeout(dashboardCloseTimerRef.current);
      dashboardCloseTimerRef.current = null;
    }
  };

  const openDashboardFlyout = () => {
    cancelDashboardClose();
    setIsSettingsFlyoutOpen(false);
    setIsDashboardFlyoutOpen(true);
  };

  const scheduleDashboardClose = () => {
    cancelDashboardClose();
    dashboardCloseTimerRef.current = setTimeout(() => {
      setIsDashboardFlyoutOpen(false);
    }, 130);
  };

  const primaryMenuItems = [
    { id: "General", label: "General", hasChevron: true },
    { id: "Master", label: "Master", hasChevron: true },
    { id: "Tire", label: "Tire", hasChevron: true },
    { id: "Technician", label: "Technician", hasChevron: true },
    { id: "Transport Tariff", label: "Transport Tariff", hasChevron: true },
    { id: "DVIR", label: "DVIR", hasChevron: true },
  ];

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openFlyout = () => {
    cancelClose();
    setIsSettingsFlyoutOpen(true);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setIsSettingsFlyoutOpen(false);
      setSelectedPrimary(null);
    }, 130);
  };

  const secondaryItems = selectedPrimary ? SETTINGS_CATEGORIES[selectedPrimary] || [] : [];
  const selectedPrimaryIndex = primaryMenuItems.findIndex((i) => i.id === selectedPrimary);

  return (
    <aside className="sb-sidebar" aria-label="Main navigation">
      {/* 1. Circular brand logo mark (custom uploaded logo or default Uffizio) */}
      <Link to="/tracking" className="no-underline">
        {customLogo ? (
          <div
            className={`sb-brand-mark-circle overflow-hidden p-1.5 ${
              customLogo.startsWith("data:image/svg+xml") &&
              (() => {
                try {
                  const s = atob(customLogo.split(",")[1] || "").toLowerCase();
                  return /fill\s*=\s*["']\s*(white|#fff|#ffffff)/.test(s);
                } catch {
                  return false;
                }
              })()
                ? "!bg-[#07163d] !border !border-white/30"
                : "!bg-white !border !border-white/80"
            }`}
            title={customBrandName || "Company Logo"}
          >
            <img
              src={customLogo}
              alt={customBrandName || "Company Logo"}
              className="w-full h-full object-contain rounded-full"
            />
          </div>
        ) : (
          <div className="sb-brand-mark-circle" title={customBrandName || "Uffizio SmartBus"}>
            <span>uffizio</span>
            <span className="sb-brand-play" />
          </div>
        )}
      </Link>

      {/* 2. User profile & Notification bell icons */}
      <div className="sb-account-icons">
        <button
          type="button"
          className="sb-side-account-btn"
          aria-label="User profile"
          title="User profile"
        >
          <UserRound />
        </button>
        <button
          type="button"
          className="sb-side-account-btn"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell />
          <span className="sb-notification-badge">1</span>
        </button>
      </div>

      {/* 3. Main vertical nav buttons */}
      <nav className="sb-nav-list">
        {/* Dashboard with Royal-Blue Hover/Click Flyout */}
        <div
          className="relative w-full"
          onMouseEnter={openDashboardFlyout}
          onMouseLeave={scheduleDashboardClose}
        >
          <button
            type="button"
            className={`sb-nav-item ${
              isDashboardFlyoutOpen || (activeModule === "Dashboard" && !isSettingsFlyoutOpen)
                ? "is-selected"
                : ""
            }`}
            title="Dashboard"
            onClick={() => setIsDashboardFlyoutOpen((prev) => !prev)}
          >
            <Gauge />
            <span>Dashboard</span>
          </button>

          {isDashboardFlyoutOpen && (
            <div
              className="sb-dashboard-flyout"
              onMouseEnter={cancelDashboardClose}
              onMouseLeave={scheduleDashboardClose}
            >
              <ul className="sb-dashboard-flyout-list">
                {DASHBOARD_MENU_ITEMS.map((item) => {
                  const isCurrent = activeDashboardKey === item.key;
                  return (
                    <li key={item.key} className={isCurrent ? "is-active" : ""}>
                      <Link
                        to={item.href}
                        className="sb-dashboard-flyout-link"
                        title={item.label}
                        onClick={() => setIsDashboardFlyoutOpen(false)}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Tracking -> Live Tracking Screen */}
        <Link to="/tracking" className="w-full">
          <button
            type="button"
            className={`sb-nav-item ${activeModule === "Tracking" && !isSettingsFlyoutOpen ? "is-selected" : ""}`}
            title="Live Tracking"
            onClick={() => setIsSettingsFlyoutOpen(false)}
          >
            <MapPin />
            <span>Tracking</span>
          </button>
        </Link>

        {/* Reports */}
        <button
          type="button"
          className={`sb-nav-item ${activeModule === "Reports" ? "is-selected" : ""}`}
          title="Reports"
        >
          <FileText />
          <span>Reports</span>
        </button>

        {/* Chart */}
        <button
          type="button"
          className={`sb-nav-item ${activeModule === "Chart" ? "is-selected" : ""}`}
          title="Chart"
        >
          <ChartPie />
          <span>Chart</span>
        </button>

        {/* Settings button with Smooth 2-Tier Hover Cascading Flyout */}
        <div
          className="relative w-full"
          onMouseEnter={openFlyout}
          onMouseLeave={scheduleClose}
        >
          <button
            type="button"
            className={`sb-nav-item ${
              isSettingsFlyoutOpen || activeModule === "Settings" || activeModule === "Routes"
                ? "is-selected"
                : ""
            }`}
            title="Settings"
            onClick={() => setIsSettingsFlyoutOpen((prev) => !prev)}
          >
            <Settings />
            <span>Settings</span>
          </button>

          {isSettingsFlyoutOpen && (
            <div
              className="sb-cascading-flyout"
              onMouseEnter={cancelClose}
              onMouseLeave={scheduleClose}
            >
              {/* Level 1: Settings Categories */}
              <ul className="sb-flyout-l1">
                {primaryMenuItems.map((item) => (
                  <li
                    key={item.id}
                    className={selectedPrimary === item.id ? "is-active" : ""}
                    onMouseEnter={() => setSelectedPrimary(item.id)}
                    onClick={() => setSelectedPrimary(item.id)}
                  >
                    <span>{item.label}</span>
                    {item.hasChevron && <span className="sb-flyout-chevron">&rsaquo;</span>}
                  </li>
                ))}
              </ul>

              {/* Level 2: Cascading Submenu aligned to hovered Level 1 row */}
              {selectedPrimary && secondaryItems.length > 0 && (
                <ul
                  className="sb-flyout-l2"
                  style={{ top: `${Math.max(0, selectedPrimaryIndex) * 40}px` }}
                >
                  {secondaryItems.map((sub, idx) => {
                    const isCurrent =
                      (sub.href === "/create-trips" && activeModule === "Settings") ||
                      (sub.href === "/routes" && activeModule === "Routes");

                    if (sub.href) {
                      return (
                        <li key={idx} className={isCurrent ? "is-active" : ""}>
                          <Link
                            to={sub.href}
                            className="sb-flyout-link"
                            onClick={() => {
                              setIsSettingsFlyoutOpen(false);
                              setSelectedPrimary(null);
                            }}
                          >
                            {sub.label}
                          </Link>
                        </li>
                      );
                    }

                    return (
                      <li key={idx}>
                        <span className="sb-flyout-link">{sub.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* 4. Bottom Utilities: Design System + Support */}
      <div className="sb-bottom-utilities">
        <Link to="/design-system" className="no-underline">
          <button
            type="button"
            className={`sb-utility-btn ${activeModule === "DesignSystem" ? "is-selected" : ""}`}
            aria-label="SmartBus Design System"
            title="SmartBus Design System (/design-system)"
          >
            <LayoutGrid />
          </button>
        </Link>
        <button
          type="button"
          className="sb-utility-btn"
          aria-label="Support"
          title="Support"
        >
          <MessageCircle />
        </button>
      </div>
    </aside>
  );
}
