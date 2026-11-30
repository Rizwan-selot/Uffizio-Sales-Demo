import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { SHIFTS, TripOverviewItem } from "@/components/trip-creation/mock-trips-data";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import { useDemoData } from "@/lib/demo-data-context";

export const Route = createFileRoute("/create-trips")({
  head: () => ({
    meta: [
      { title: "Create Trip Overview | Uffizio SmartBus" },
      {
        name: "description",
        content: "Create Trip Overview grid for managing school bus trips, vehicles, schedules, and student allocations.",
      },
    ],
  }),
  component: TripListing,
});

/* Solid Filled Uffizio Action Icons (matching reference grid) */
function FilledPencilIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.586 3.586a2 2 0 1 1 2.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793 3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
    </svg>
  );
}

function FilledTrashIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M9 2a1 1 0 0 0-.894.553L7.382 4H4a1 1 0 0 0 0 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V6a1 1 0 1 0 0-2h-3.382l-.724-1.447A1 1 0 0 0 11 2H9zm-1 6a1 1 0 1 1 2 0v6a1 1 0 1 1-2 0V8zm4 0a1 1 0 1 1 2 0v6a1 1 0 1 1-2 0V8z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function FilledDownloadIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M10 3a1 1 0 0 1 1 1v6.586l2.293-2.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 1 1 1.414-1.414L9 10.586V4a1 1 0 0 1 1-1z" />
      <path d="M3 15a1 1 0 0 1 1-1h12a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function HeaderSearchIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8.5 3a5.5 5.5 0 1 0 3.473 9.772l3.627 3.628a1 1 0 0 0 1.414-1.414l-3.628-3.627A5.5 5.5 0 0 0 8.5 3zM5 8.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function HeaderStarIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.967a1 1 0 0 0 .95.69h4.17c.969 0 1.371 1.24.588 1.81l-3.374 2.452a1 1 0 0 0-.364 1.118l1.287 3.966c.3.922-.755 1.688-1.54 1.118l-3.374-2.451a1 1 0 0 0-1.176 0l-3.374 2.451c-.784.57-1.838-.196-1.539-1.118l1.287-3.966a1 1 0 0 0-.364-1.118L2.05 9.394c-.783-.57-.38-1.81.588-1.81h4.17a1 1 0 0 0 .95-.69l1.29-3.967z" />
    </svg>
  );
}

function HeaderFilterIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path d="M3 4a1 1 0 0 1 1-1h12a1 1 0 0 1 .78 1.625L12 10.6V16a1 1 0 0 1-1.447.894l-2-1A1 1 0 0 1 8 15v-4.4L3.22 4.625A1 1 0 0 1 3 4z" />
    </svg>
  );
}

function HeaderGearIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 0 1-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 0 1 .947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 0 1 2.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 0 1 2.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 0 1 .947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 0 1-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 0 1-2.287-.947zM10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function HeaderHelpIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-8-3a1 1 0 0 0-.867.5 1 1 0 1 1-1.731-1A3 3 0 0 1 13 8a3.001 3.001 0 0 1-2 2.83V11a1 1 0 1 1-2 0v-1a1 1 0 0 1 1-1 1 1 0 1 0 0-2zm0 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function TripListing() {
  const { dataset, countryCode, allTripsOverview } = useDemoData();
  const activeBuses = dataset?.availableBuses ?? [];
  const [trips, setTrips] = useState<TripOverviewItem[]>(allTripsOverview);

  // Filters
  const [search, setSearch] = useState<string>("");
  const [tripTypeFilter, setTripTypeFilter] = useState<string>("ALL");
  const [showQuickFilter, setShowQuickFilter] = useState<boolean>(false);

  // Pagination
  const [pageSize, setPageSize] = useState<string>("1000");
  const [page, setPage] = useState<number>(1);

  // Modals
  const [modifyingVehicleTrip, setModifyingVehicleTrip] = useState<TripOverviewItem | null>(null);
  const [modifyingScheduleTrip, setModifyingScheduleTrip] = useState<TripOverviewItem | null>(null);
  const [tripToDelete, setTripToDelete] = useState<TripOverviewItem | null>(null);

  useEffect(() => {
    setTrips(allTripsOverview);
    setTripTypeFilter("ALL");
    setPage(1);
  }, [countryCode, allTripsOverview]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return trips.filter((row) => {
      const matchSearch =
        !query ||
        [
          row.school,
          row.branch,
          row.tripName,
          row.tripType,
          row.vehiclesList.join(" "),
          row.createdBy,
          row.modifiedBy,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const matchType = tripTypeFilter === "ALL" || row.tripType === tripTypeFilter;
      return matchSearch && matchType;
    });
  }, [trips, search, tripTypeFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / Number(pageSize)));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice(
    (currentPage - 1) * Number(pageSize),
    currentPage * Number(pageSize)
  );
  const firstRecord = filteredRows.length === 0 ? 0 : (currentPage - 1) * Number(pageSize) + 1;
  const lastRecord = Math.min(currentPage * Number(pageSize), filteredRows.length);

  const confirmDeleteTrip = () => {
    if (tripToDelete) {
      setTrips((prev) => prev.filter((t) => t.id !== tripToDelete.id));
      setTripToDelete(null);
    }
  };

  return (
    <div className="sb-listing-page">
      {/* 70px Uffizio Dark Navy Left Sidebar */}
      <SharedSidebar activeModule="Settings" />

      {/* Main 4-Side 10px Framed Workspace */}
      <main className="sb-listing-main">
        <div className="sb-outer-card flex flex-col h-full bg-white border border-[#d6d9e0] overflow-hidden">
          {/* Uffizio Royal Blue (#234292) 40px Top Header Bar with 5 Filled Icons */}
          <header className="h-[40px] min-h-[40px] bg-[#234292] text-white px-3.5 flex items-center justify-between shrink-0">
            <h1 className="text-[14px] font-semibold tracking-tight m-0 text-white">
              Create Trip
            </h1>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => document.getElementById("ct-bottom-search")?.focus()}
                className="w-7 h-7 rounded-[3px] inline-flex items-center justify-center text-white/90 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                title="Search trips"
                aria-label="Search trips"
              >
                <HeaderSearchIcon />
              </button>
              <button
                type="button"
                className="w-7 h-7 rounded-[3px] inline-flex items-center justify-center text-white/90 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                title="Favorites"
                aria-label="Favorites"
              >
                <HeaderStarIcon />
              </button>
              <button
                type="button"
                onClick={() => setShowQuickFilter((v) => !v)}
                className={`w-7 h-7 rounded-[3px] inline-flex items-center justify-center transition-colors cursor-pointer ${
                  showQuickFilter
                    ? "bg-white/25 text-white"
                    : "text-white/90 hover:bg-white/15 hover:text-white"
                }`}
                title="Filter trips"
                aria-label="Filter trips"
              >
                <HeaderFilterIcon />
              </button>
              <button
                type="button"
                className="w-7 h-7 rounded-[3px] inline-flex items-center justify-center text-white/90 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                title="Column settings"
                aria-label="Column settings"
              >
                <HeaderGearIcon />
              </button>
              <button
                type="button"
                className="w-7 h-7 rounded-[3px] inline-flex items-center justify-center text-white/90 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                title="Help"
                aria-label="Help"
              >
                <HeaderHelpIcon />
              </button>
            </div>
          </header>

          {/* Optional Compact Filter Bar (toggled via Header Filter Icon) */}
          {showQuickFilter && (
            <div className="bg-[#f5f5f5] border-b border-[#dcdcdc] px-3 py-1.5 flex items-center gap-3 text-[11px]">
              <span className="font-semibold text-[#4a4a4a]">Trip Type:</span>
              {(["ALL", "Pickup", "Drop", "Shuttle"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTripTypeFilter(t);
                    setPage(1);
                  }}
                  className={`px-2 py-0.5 rounded-[2px] text-[11px] font-semibold cursor-pointer ${
                    tripTypeFilter === t
                      ? "bg-[#234292] text-white"
                      : "bg-white border border-[#cccccc] text-[#333] hover:bg-slate-50"
                  }`}
                >
                  {t === "ALL" ? "All" : t}
                </button>
              ))}
              {(tripTypeFilter !== "ALL" || search) && (
                <button
                  type="button"
                  onClick={() => {
                    setTripTypeFilter("ALL");
                    setSearch("");
                    setPage(1);
                  }}
                  className="ml-auto text-[#1542b7] hover:underline font-semibold cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          )}

          {/* 2-Tier Grouped Sticky Data Grid (Exact 19-Column Uffizio Create Trip Layout) */}
          <section className="flex-1 min-h-0 flex flex-col overflow-hidden" aria-label="Trip listing">
            <div className="flex-1 overflow-auto bg-white">
              <table className="w-full border-collapse text-[11px] text-[#222222] min-w-[1380px]">
                <thead className="sticky top-0 z-10">
                  {/* Top Group Header Row (#E0E0E3) */}
                  <tr className="bg-[#E0E0E3] text-[#111111] font-semibold">
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[95px]">
                      School
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[95px]">
                      Branch
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[130px]">
                      Trip Name
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[68px]">
                      Trip Type
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[145px]">
                      Vehicles
                    </th>
                    <th colSpan={3} className="border border-[#c7c9d1] px-2 py-1 text-center">
                      Students
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[68px] leading-tight">
                      Pickup-Drop Points
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[68px] leading-tight">
                      Point Without Student
                    </th>
                    <th colSpan={2} className="border border-[#c7c9d1] px-2 py-1 text-center">
                      Created By
                    </th>
                    <th colSpan={2} className="border border-[#c7c9d1] px-2 py-1 text-center">
                      Modified By
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-2 py-1.5 text-center w-[88px]">
                      Validity
                    </th>
                    <th colSpan={2} className="border border-[#c7c9d1] px-2 py-1 text-center">
                      Modify
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-1.5 py-1.5 text-center w-[58px]">
                      Schedule
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-1.5 py-1.5 text-center w-[54px] leading-tight">
                      Delete Trip
                    </th>
                    <th rowSpan={2} className="border border-[#c7c9d1] px-1.5 py-1.5 text-center w-[64px] leading-tight">
                      Download Trip
                    </th>
                  </tr>

                  {/* Sub-Header Row (#E6E6E6) */}
                  <tr className="bg-[#E6E6E6] text-[#111111] font-semibold">
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[48px]">Total</th>
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[60px]">Allocated</th>
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[72px] leading-tight">
                      Allocation Via
                    </th>
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[120px]">User</th>
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[108px]">Date</th>
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[120px]">User</th>
                    <th className="border border-[#c7c9d1] px-2 py-1 text-center w-[108px]">Date</th>
                    <th className="border border-[#c7c9d1] px-1.5 py-1 text-center w-[52px]">Vehicle</th>
                    <th className="border border-[#c7c9d1] px-1.5 py-1 text-center w-[60px] leading-tight">
                      Schedule Timing
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {visibleRows.length === 0 ? (
                    <tr>
                      <td colSpan={20} className="py-12 text-center text-[12px] text-[#666666] border-b border-[#e5e5e5]">
                        No trips found. Click <strong>+</strong> below to create a trip or use{" "}
                        <strong>Load Data</strong> to load country demo trips.
                      </td>
                    </tr>
                  ) : (
                    visibleRows.map((row) => {
                      const isExpired = row.validity === "Expired";
                      return (
                        <tr
                          key={row.id}
                          className="bg-white hover:bg-[#f2f6ff] transition-colors border-b border-[#e5e5e5]"
                        >
                          {/* School */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 leading-snug align-middle">
                            {row.school}
                          </td>

                          {/* Branch */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 leading-snug align-middle">
                            {row.branch}
                          </td>

                          {/* Trip Name */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 font-medium text-[#111111] align-middle">
                            {row.tripName}
                          </td>

                          {/* Trip Type */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 align-middle">
                            {row.tripType}
                          </td>

                          {/* Vehicles (right-aligned comma-separated plates) */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-right font-mono text-[10.5px] leading-snug align-middle">
                            {row.vehiclesList.length > 0 ? row.vehiclesList.join(" , ") : "--"}
                          </td>

                          {/* Students: Total (blue link number) */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-right font-semibold text-[#1542b7] align-middle tabular-nums">
                            {row.totalStudents}
                          </td>

                          {/* Students: Allocated */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-right text-[#222222] align-middle tabular-nums">
                            {row.allocatedStudents}
                          </td>

                          {/* Students: Allocation Via */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 align-middle">
                            {row.allocationVia}
                          </td>

                          {/* Pickup-Drop Points (blue number) */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-right font-semibold text-[#1542b7] align-middle tabular-nums">
                            {row.pickupDropPoints}
                          </td>

                          {/* Point Without Student */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-right text-[#222222] align-middle tabular-nums">
                            {row.pointsWithoutStudent}
                          </td>

                          {/* Created By: User */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 break-all text-[10.5px] align-middle">
                            {row.createdBy}
                          </td>

                          {/* Created By: Date */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-[10.5px] leading-snug align-middle">
                            {row.createdAt}
                          </td>

                          {/* Modified By: User */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 break-all text-[10.5px] align-middle">
                            {row.modifiedBy}
                          </td>

                          {/* Modified By: Date */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 text-[10.5px] leading-snug align-middle">
                            {row.modifiedAt}
                          </td>

                          {/* Validity */}
                          <td className="border-r border-[#e5e5e5] px-2 py-2 font-medium align-middle">
                            <span className={isExpired ? "text-[#d93025]" : "text-[#1542b7]"}>
                              {row.validity === "--" ? "Partially valid" : row.validity}
                            </span>
                          </td>

                          {/* Modify: Vehicle (Filled Pencil) */}
                          <td className="border-r border-[#e5e5e5] px-1 py-2 text-center align-middle">
                            <button
                              type="button"
                              onClick={() => setModifyingVehicleTrip(row)}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-[3px] text-[#666666] hover:text-[#234292] hover:bg-[#edf2ff] transition-colors cursor-pointer"
                              title="Modify Vehicle"
                              aria-label={`Modify vehicle for ${row.tripName}`}
                            >
                              <FilledPencilIcon />
                            </button>
                          </td>

                          {/* Modify: Schedule Timing (Filled Pencil) */}
                          <td className="border-r border-[#e5e5e5] px-1 py-2 text-center align-middle">
                            <button
                              type="button"
                              onClick={() => setModifyingScheduleTrip(row)}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-[3px] text-[#666666] hover:text-[#234292] hover:bg-[#edf2ff] transition-colors cursor-pointer"
                              title="Modify Schedule Timing"
                              aria-label={`Modify schedule timing for ${row.tripName}`}
                            >
                              <FilledPencilIcon />
                            </button>
                          </td>

                          {/* Schedule (Filled Pencil) */}
                          <td className="border-r border-[#e5e5e5] px-1 py-2 text-center align-middle">
                            <button
                              type="button"
                              onClick={() => setModifyingScheduleTrip(row)}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-[3px] text-[#666666] hover:text-[#234292] hover:bg-[#edf2ff] transition-colors cursor-pointer"
                              title="Schedule"
                              aria-label={`Edit schedule for ${row.tripName}`}
                            >
                              <FilledPencilIcon />
                            </button>
                          </td>

                          {/* Delete Trip (Filled Trash) */}
                          <td className="border-r border-[#e5e5e5] px-1 py-2 text-center align-middle">
                            <button
                              type="button"
                              onClick={() => setTripToDelete(row)}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-[3px] text-[#666666] hover:text-[#d93025] hover:bg-[#fff1f0] transition-colors cursor-pointer"
                              title="Delete Trip"
                              aria-label={`Delete ${row.tripName}`}
                            >
                              <FilledTrashIcon />
                            </button>
                          </td>

                          {/* Download Trip (Filled Download) */}
                          <td className="px-1 py-2 text-center align-middle">
                            <button
                              type="button"
                              onClick={() => alert(`Downloaded trip package for "${row.tripName}".`)}
                              className="inline-flex items-center justify-center w-6 h-6 rounded-[3px] text-[#666666] hover:text-[#234292] hover:bg-[#edf2ff] transition-colors cursor-pointer"
                              title="Download Trip"
                              aria-label={`Download ${row.tripName}`}
                            >
                              <FilledDownloadIcon />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Bottom Footer Bar (Matching Reference: Left Icons, Center Search + All Filter, Right Pagination) */}
            <footer className="h-[38px] min-h-[38px] bg-white border-t border-[#d6d9e0] px-3 flex items-center justify-between gap-3 shrink-0">
              {/* Left Action Icons */}
              <div className="flex items-center gap-1">
                <Link to="/find-travel">
                  <button
                    type="button"
                    className="w-7 h-7 rounded-[3px] inline-flex items-center justify-center text-[#234292] hover:bg-[#edf2ff] transition-colors cursor-pointer"
                    title="Add Trip"
                    aria-label="Add Trip"
                  >
                    <Plus className="w-4 h-4 stroke-[2.4]" />
                  </button>
                </Link>
                <button
                  type="button"
                  onClick={() => setTrips([...allTripsOverview])}
                  className="w-7 h-7 rounded-[3px] inline-flex items-center justify-center text-[#333333] hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Refresh"
                  aria-label="Refresh"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => alert("Exported KML file.")}
                  className="h-7 px-1.5 rounded-[3px] inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[#333333] hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Download KML"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>KML</span>
                </button>
                <button
                  type="button"
                  onClick={() => alert("Exported XLS sheet.")}
                  className="h-7 px-1.5 rounded-[3px] inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[#333333] hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Export XLS"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>XLS</span>
                </button>
              </div>

              {/* Center Search + Type Filter */}
              <div className="flex items-center gap-1.5">
                <input
                  id="ct-bottom-search"
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search..."
                  className="h-[26px] w-[150px] sm:w-[190px] px-2 text-[11px] bg-white border border-[#cccccc] rounded-none outline-none focus:border-[#234292]"
                />
                <Select
                  value={tripTypeFilter}
                  onValueChange={(val) => {
                    setTripTypeFilter(val);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-[26px] w-[110px] text-[11px] rounded-none border-[#cccccc] bg-white">
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent className="trip-select-content">
                    <SelectItem value="ALL">All</SelectItem>
                    <SelectItem value="Pickup">Pickup</SelectItem>
                    <SelectItem value="Drop">Drop</SelectItem>
                    <SelectItem value="Shuttle">Shuttle</SelectItem>
                  </SelectContent>
                </Select>
                <button
                  type="button"
                  onClick={() => setPage(1)}
                  className="w-[26px] h-[26px] inline-flex items-center justify-center text-[#333333] hover:text-[#234292] cursor-pointer"
                  title="Search"
                  aria-label="Search"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Right Pagination */}
              <div className="flex items-center gap-1.5 text-[11px] text-[#333333]">
                <Select
                  value={pageSize}
                  onValueChange={(val) => {
                    setPageSize(val);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-[24px] w-[68px] text-[11px] rounded-none border-[#cccccc] bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="trip-select-content">
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="1000">1000</SelectItem>
                  </SelectContent>
                </Select>

                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-6 h-6 inline-flex items-center justify-center text-[#444] disabled:opacity-40 hover:bg-slate-100 rounded cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="h-[24px] min-w-[28px] px-1.5 border border-[#cccccc] flex items-center justify-center text-[11px] font-medium bg-white">
                  {currentPage}
                </div>

                <button
                  type="button"
                  disabled={currentPage >= pageCount}
                  onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                  className="w-6 h-6 inline-flex items-center justify-center text-[#444] disabled:opacity-40 hover:bg-slate-100 rounded cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <span className="text-[11px] text-[#444] ml-1 whitespace-nowrap">
                  {firstRecord}-{lastRecord} ({filteredRows.length})
                </span>
              </div>
            </footer>
          </section>
        </div>
      </main>

      {/* MODAL 1: MODIFY VEHICLE */}
      <Dialog
        open={!!modifyingVehicleTrip}
        onOpenChange={(open) => !open && setModifyingVehicleTrip(null)}
      >
        <DialogContent className="routes-modal-content max-w-sm">
          <DialogHeader>
            <DialogTitle>Modify Assigned Vehicles</DialogTitle>
            <DialogDescription>
              Update buses assigned to <strong>{modifyingVehicleTrip?.tripName}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 text-[11px] flex flex-col gap-2">
            <label className="font-semibold">Select Buses:</label>
            <div className="flex flex-col gap-1 max-h-[150px] overflow-y-auto border border-border p-2">
              {activeBuses.map((b) => {
                const isSelected = modifyingVehicleTrip?.vehiclesList.includes(b.regNo);
                return (
                  <label
                    key={b.id}
                    className="flex items-center gap-2 cursor-pointer p-1 hover:bg-muted text-[10.5px]"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        if (!modifyingVehicleTrip) return;
                        const updated = e.target.checked
                          ? [...modifyingVehicleTrip.vehiclesList, b.regNo]
                          : modifyingVehicleTrip.vehiclesList.filter((r) => r !== b.regNo);
                        setModifyingVehicleTrip({
                          ...modifyingVehicleTrip,
                          vehiclesList: updated,
                          vehiclesCount: updated.length,
                        });
                      }}
                    />
                    <span>{b.regNo}</span>
                    <span className="text-[9.5px] text-muted-foreground ml-auto">
                      ({b.capacity} seats)
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          <DialogFooter className="mt-2 gap-2">
            <Button
              variant="outline"
              onClick={() => setModifyingVehicleTrip(null)}
              className="h-7 text-xs rounded-none"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (modifyingVehicleTrip) {
                  setTrips((prev) =>
                    prev.map((t) => (t.id === modifyingVehicleTrip.id ? modifyingVehicleTrip : t))
                  );
                }
                setModifyingVehicleTrip(null);
              }}
              className="h-7 text-xs rounded-none bg-[#234292] hover:bg-[#1d3678] text-white"
            >
              Save Vehicles
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: MODIFY SCHEDULE TIMING */}
      <Dialog
        open={!!modifyingScheduleTrip}
        onOpenChange={(open) => !open && setModifyingScheduleTrip(null)}
      >
        <DialogContent className="routes-modal-content max-w-sm">
          <DialogHeader>
            <DialogTitle>Modify Schedule Timing</DialogTitle>
            <DialogDescription>
              Select shift and operating window for <strong>{modifyingScheduleTrip?.tripName}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 text-[11px] flex flex-col gap-3">
            <div>
              <label className="font-semibold block mb-1">Company Shift Master:</label>
              <Select defaultValue="shift-1">
                <SelectTrigger className="find-field-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="find-select-content">
                  {SHIFTS.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[9.5px] text-muted-foreground">Start Time:</span>
                <Input value="06:30" readOnly className="find-field-input font-mono" />
              </div>
              <div>
                <span className="text-[9.5px] text-muted-foreground">End Time:</span>
                <Input value="09:00" readOnly className="find-field-input font-mono" />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-2 gap-2">
            <Button
              variant="outline"
              onClick={() => setModifyingScheduleTrip(null)}
              className="h-7 text-xs rounded-none"
            >
              Cancel
            </Button>
            <Button
              onClick={() => setModifyingScheduleTrip(null)}
              className="h-7 text-xs rounded-none bg-[#234292] hover:bg-[#1d3678] text-white"
            >
              Update Timing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MODAL 3: DELETE TRIP */}
      <Dialog open={!!tripToDelete} onOpenChange={(open) => !open && setTripToDelete(null)}>
        <DialogContent className="routes-modal-content max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Trip</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete trip <strong>{tripToDelete?.tripName}</strong>? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-3 gap-2">
            <Button
              variant="outline"
              onClick={() => setTripToDelete(null)}
              className="h-7 text-xs rounded-none"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteTrip}
              className="h-7 text-xs rounded-none"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
