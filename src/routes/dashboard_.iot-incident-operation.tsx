import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertOctagon,
  AlertTriangle,
  Filter,
  Gauge,
  Lock,
  Radio,
  Search,
  X,
} from "lucide-react";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import {
  INITIAL_IOT_INCIDENTS,
  IotIncidentRow,
} from "@/components/dashboards/mock-dashboards-data";

export const Route = createFileRoute("/dashboard_/iot-incident-operation")({
  head: () => ({
    meta: [
      { title: "IOT Incident Operation | Uffizio ET SmartBus" },
      { name: "description", content: "Real-time IoT incident operations table for Overspeed, Motion, Panic, and Tamper alerts." },
    ],
  }),
  component: IotIncidentOperationPage,
});

type IotCardFilter = "Total" | "Motion" | "Panic" | "Overspeed" | "Tamper";

function IotIncidentOperationPage() {
  const [rows, setRows] = useState<IotIncidentRow[]>(INITIAL_IOT_INCIDENTS);
  const [activeCard, setActiveCard] = useState<IotCardFilter>("Total");
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "Pending" | "Acknowledged">("ALL");
  const [selectedRow, setSelectedRow] = useState<IotIncidentRow | null>(null);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      const cardMatch =
        activeCard === "Total" ||
        (activeCard === "Overspeed" && row.alertType === "Over Speed") ||
        (activeCard === "Motion" && row.alertType === "Motion") ||
        (activeCard === "Panic" && row.alertType === "Panic") ||
        (activeCard === "Tamper" && row.alertType === "Tamper");
      const statusMatch = statusFilter === "ALL" || row.status === statusFilter;
      const searchMatch =
        !q ||
        row.school.toLowerCase().includes(q) ||
        row.vehicle.toLowerCase().includes(q) ||
        row.plateNumber.toLowerCase().includes(q) ||
        row.alertType.toLowerCase().includes(q);
      return cardMatch && statusMatch && searchMatch;
    });
  }, [rows, activeCard, statusFilter, searchQuery]);

  const toggleAcknowledge = (id: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: r.status === "Pending" ? "Acknowledged" : "Pending" }
          : r
      )
    );
    setSelectedRow(null);
  };

  const summaryCards: Array<{
    key: IotCardFilter;
    label: string;
    value: string;
    bg: string;
    activeBorder: string;
    textColor: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "Total",
      label: "Total",
      value: "7796",
      bg: "#edf5ff",
      activeBorder: "#3b82f6",
      textColor: "#1d70d8",
      icon: <AlertTriangle className="w-5 h-5 text-[#1d70d8] fill-[#1d70d8]/15" />,
    },
    {
      key: "Motion",
      label: "Motion",
      value: "00",
      bg: "#fef3df",
      activeBorder: "#f59e0b",
      textColor: "#d97706",
      icon: <Radio className="w-5 h-5 text-[#d97706]" />,
    },
    {
      key: "Panic",
      label: "Panic",
      value: "00",
      bg: "#fde8e1",
      activeBorder: "#ea580c",
      textColor: "#dc4c18",
      icon: <AlertOctagon className="w-5 h-5 text-[#dc4c18]" />,
    },
    {
      key: "Overspeed",
      label: "Overspeed",
      value: "7264",
      bg: "#fde8ec",
      activeBorder: "#e11d48",
      textColor: "#d81b48",
      icon: <Gauge className="w-5 h-5 text-[#d81b48]" />,
    },
    {
      key: "Tamper",
      label: "Tamper",
      value: "00",
      bg: "#fdf8d2",
      activeBorder: "#ca8a04",
      textColor: "#b48a04",
      icon: <Lock className="w-5 h-5 text-[#b48a04]" />,
    },
  ];

  return (
    <div className="et-dash-shell is-light">
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="iot-incident-operation" />

      <div className="et-dash-main h-screen overflow-hidden">
        {/* Top Royal Blue Header */}
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">IOT incident operation</span>
          <div className="et-dash-topbar-actions">
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Filter incidents"
              onClick={() => setFilterOpen((v) => !v)}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Filter Bar (collapsible) */}
        {filterOpen && (
          <div className="bg-white border border-slate-200 rounded px-3 py-2 flex flex-wrap items-center gap-3 text-xs shadow-2xs">
            <div className="flex items-center gap-1.5 border border-slate-300 rounded px-2 py-1 bg-white">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search school, vehicle, plate..."
                className="outline-none text-xs w-52"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | "Pending" | "Acknowledged")}
              className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Acknowledged">Acknowledged</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("ALL");
                setActiveCard("Total");
              }}
              className="text-blue-700 hover:underline font-medium"
            >
              Reset
            </button>
          </div>
        )}

        {/* Main White Panel containing 5 KPI Cards + Full Table */}
        <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-xs flex flex-col overflow-hidden">
          {/* 5 Horizontal Pastel Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 p-3 border-b border-slate-100">
            {summaryCards.map((card) => {
              const isSelected = activeCard === card.key;
              return (
                <button
                  key={card.key}
                  type="button"
                  onClick={() => setActiveCard(card.key)}
                  style={{
                    backgroundColor: card.bg,
                    borderColor: isSelected ? card.activeBorder : "transparent",
                  }}
                  className="rounded-md px-3.5 py-2.5 border text-left flex items-center justify-between transition-all hover:brightness-[0.98] cursor-pointer"
                >
                  <div className="flex items-center justify-center">{card.icon}</div>
                  <div className="text-right">
                    <div
                      style={{ color: card.textColor }}
                      className="text-[11px] font-medium leading-tight"
                    >
                      {card.label}
                    </div>
                    <div
                      style={{ color: card.textColor }}
                      className="text-[20px] font-bold leading-tight mt-0.5"
                    >
                      {card.value}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Data Table */}
          <div className="flex-1 overflow-auto">
            <table className="w-full border-collapse text-[11.5px]">
              <thead className="sticky top-0 z-10 bg-[#eef3fa] border-b border-slate-200">
                <tr className="text-slate-600 font-semibold">
                  <th className="py-2.5 px-3 text-center">School :</th>
                  <th className="py-2.5 px-3 text-center">Vehicle :</th>
                  <th className="py-2.5 px-3 text-center">Plate Number :</th>
                  <th className="py-2.5 px-3 text-center">Driver :</th>
                  <th className="py-2.5 px-3 text-center">Driver ID :</th>
                  <th className="py-2.5 px-3 text-center">Attendant :</th>
                  <th className="py-2.5 px-3 text-center">Attendant ID :</th>
                  <th className="py-2.5 px-3 text-center">Alert type :</th>
                  <th className="py-2.5 px-3 text-center">Reporting Type :</th>
                  <th className="py-2.5 px-3 text-center">Status :</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400 text-xs">
                      No IoT incidents found for <strong>{activeCard}</strong>.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedRow(row)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3 text-center text-slate-700">{row.school}</td>
                      <td className="py-3 px-3 text-center text-slate-700 font-medium">{row.vehicle}</td>
                      <td className="py-3 px-3 text-center text-slate-700">{row.plateNumber}</td>
                      <td className="py-3 px-3 text-center text-slate-500">{row.driver}</td>
                      <td className="py-3 px-3 text-center text-slate-500">{row.driverId}</td>
                      <td className="py-3 px-3 text-center text-slate-500">{row.attendant}</td>
                      <td className="py-3 px-3 text-center text-slate-500">{row.attendantId}</td>
                      <td className="py-3 px-3 text-center font-medium text-red-600">{row.alertType}</td>
                      <td className="py-3 px-3 text-center text-slate-500">{row.reportingType}</td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-block min-w-[78px] px-3 py-1 rounded text-[11px] font-semibold ${
                            row.status === "Acknowledged"
                              ? "bg-[#4f8f1c] text-white"
                              : "bg-[#fce7c3] text-[#c77d0a]"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Incident Action Modal */}
      {selectedRow && (
        <div
          className="fixed inset-0 z-[2000] bg-black/45 flex items-center justify-center p-4"
          onClick={() => setSelectedRow(null)}
        >
          <div
            className="bg-white rounded-md shadow-xl w-full max-w-md p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="text-sm font-bold text-slate-800">
                IoT Incident — {selectedRow.vehicle}
              </h3>
              <button type="button" onClick={() => setSelectedRow(null)}>
                <X className="w-4 h-4 text-slate-400 hover:text-slate-700" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 mb-4">
              <div><span className="text-slate-400">School:</span> <strong>{selectedRow.school}</strong></div>
              <div><span className="text-slate-400">Plate:</span> <strong>{selectedRow.plateNumber}</strong></div>
              <div><span className="text-slate-400">Alert Type:</span> <strong className="text-red-600">{selectedRow.alertType}</strong></div>
              <div><span className="text-slate-400">Recorded Speed:</span> <strong>{selectedRow.speed || "90 km/h"}</strong></div>
              <div><span className="text-slate-400">Time:</span> <strong>{selectedRow.timestamp}</strong></div>
              <div><span className="text-slate-400">Status:</span> <strong>{selectedRow.status}</strong></div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="px-3 py-1.5 rounded border border-slate-300 text-xs text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => toggleAcknowledge(selectedRow.id)}
                className="px-3 py-1.5 rounded bg-[#213e8a] text-white text-xs font-semibold hover:bg-[#1a3270]"
              >
                {selectedRow.status === "Pending" ? "Acknowledge Incident" : "Mark Pending"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
