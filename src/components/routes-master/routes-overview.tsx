import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  FileUp,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import {
  RouteItem,
  SCHOOLS_BY_TRANSPORTER,
  TRANSPORTERS,
} from "./mock-routes-data";

interface RoutesOverviewProps {
  routes: RouteItem[];
  onAddRoute: () => void;
  onViewRoute: (route: RouteItem) => void;
  onEditRoute: (route: RouteItem) => void;
  onDeleteRoute: (routeId: string) => void;
  onUploadKml: () => void;
}

export function RoutesOverview({
  routes,
  onAddRoute,
  onViewRoute,
  onEditRoute,
  onDeleteRoute,
  onUploadKml,
}: RoutesOverviewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTransporter, setSelectedTransporter] = useState<string>("ALL");
  const [selectedSchool, setSelectedSchool] = useState<string>("ALL");
  const [selectedCreatedBy, setSelectedCreatedBy] = useState<string>("ALL");
  const [dateRange, setDateRange] = useState<string>("");

  const [selectedRows, setSelectedRows] = useState<Record<string, boolean>>({});
  const [pageSize, setPageSize] = useState<string>("10");
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Sorting
  const [sortField, setSortField] = useState<keyof RouteItem>("createdAt");
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  // Deletion dialog states
  const [routeToDelete, setRouteToDelete] = useState<RouteItem | null>(null);
  const [inUseErrorRoute, setInUseErrorRoute] = useState<RouteItem | null>(null);

  // Waypoints popup state
  const [waypointPopupRoute, setWaypointPopupRoute] = useState<RouteItem | null>(null);

  // Available schools based on selected transporter
  const availableSchools = useMemo(() => {
    if (selectedTransporter === "ALL") {
      return Array.from(new Set(Object.values(SCHOOLS_BY_TRANSPORTER).flat()));
    }
    return SCHOOLS_BY_TRANSPORTER[selectedTransporter] || [];
  }, [selectedTransporter]);

  // Unique creators
  const creators = useMemo(() => {
    return Array.from(new Set(routes.map((r) => r.createdBy)));
  }, [routes]);

  // Filtering
  const filteredRoutes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return routes.filter((route) => {
      const matchSearch =
        !q ||
        route.routeName.toLowerCase().includes(q) ||
        route.routeCode.toLowerCase().includes(q);

      const matchTransporter =
        selectedTransporter === "ALL" || route.transporter === selectedTransporter;

      const matchSchool =
        selectedSchool === "ALL" || route.school === selectedSchool;

      const matchCreator =
        selectedCreatedBy === "ALL" || route.createdBy === selectedCreatedBy;

      return matchSearch && matchTransporter && matchSchool && matchCreator;
    });
  }, [routes, searchTerm, selectedTransporter, selectedSchool, selectedCreatedBy]);

  // Sorting logic
  const sortedRoutes = useMemo(() => {
    return [...filteredRoutes].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortAsc ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [filteredRoutes, sortField, sortAsc]);

  // Pagination
  const totalRecords = sortedRoutes.length;
  const numPageSize = Number(pageSize);
  const totalPages = Math.max(1, Math.ceil(totalRecords / numPageSize));
  const activePage = Math.min(currentPage, totalPages);
  const startIndex = (activePage - 1) * numPageSize;
  const visibleRoutes = sortedRoutes.slice(startIndex, startIndex + numPageSize);

  const handleSelectAll = (checked: boolean) => {
    const newSelected: Record<string, boolean> = {};
    if (checked) {
      visibleRoutes.forEach((r) => {
        newSelected[r.id] = true;
      });
    }
    setSelectedRows(newSelected);
  };

  const isAllVisibleSelected =
    visibleRoutes.length > 0 && visibleRoutes.every((r) => selectedRows[r.id]);

  const handleSort = (field: keyof RouteItem) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleDeleteClick = (route: RouteItem) => {
    if (route.inUse) {
      setInUseErrorRoute(route);
    } else {
      setRouteToDelete(route);
    }
  };

  const confirmDelete = () => {
    if (routeToDelete) {
      onDeleteRoute(routeToDelete.id);
      setRouteToDelete(null);
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedTransporter("ALL");
    setSelectedSchool("ALL");
    setSelectedCreatedBy("ALL");
    setDateRange("");
    setCurrentPage(1);
  };

  return (
    <div className="routes-overview-container">
      {/* Top Header */}
      <div className="routes-header-bar">
        <div>
          <div className="routes-breadcrumbs">
            <span>Settings</span>
            <span className="breadcrumb-separator">&gt;</span>
            <span>Master</span>
            <span className="breadcrumb-separator">&gt;</span>
            <span className="breadcrumb-current">Routes</span>
          </div>
          <h1 className="routes-page-title">Routes</h1>
        </div>

        <Button
          onClick={onAddRoute}
          className="routes-add-btn"
          type="button"
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Add Route
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="routes-filter-bar">
        <div className="routes-search-box">
          <Input
            placeholder="Search route name / code"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="routes-filter-input"
          />
        </div>

        <Select
          value={selectedTransporter}
          onValueChange={(val) => {
            setSelectedTransporter(val);
            setSelectedSchool("ALL");
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="routes-filter-select">
            <SelectValue placeholder="Transporter" />
          </SelectTrigger>
          <SelectContent className="trip-select-content">
            <SelectItem value="ALL">All Transporters</SelectItem>
            {TRANSPORTERS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedSchool}
          onValueChange={(val) => {
            setSelectedSchool(val);
            setCurrentPage(1);
          }}
          disabled={selectedTransporter === "ALL" && false}
        >
          <SelectTrigger className="routes-filter-select">
            <SelectValue placeholder="School" />
          </SelectTrigger>
          <SelectContent className="trip-select-content">
            <SelectItem value="ALL">All Schools</SelectItem>
            {availableSchools.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={selectedCreatedBy}
          onValueChange={(val) => {
            setSelectedCreatedBy(val);
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="routes-filter-select">
            <SelectValue placeholder="Created By" />
          </SelectTrigger>
          <SelectContent className="trip-select-content">
            <SelectItem value="ALL">All Creators</SelectItem>
            {creators.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          placeholder="Created Date range"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="routes-filter-input routes-date-input"
        />

        {(searchTerm ||
          selectedTransporter !== "ALL" ||
          selectedSchool !== "ALL" ||
          selectedCreatedBy !== "ALL" ||
          dateRange) && (
          <Button
            variant="ghost"
            onClick={clearFilters}
            className="routes-clear-btn"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Routes Table */}
      <div className="routes-table-container">
        <div className="sb-table-scroller">
          <table className="sb-trip-table routes-main-table">
            <thead>
              <tr className="sb-group-header">
                <th style={{ width: "36px", textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={isAllVisibleSelected}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="routes-checkbox"
                  />
                </th>
                <th
                  onClick={() => handleSort("transporter")}
                  className="routes-th-sortable"
                  style={{ width: "120px" }}
                >
                  Transporter {sortField === "transporter" && (sortAsc ? "▲" : "▼")}
                </th>
                <th
                  onClick={() => handleSort("school")}
                  className="routes-th-sortable"
                  style={{ width: "110px" }}
                >
                  School {sortField === "school" && (sortAsc ? "▲" : "▼")}
                </th>
                <th
                  onClick={() => handleSort("routeName")}
                  className="routes-th-sortable"
                  style={{ width: "130px" }}
                >
                  Route Name {sortField === "routeName" && (sortAsc ? "▲" : "▼")}
                </th>
                <th
                  onClick={() => handleSort("routeCode")}
                  className="routes-th-sortable"
                  style={{ width: "95px" }}
                >
                  Route Code {sortField === "routeCode" && (sortAsc ? "▲" : "▼")}
                </th>
                <th style={{ width: "140px" }}>Description</th>
                <th style={{ width: "120px" }}>Start Point</th>
                <th
                  onClick={() => handleSort("waypoints")}
                  className="routes-th-sortable"
                  style={{ width: "75px" }}
                >
                  Waypoints
                </th>
                <th style={{ width: "120px" }}>End Point</th>
                <th
                  onClick={() => handleSort("createdBy")}
                  className="routes-th-sortable"
                  style={{ width: "90px" }}
                >
                  Created By {sortField === "createdBy" && (sortAsc ? "▲" : "▼")}
                </th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="routes-th-sortable"
                  style={{ width: "125px" }}
                >
                  Created Date {sortField === "createdAt" && (sortAsc ? "▲" : "▼")}
                </th>
                <th style={{ width: "80px", textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRoutes.length === 0 ? (
                <tr>
                  <td colSpan={12} className="trip-empty-state">
                    No routes found. Click <strong>+ Add Route</strong> or{" "}
                    <strong>Upload KML</strong> to get started.
                  </td>
                </tr>
              ) : (
                visibleRoutes.map((route) => (
                  <tr key={route.id}>
                    <td style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={!!selectedRows[route.id]}
                        onChange={(e) =>
                          setSelectedRows((prev) => ({
                            ...prev,
                            [route.id]: e.target.checked,
                          }))
                        }
                        className="routes-checkbox"
                      />
                    </td>
                    <td>{route.transporter}</td>
                    <td>{route.school}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onViewRoute(route)}
                        className="routes-name-link"
                        title="Click to view route details"
                      >
                        {route.routeName}
                      </button>
                    </td>
                    <td>
                      <span className="routes-code-badge">{route.routeCode}</span>
                    </td>
                    <td title={route.description} className="trip-overflow-cell">
                      {route.description
                        ? route.description.length > 40
                          ? `${route.description.slice(0, 40)}...`
                          : route.description
                        : "—"}
                    </td>
                    <td>{route.startPoint.name}</td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        type="button"
                        onClick={() => setWaypointPopupRoute(route)}
                        className="routes-waypoint-count-pill"
                        title="Click to view waypoints"
                      >
                        {route.waypoints.length}
                      </button>
                    </td>
                    <td>{route.endPoint.name}</td>
                    <td>{route.createdBy}</td>
                    <td className="trip-date-cell">{route.createdAt}</td>
                    <td style={{ textAlign: "center" }}>
                      <div className="routes-actions-cell">
                        <button
                          type="button"
                          onClick={() => onViewRoute(route)}
                          className="routes-action-icon-btn"
                          title="View Route"
                        >
                          <Eye className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditRoute(route)}
                          className="routes-action-icon-btn"
                          title="Edit Route"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(route)}
                          className="routes-action-icon-btn routes-action-delete"
                          title="Delete Route"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer Toolbar */}
      <div className="routes-footer-toolbar">
        <div className="routes-pagination-left">
          <span>Rows per page:</span>
          <Select
            value={pageSize}
            onValueChange={(val) => {
              setPageSize(val);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="trip-page-size-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="trip-select-content">
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>

          <span className="routes-count-label">
            Showing {totalRecords === 0 ? 0 : startIndex + 1}–
            {Math.min(startIndex + numPageSize, totalRecords)} of {totalRecords}
          </span>

          <div className="routes-page-buttons">
            <button
              type="button"
              disabled={activePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="trip-pagination-button"
            >
              <ChevronLeft />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
              <button
                key={pg}
                type="button"
                onClick={() => setCurrentPage(pg)}
                className={`routes-page-num${pg === activePage ? " is-active" : ""}`}
              >
                {pg}
              </button>
            ))}
            <button
              type="button"
              disabled={activePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="trip-pagination-button"
            >
              <ChevronRight />
            </button>
          </div>
        </div>

        <Button
          type="button"
          onClick={onUploadKml}
          className="routes-upload-kml-btn"
        >
          <FileUp className="mr-1.5 h-3.5 w-3.5" />
          Upload KML
        </Button>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={!!routeToDelete}
        onOpenChange={(open) => !open && setRouteToDelete(null)}
      >
        <DialogContent className="routes-modal-content">
          <DialogHeader>
            <DialogTitle>Delete Route</DialogTitle>
            <DialogDescription>
              Delete route <strong>{routeToDelete?.routeName}</strong>? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setRouteToDelete(null)}
              className="routes-modal-btn"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              className="routes-modal-btn"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* In-Use Blocked Error Modal (MSG-12) */}
      <Dialog
        open={!!inUseErrorRoute}
        onOpenChange={(open) => !open && setInUseErrorRoute(null)}
      >
        <DialogContent className="routes-modal-content">
          <DialogHeader>
            <DialogTitle className="text-destructive">Cannot Delete Route</DialogTitle>
            <DialogDescription className="text-sm">
              Route <strong>{inUseErrorRoute?.routeName}</strong> is currently in use
              in active trip(s) or schedules and cannot be deleted. (MSG-12)
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button
              onClick={() => setInUseErrorRoute(null)}
              className="routes-modal-btn bg-primary text-primary-foreground"
            >
              Understood
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Waypoints List Popup Modal */}
      <Dialog
        open={!!waypointPopupRoute}
        onOpenChange={(open) => !open && setWaypointPopupRoute(null)}
      >
        <DialogContent className="routes-modal-content max-w-md">
          <DialogHeader>
            <DialogTitle>
              Waypoints: {waypointPopupRoute?.routeName} ({waypointPopupRoute?.waypoints.length})
            </DialogTitle>
            <DialogDescription>
              Ordered stops along this route path.
            </DialogDescription>
          </DialogHeader>
          <div className="routes-waypoint-list-popup">
            {waypointPopupRoute?.waypoints.length === 0 ? (
              <div className="p-3 text-xs text-muted-foreground text-center">
                No intermediate waypoints defined.
              </div>
            ) : (
              waypointPopupRoute?.waypoints.map((wp) => (
                <div key={wp.id} className="routes-waypoint-popup-item">
                  <span className="routes-wp-seq">{wp.sequence}</span>
                  <div className="routes-wp-info">
                    <span className="routes-wp-name">{wp.name}</span>
                    <span className="routes-wp-coords">
                      Lat: {wp.lat.toFixed(5)}, Lng: {wp.lng.toFixed(5)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              onClick={() => setWaypointPopupRoute(null)}
              className="routes-modal-btn"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
