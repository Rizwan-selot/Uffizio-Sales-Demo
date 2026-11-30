import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  ChevronUp,
  ChevronsUp,
  Filter,
  Search,
  X,
} from "lucide-react";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import {
  INITIAL_SAFETY_INCIDENTS,
  SafetyIncidentRow,
} from "@/components/dashboards/mock-dashboards-data";

export const Route = createFileRoute("/dashboard_/safety-incident-operation")({
  head: () => ({
    meta: [
      { title: "Safety Incident Operation | Uffizio ET SmartBus" },
      { name: "description", content: "Safety incident operations table for High, Medium, and Low severity student transport incidents." },
    ],
  }),
  component: SafetyIncidentOperationPage,
});

type SeverityFilter = "Total" | "High" | "Medium" | "Low";

function SafetyIncidentOperationPage() {
  const [rows, setRows] = useState<SafetyIncidentRow[]>(INITIAL_SAFETY_INCIDENTS);
  const [activeCard, setActiveCard] = useState<SeverityFilter>("Total");
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "Acknowledged" | "Pending">("ALL");
  const [selectedRow, setSelectedRow] = useState<SafetyIncidentRow | null>(null);

  const counts = useMemo(() => {
    const high = rows.filter((r) => r.severity === "High").length;
    const med = rows.filter((r) => r.severity === "Medium").length;
    const low = rows.filter((r) => r.severity === "Low").length;
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      total: pad(rows.length),
      high: pad(high),
      medium: pad(med),
      low: pad(low),
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((row) => {
      const sevMatch = activeCard === "Total" || row.severity === activeCard;
      const statusMatch = statusFilter === "ALL" || row.status === statusFilter;
      const searchMatch =
        !q ||
        row.school.toLowerCase().includes(q) ||
        row.vehicle.toLowerCase().includes(q) ||
        row.attendant.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.tripNameType.toLowerCase().includes(q);
      return sevMatch && statusMatch && searchMatch;
    });
  }, [rows, activeCard, statusFilter, searchQuery]);

  const toggleStatus = (id: string) => {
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
    key: SeverityFilter;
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
      value: counts.total,
      bg: "#edf5ff",
      activeBorder: "#3b82f6",
      textColor: "#1d70d8",
      icon: <AlertTriangle className="w-5 h-5 text-[#1d70d8] fill-[#1d70d8]/15" />,
    },
    {
      key: "High",
      label: "High",
      value: counts.high,
      bg: "#fde4e4",
      activeBorder: "#dc2626",
      textColor: "#dc2626",
      icon: <ChevronsUp className="w-5 h-5 text-[#dc2626]" />,
    },
    {
      key: "Medium",
      label: "Medium",
      value: counts.medium,
      bg: "#fef1db",
      activeBorder: "#d97706",
      textColor: "#d97706",
      icon: <ChevronsUp className="w-5 h-5 text-[#d97706]" />,
    },
    {
      key: "Low",
      label: "Low",
      value: counts.low,
      bg: "#e2f8e4",
      activeBorder: "#16a34a",
      textColor: "#16a34a",
      icon: <ChevronUp className="w-5 h-5 text-[#16a34a]" />,
    },
  ];

  return (
    <div className="et-dash-shell is-light">
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="safety-incident-operation" />

      <div className="et-dash-main h-screen overflow-hidden">
        {/* Top Royal Blue Header */}
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">Safety incident operation</span>
          <div className="et-dash-topbar-actions">
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Filter safety incidents"
              onClick={() => setFilterOpen((v) => !v)}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        {filterOpen && (
          <div className="bg-white border border-slate-200 rounded px-3 py-2 flex flex-wrap items-center gap-3 text-xs shadow-2xs">
            <div className="flex items-center gap-1.5 border border-slate-300 rounded px-2 py-1 bg-white">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search school, attendant, category..."
                className="outline-none text-xs w-56"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "ALL" | "Acknowledged" | "Pending")}
              className="border border-slate-300 rounded px-2 py-1 text-xs bg-white"
            >
              <option value="ALL">All Statuses</option>
              <option value="Acknowledged">Acknowledged</option>
              <option value="Pending">Pending</option>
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

        {/* Main White Panel */}
        <div className="flex-1 min-h-0 bg-white border border-slate-200 rounded-xs flex flex-col overflow-hidden">
          {/* 4 Severity Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-3 border-b border-slate-100">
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
                  className="rounded-md px-4 py-2.5 border text-left flex items-center justify-between transition-all hover:brightness-[0.98] cursor-pointer"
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
                  <th className="py-2.5 px-2.5 text-center">School :</th>
                  <th className="py-2.5 px-2.5 text-center">Vehicle :</th>
                  <th className="py-2.5 px-2.5 text-center">Plate Number :</th>
                  <th className="py-2.5 px-2.5 text-center">Driver :</th>
                  <th className="py-2.5 px-2.5 text-center">Driver ID :</th>
                  <th className="py-2.5 px-2.5 text-center">Attendant :</th>
                  <th className="py-2.5 px-2.5 text-center">Attendant ID :</th>
                  <th className="py-2.5 px-2.5 text-center">Category :</th>
                  <th className="py-2.5 px-2.5 text-center">Accident / Incident :</th>
                  <th className="py-2.5 px-2.5 text-center">Severity :</th>
                  <th className="py-2.5 px-2.5 text-center">Trip Name / Type :</th>
                  <th className="py-2.5 px-2.5 text-center">Student :</th>
                  <th className="py-2.5 px-2.5 text-center">Reporting Type :</th>
                  <th className="py-2.5 px-2.5 text-center">Status :</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="py-12 text-center text-slate-400 text-xs">
                      No safety incidents found for <strong>{activeCard}</strong> severity.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedRow(row)}
                      className="hover:bg-blue-50/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.school}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700 font-medium">{row.vehicle}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.plateNumber}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-500">{row.driver}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-500">{row.driverId}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.attendant}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.attendantId}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.category}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.accidentOrIncident}</td>
                      <td className="py-3.5 px-2.5 text-center font-semibold text-red-600">{row.severity}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700">{row.tripNameType}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-700 font-medium">{row.student}</td>
                      <td className="py-3.5 px-2.5 text-center text-slate-500">{row.reportingType}</td>
                      <td className="py-3.5 px-2.5 text-center">
                        <span
                          className={`inline-block min-w-[84px] px-3 py-1 rounded text-[11px] font-semibold ${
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

      {/* Safety Incident Modal */}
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
                Safety Incident — {selectedRow.category}
              </h3>
              <button type="button" onClick={() => setSelectedRow(null)}>
                <X className="w-4 h-4 text-slate-400 hover:text-slate-700" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 mb-4">
              <div><span className="text-slate-400">School:</span> <strong>{selectedRow.school}</strong></div>
              <div><span className="text-slate-400">Vehicle:</span> <strong>{selectedRow.vehicle}</strong></div>
              <div><span className="text-slate-400">Attendant:</span> <strong>{selectedRow.attendant} ({selectedRow.attendantId})</strong></div>
              <div><span className="text-slate-400">Trip:</span> <strong>{selectedRow.tripNameType}</strong></div>
              <div><span className="text-slate-400">Severity:</span> <strong className="text-red-600">{selectedRow.severity}</strong></div>
              <div><span className="text-slate-400">Students:</span> <strong>{selectedRow.student}</strong></div>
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
                onClick={() => toggleStatus(selectedRow.id)}
                className="px-3 py-1.5 rounded bg-[#213e8a] text-white text-xs font-semibold hover:bg-[#1a3270]"
              >
                {selectedRow.status === "Pending" ? "Acknowledge" : "Set Pending"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
