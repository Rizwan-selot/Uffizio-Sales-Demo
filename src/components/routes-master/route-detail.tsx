import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker as LeafletMarker, Polyline as LeafletPolyline } from "leaflet";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  GripVertical,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
  RouteItem,
  SCHOOLS_BY_TRANSPORTER,
  TRANSPORTERS,
  Waypoint,
} from "./mock-routes-data";

interface RouteDetailProps {
  mode: "add" | "view" | "edit";
  initialRoute?: RouteItem | null;
  existingRoutes: RouteItem[];
  onSave: (savedRoute: RouteItem) => void;
  onCancel: () => void;
  onSwitchToEdit?: () => void;
}

type MapTool = "none" | "start" | "waypoint" | "end";

export function RouteDetail({
  mode,
  initialRoute,
  existingRoutes,
  onSave,
  onCancel,
  onSwitchToEdit,
}: RouteDetailProps) {
  const isView = mode === "view";
  const isEdit = mode === "edit";
  const isAdd = mode === "add";

  // Form states
  const [transporter, setTransporter] = useState(initialRoute?.transporter || TRANSPORTERS[0]);
  const [school, setSchool] = useState(initialRoute?.school || "");
  const [routeName, setRouteName] = useState(initialRoute?.routeName || "");
  const [routeCode, setRouteCode] = useState(initialRoute?.routeCode || "");
  const [description, setDescription] = useState(initialRoute?.description || "");
  const creationSource = initialRoute?.source || "Manual";

  // Start point
  const [startSearch, setStartSearch] = useState("");
  const [startName, setStartName] = useState(initialRoute?.startPoint.name || "Al Nahda Central");
  const [startLat, setStartLat] = useState(initialRoute?.startPoint.lat || 25.3122);
  const [startLng, setStartLng] = useState(initialRoute?.startPoint.lng || 55.3725);

  // Waypoints
  const [waypoints, setWaypoints] = useState<Waypoint[]>(
    initialRoute?.waypoints
      ? [...initialRoute.waypoints]
      : [
          { id: "wp-init-1", name: "Al Nahda Park Stop", lat: 25.321, lng: 55.378, sequence: 1 },
          { id: "wp-init-2", name: "Sahara Gate 3", lat: 25.334, lng: 55.385, sequence: 2 },
        ]
  );

  // End point
  const [endSearch, setEndSearch] = useState("");
  const [endName, setEndName] = useState(initialRoute?.endPoint.name || "Sharjah Intl Academy");
  const [endLat, setEndLat] = useState(initialRoute?.endPoint.lat || 25.358);
  const [endLng, setEndLng] = useState(initialRoute?.endPoint.lng || 55.412);

  // Map search query
  const [mapSearchQuery, setMapSearchQuery] = useState("");

  // Map active tool state
  const [activeTool, setActiveTool] = useState<MapTool>("none");

  // History for Undo tool
  const [historyStack, setHistoryStack] = useState<{
    start: { lat: number; lng: number; name: string };
    waypoints: Waypoint[];
    end: { lat: number; lng: number; name: string };
  }[]>([]);

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loopWarningModal, setLoopWarningModal] = useState<boolean>(false);
  const [unsavedChangesModal, setUnsavedChangesModal] = useState<boolean>(false);

  // Leaflet references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<LeafletMarker[]>([]);
  const polylineRef = useRef<LeafletPolyline | null>(null);

  // Available schools for current transporter
  const availableSchools = SCHOOLS_BY_TRANSPORTER[transporter] || [];

  // Auto-set first school when transporter changes in Add mode
  useEffect(() => {
    if (isAdd && availableSchools.length > 0 && (!school || !availableSchools.includes(school))) {
      setSchool(availableSchools[0]);
    }
  }, [transporter, isAdd, availableSchools, school]);

  // Calculate live road metrics
  const pathCoordinates: [number, number][] = [
    [startLat, startLng],
    ...waypoints.map((w) => [w.lat, w.lng] as [number, number]),
    [endLat, endLng],
  ];

  // Simple haversine-based distance calculation for preview
  const calculatedDistanceKm = pathCoordinates.reduce((acc, curr, idx) => {
    if (idx === 0) return 0;
    const prev = pathCoordinates[idx - 1];
    const dLat = ((curr[0] - prev[0]) * Math.PI) / 180;
    const dLng = ((curr[1] - prev[1]) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((prev[0] * Math.PI) / 180) *
        Math.cos((curr[0] * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return acc + 6371 * c;
  }, 0);

  const roundedDistance = Number(calculatedDistanceKm.toFixed(1));
  const estimatedDurationMin = Math.max(5, Math.round(roundedDistance * 2.2));

  // Push history before changes
  const saveStateToHistory = () => {
    setHistoryStack((prev) => [
      ...prev.slice(-10),
      {
        start: { lat: startLat, lng: startLng, name: startName },
        waypoints: [...waypoints],
        end: { lat: endLat, lng: endLng, name: endName },
      },
    ]);
  };

  // Initialize and update Leaflet Map
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current) return;
      const L = await import("leaflet");

      if (!mapInstanceRef.current && isMounted) {
        const map = L.map(mapContainerRef.current, {
          zoomControl: false,
        }).setView([startLat, startLng], 12);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        }).addTo(map);

        L.control.zoom({ position: "topright" }).addTo(map);
        mapInstanceRef.current = map;

        // Handle map click according to active tool
        map.on("click", (e) => {
          const { lat, lng } = e.latlng;
          const roundedLat = Number(lat.toFixed(6));
          const roundedLng = Number(lng.toFixed(6));

          if (activeToolRef.current === "start") {
            saveStateToHistory();
            setStartLat(roundedLat);
            setStartLng(roundedLng);
            setStartName(`Point at ${roundedLat.toFixed(3)}, ${roundedLng.toFixed(3)}`);
            setActiveTool("none");
          } else if (activeToolRef.current === "end") {
            saveStateToHistory();
            setEndLat(roundedLat);
            setEndLng(roundedLng);
            setEndName(`Point at ${roundedLat.toFixed(3)}, ${roundedLng.toFixed(3)}`);
            setActiveTool("none");
          } else if (activeToolRef.current === "waypoint") {
            if (waypointsRef.current.length >= 25) {
              alert("Maximum 25 waypoints allowed for manual routes. (MSG-11)");
              setActiveTool("none");
              return;
            }
            saveStateToHistory();
            const newWp: Waypoint = {
              id: `wp-${Date.now()}`,
              name: `Stop ${waypointsRef.current.length + 1}`,
              lat: roundedLat,
              lng: roundedLng,
              sequence: waypointsRef.current.length + 1,
            };
            setWaypoints((prev) => [...prev, newWp]);
          }
        });
      }

      const map = mapInstanceRef.current;
      if (!map) return;

      // Clear existing markers
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (polylineRef.current) {
        polylineRef.current.remove();
        polylineRef.current = null;
      }

      // Icon generators
      const createCustomIcon = (label: string, bgClass: string) =>
        L.divIcon({
          className: "custom-leaflet-marker",
          html: `<div class="marker-circle ${bgClass}">${label}</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });

      // 1. Start Marker
      const startMarker = L.marker([startLat, startLng], {
        icon: createCustomIcon("S", "marker-start"),
        draggable: !isView,
      }).addTo(map);
      startMarker.bindTooltip(`<strong>Start:</strong> ${startName}`);

      startMarker.on("dragend", () => {
        const pos = startMarker.getLatLng();
        saveStateToHistory();
        setStartLat(Number(pos.lat.toFixed(6)));
        setStartLng(Number(pos.lng.toFixed(6)));
      });
      markersRef.current.push(startMarker);

      // 2. Waypoint Markers
      waypoints.forEach((wp) => {
        const wpMarker = L.marker([wp.lat, wp.lng], {
          icon: createCustomIcon(`${wp.sequence}`, "marker-waypoint"),
          draggable: !isView,
        }).addTo(map);
        wpMarker.bindTooltip(`<strong>Stop ${wp.sequence}:</strong> ${wp.name}`);

        wpMarker.on("dragend", () => {
          const pos = wpMarker.getLatLng();
          saveStateToHistory();
          setWaypoints((prev) =>
            prev.map((item) =>
              item.id === wp.id
                ? {
                    ...item,
                    lat: Number(pos.lat.toFixed(6)),
                    lng: Number(pos.lng.toFixed(6)),
                  }
                : item
            )
          );
        });
        markersRef.current.push(wpMarker);
      });

      // 3. End Marker
      const endMarker = L.marker([endLat, endLng], {
        icon: createCustomIcon("E", "marker-end"),
        draggable: !isView,
      }).addTo(map);
      endMarker.bindTooltip(`<strong>End:</strong> ${endName}`);

      endMarker.on("dragend", () => {
        const pos = endMarker.getLatLng();
        saveStateToHistory();
        setEndLat(Number(pos.lat.toFixed(6)));
        setEndLng(Number(pos.lng.toFixed(6)));
      });
      markersRef.current.push(endMarker);

      // 4. Draw Polyline
      const polyline = L.polyline(pathCoordinates, {
        color: "#2563eb",
        weight: 4,
        opacity: 0.85,
        smoothFactor: 1,
      }).addTo(map);
      polylineRef.current = polyline;

      // Fit bounds
      if (pathCoordinates.length > 0) {
        map.fitBounds(polyline.getBounds(), { padding: [40, 40], maxZoom: 14 });
      }
    }

    initMap();

    return () => {
      isMounted = false;
    };
  }, [startLat, startLng, waypoints, endLat, endLng, isView]);

  // Keep activeTool and waypoints in refs for map event handler
  const activeToolRef = useRef(activeTool);
  useEffect(() => {
    activeToolRef.current = activeTool;
  }, [activeTool]);

  const waypointsRef = useRef(waypoints);
  useEffect(() => {
    waypointsRef.current = waypoints;
  }, [waypoints]);

  // Waypoint operations
  const handleRemoveWaypoint = (id: string) => {
    saveStateToHistory();
    setWaypoints((prev) => {
      const filtered = prev.filter((w) => w.id !== id);
      return filtered.map((w, index) => ({ ...w, sequence: index + 1 }));
    });
  };

  const handleMoveWaypoint = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === waypoints.length - 1)
    ) {
      return;
    }
    saveStateToHistory();
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const newItems = [...waypoints];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setWaypoints(newItems.map((w, idx) => ({ ...w, sequence: idx + 1 })));
  };

  const handleUndo = () => {
    if (historyStack.length === 0) return;
    const last = historyStack[historyStack.length - 1];
    setStartLat(last.start.lat);
    setStartLng(last.start.lng);
    setStartName(last.start.name);
    setWaypoints(last.waypoints);
    setEndLat(last.end.lat);
    setEndLng(last.end.lng);
    setEndName(last.end.name);
    setHistoryStack((prev) => prev.slice(0, -1));
  };

  const handleClearPoints = () => {
    if (confirm("Clear all intermediate waypoints?")) {
      saveStateToHistory();
      setWaypoints([]);
    }
  };

  const handleMapSearch = () => {
    const q = mapSearchQuery.trim();
    if (!q || !mapInstanceRef.current) return;

    // Check if coordinates format: lat,lng
    if (q.includes(",")) {
      const [latStr, lngStr] = q.split(",");
      const lat = parseFloat(latStr.trim());
      const lng = parseFloat(lngStr.trim());
      if (!isNaN(lat) && !isNaN(lng)) {
        mapInstanceRef.current.setView([lat, lng], 14);
        return;
      }
    }

    // Preset location jump for mock
    if (q.toLowerCase().includes("dubai")) {
      mapInstanceRef.current.setView([25.2048, 55.2708], 13);
    } else if (q.toLowerCase().includes("sharjah")) {
      mapInstanceRef.current.setView([25.358, 55.412], 13);
    } else if (q.toLowerCase().includes("al ain")) {
      mapInstanceRef.current.setView([24.234, 55.748], 13);
    } else {
      alert(`Location search for "${q}" simulated.`);
    }
  };

  // Validation & Save
  const handleValidateAndSave = () => {
    const newErrors: Record<string, string> = {};

    if (!transporter) newErrors.transporter = "Transporter is required. (MSG-03)";
    if (!school) newErrors.school = "School is required. (MSG-03)";
    if (!routeName.trim()) newErrors.routeName = "Route Name is required. (MSG-03)";
    if (!routeCode.trim()) newErrors.routeCode = "Route Code is required. (MSG-03)";
    if (!startName.trim()) newErrors.startName = "Start point name is required.";
    if (!endName.trim()) newErrors.endName = "End point name is required.";

    // Uniqueness checks (case-insensitive)
    const codeDuplicate = existingRoutes.some(
      (r) =>
        r.id !== initialRoute?.id &&
        r.transporter === transporter &&
        r.routeCode.trim().toLowerCase() === routeCode.trim().toLowerCase()
    );
    if (codeDuplicate) {
      newErrors.routeCode = `Route Code '${routeCode}' already exists for this Transporter. (MSG-04)`;
    }

    const nameDuplicate = existingRoutes.some(
      (r) =>
        r.id !== initialRoute?.id &&
        r.transporter === transporter &&
        r.school === school &&
        r.routeName.trim().toLowerCase() === routeName.trim().toLowerCase()
    );
    if (nameDuplicate) {
      newErrors.routeName = `Route Name already exists for this School. (MSG-04)`;
    }

    // Check Start == End loop warning
    const isLoop =
      Math.abs(startLat - endLat) < 0.0001 && Math.abs(startLng - endLng) < 0.0001;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    if (isLoop) {
      setLoopWarningModal(true);
      return;
    }

    commitSave();
  };

  const commitSave = () => {
    const now = new Date();
    const dateFormatted = `${now.getDate().toString().padStart(2, "0")}-Nov-2026 15:30`;

    const saved: RouteItem = {
      id: initialRoute?.id || `rt-${Date.now()}`,
      transporter,
      school,
      routeName: routeName.trim(),
      routeCode: routeCode.trim().toUpperCase(),
      description: description.trim(),
      startPoint: { name: startName, lat: startLat, lng: startLng },
      waypoints: waypoints,
      endPoint: { name: endName, lat: endLat, lng: endLng },
      pathCoords: pathCoordinates,
      distanceKm: roundedDistance,
      durationMin: estimatedDurationMin,
      createdBy: initialRoute?.createdBy || "Admin User",
      createdAt: initialRoute?.createdAt || dateFormatted,
      modifiedBy: "Admin User",
      modifiedAt: dateFormatted,
      source: creationSource,
      inUse: initialRoute?.inUse || false,
    };

    onSave(saved);
  };

  const handleReset = () => {
    if (confirm("Reset all form fields and points to initial values?")) {
      setRouteName("");
      setRouteCode("");
      setDescription("");
      setWaypoints([]);
      setErrors({});
    }
  };

  return (
    <div className="route-detail-page">
      {/* Detail Header Bar */}
      <div className="route-detail-header-bar">
        <div className="routes-breadcrumbs">
          <span>Settings</span>
          <span className="breadcrumb-separator">&gt;</span>
          <span>Master</span>
          <span className="breadcrumb-separator">&gt;</span>
          <span>Routes</span>
          <span className="breadcrumb-separator">&gt;</span>
          <span className="breadcrumb-current">
            {isAdd && "Add Route"}
            {isEdit && `Edit Route – ${initialRoute?.routeName}`}
            {isView && `View Route – ${initialRoute?.routeName}`}
          </span>
        </div>
        <h1 className="route-detail-title">
          {isAdd && "Add Route"}
          {isEdit && `Edit Route – ${initialRoute?.routeName}`}
          {isView && `View Route – ${initialRoute?.routeName}`}
        </h1>
      </div>

      {/* Main Split Layout */}
      <div className="route-detail-split-layout">
        {/* Left Partition: Configuration Parameters */}
        <div className="route-detail-left-panel">
          {/* SECTION A: ROUTE INFORMATION */}
          <div className="detail-form-section">
            <h2 className="detail-section-title">ROUTE INFORMATION</h2>

            <div className="detail-field-group">
              <label>Transporter *</label>
              <Select
                value={transporter}
                onValueChange={(val) => {
                  setTransporter(val);
                  setSchool(SCHOOLS_BY_TRANSPORTER[val]?.[0] || "");
                }}
                disabled={isView || isEdit}
              >
                <SelectTrigger className="detail-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="trip-select-content">
                  {TRANSPORTERS.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.transporter && <span className="detail-error">{errors.transporter}</span>}
            </div>

            <div className="detail-field-group">
              <label>School *</label>
              <Select
                value={school}
                onValueChange={setSchool}
                disabled={isView}
              >
                <SelectTrigger className="detail-input">
                  <SelectValue placeholder="Select school" />
                </SelectTrigger>
                <SelectContent className="trip-select-content">
                  {availableSchools.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.school && <span className="detail-error">{errors.school}</span>}
            </div>

            <div className="detail-field-group">
              <label>Route Name *</label>
              <Input
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
                placeholder="e.g. Route 01 – Al Nahda"
                disabled={isView}
                className="detail-input"
              />
              {errors.routeName && <span className="detail-error">{errors.routeName}</span>}
            </div>

            <div className="detail-field-group">
              <label>Route Code *</label>
              <Input
                value={routeCode}
                onChange={(e) => setRouteCode(e.target.value.toUpperCase())}
                placeholder="e.g. RT-0001"
                disabled={isView || isEdit}
                className="detail-input"
              />
              {errors.routeCode && <span className="detail-error">{errors.routeCode}</span>}
            </div>

            <div className="detail-field-group">
              <div className="flex justify-between items-center">
                <label>Description</label>
                <span className="text-[9px] text-muted-foreground">
                  {description.length}/500
                </span>
              </div>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 500))}
                placeholder="Max 500 characters"
                disabled={isView}
                rows={2}
                className="detail-input resize-none"
              />
            </div>

            <div className="detail-field-group flex items-center justify-between mt-1">
              <span className="text-[10px] text-muted-foreground font-medium">
                Creation Source:
              </span>
              <span className="routes-code-badge bg-blue-50 text-blue-700 border-blue-200">
                {creationSource}
              </span>
            </div>
          </div>

          {/* SECTION B: START POINT */}
          <div className="detail-form-section">
            <h2 className="detail-section-title">START POINT *</h2>
            <div className="detail-field-group">
              <Input
                value={startSearch}
                onChange={(e) => setStartSearch(e.target.value)}
                placeholder="Search address or click on map"
                disabled={isView}
                className="detail-input mb-1"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <span className="text-[9px] text-muted-foreground">Lat:</span>
                  <Input
                    type="number"
                    step="0.000001"
                    value={startLat}
                    onChange={(e) => setStartLat(parseFloat(e.target.value) || 0)}
                    disabled={isView}
                    className="detail-input text-[9px]"
                  />
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground">Lng:</span>
                  <Input
                    type="number"
                    step="0.000001"
                    value={startLng}
                    onChange={(e) => setStartLng(parseFloat(e.target.value) || 0)}
                    disabled={isView}
                    className="detail-input text-[9px]"
                  />
                </div>
              </div>
              <Input
                value={startName}
                onChange={(e) => setStartName(e.target.value)}
                placeholder="Start Location Name"
                disabled={isView}
                className="detail-input mt-1.5"
              />
            </div>
          </div>

          {/* SECTION C: WAYPOINTS (0-25) */}
          <div className="detail-form-section">
            <div className="flex justify-between items-center mb-1.5">
              <h2 className="detail-section-title mb-0">
                WAYPOINTS ({waypoints.length}-25)
              </h2>
              {!isView && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setActiveTool("waypoint");
                  }}
                  className={`detail-add-wp-btn${activeTool === "waypoint" ? " bg-primary text-primary-foreground" : ""}`}
                >
                  <Plus className="h-3 w-3 mr-0.5" />
                  Add
                </Button>
              )}
            </div>

            {activeTool === "waypoint" && (
              <div className="text-[9px] text-blue-600 bg-blue-50 p-1 mb-1.5 border border-blue-200">
                * Click on the map to add stops sequentially.
              </div>
            )}

            <div className="waypoints-scroll-list">
              {waypoints.length === 0 ? (
                <div className="text-[10px] text-muted-foreground py-2 text-center">
                  No waypoints added. Click "+ Add" and click on the map.
                </div>
              ) : (
                waypoints.map((wp, index) => (
                  <div key={wp.id} className="waypoint-item-card">
                    <div className="flex items-center gap-1 min-w-0 flex-1">
                      <span className="waypoint-seq">{wp.sequence}.</span>
                      <div className="min-w-0 flex-1">
                        <input
                          type="text"
                          value={wp.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setWaypoints((prev) =>
                              prev.map((item) =>
                                item.id === wp.id ? { ...item, name: val } : item
                              )
                            );
                          }}
                          disabled={isView}
                          className="waypoint-name-inline"
                        />
                        <span className="waypoint-coords-inline">
                          {wp.lat.toFixed(4)}, {wp.lng.toFixed(4)}
                        </span>
                      </div>
                    </div>

                    {!isView && (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleMoveWaypoint(index, "up")}
                          disabled={index === 0}
                          className="waypoint-icon-btn"
                          title="Move Up"
                        >
                          <ArrowUp className="h-2.5 w-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveWaypoint(index, "down")}
                          disabled={index === waypoints.length - 1}
                          className="waypoint-icon-btn"
                          title="Move Down"
                        >
                          <ArrowDown className="h-2.5 w-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveWaypoint(wp.id)}
                          className="waypoint-icon-btn text-destructive"
                          title="Delete Waypoint"
                        >
                          <Trash2 className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SECTION D: END POINT */}
          <div className="detail-form-section">
            <h2 className="detail-section-title">END POINT *</h2>
            <div className="detail-field-group">
              <Input
                value={endSearch}
                onChange={(e) => setEndSearch(e.target.value)}
                placeholder="Search address or click on map"
                disabled={isView}
                className="detail-input mb-1"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <span className="text-[9px] text-muted-foreground">Lat:</span>
                  <Input
                    type="number"
                    step="0.000001"
                    value={endLat}
                    onChange={(e) => setEndLat(parseFloat(e.target.value) || 0)}
                    disabled={isView}
                    className="detail-input text-[9px]"
                  />
                </div>
                <div>
                  <span className="text-[9px] text-muted-foreground">Lng:</span>
                  <Input
                    type="number"
                    step="0.000001"
                    value={endLng}
                    onChange={(e) => setEndLng(parseFloat(e.target.value) || 0)}
                    disabled={isView}
                    className="detail-input text-[9px]"
                  />
                </div>
              </div>
              <Input
                value={endName}
                onChange={(e) => setEndName(e.target.value)}
                placeholder="End Location Name"
                disabled={isView}
                className="detail-input mt-1.5"
              />
            </div>
          </div>

          {/* SECTION E: ROUTE SUMMARY AND METRICS */}
          <div className="detail-metrics-bar">
            <span>
              <strong>Distance:</strong> {roundedDistance} km
            </span>
            <span>
              <strong>Est. duration:</strong> {estimatedDurationMin} min
            </span>
            <span>
              <strong>Waypoints:</strong> {waypoints.length}
            </span>
          </div>
        </div>

        {/* Right Partition: Interactive Map */}
        <div className="route-detail-right-panel">
          {/* Top-Left Search Bar on Map */}
          <div className="map-search-bar">
            <Input
              value={mapSearchQuery}
              onChange={(e) => setMapSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleMapSearch()}
              placeholder="Search location or lat,lng"
              className="map-search-input"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleMapSearch}
              className="map-search-btn"
            >
              <Search className="h-3 w-3" />
            </Button>
          </div>

          {/* Leaflet Map Canvas */}
          <div ref={mapContainerRef} className="route-leaflet-map-canvas" />

          {/* Floating Bottom Map Toolbar */}
          {!isView && (
            <div className="map-floating-toolbar">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveTool(activeTool === "start" ? "none" : "start")}
                className={`map-tool-btn${activeTool === "start" ? " is-active" : ""}`}
              >
                Set Start
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveTool(activeTool === "waypoint" ? "none" : "waypoint")}
                className={`map-tool-btn${activeTool === "waypoint" ? " is-active" : ""}`}
              >
                Add Waypoint
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveTool(activeTool === "end" ? "none" : "end")}
                className={`map-tool-btn${activeTool === "end" ? " is-active" : ""}`}
              >
                Set End
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleUndo}
                disabled={historyStack.length === 0}
                className="map-tool-btn"
              >
                Undo
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleClearPoints}
                className="map-tool-btn text-destructive"
              >
                Clear
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Footer Actions */}
      <div className="route-detail-footer">
        <div className="flex gap-2 ml-auto">
          {isView ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="detail-footer-btn"
              >
                Back
              </Button>
              <Button
                type="button"
                onClick={onSwitchToEdit}
                className="detail-footer-btn bg-primary text-primary-foreground"
              >
                Edit
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setUnsavedChangesModal(true)}
                className="detail-footer-btn"
              >
                Cancel
              </Button>
              {isAdd && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="detail-footer-btn"
                >
                  Reset
                </Button>
              )}
              <Button
                type="button"
                onClick={handleValidateAndSave}
                className="detail-footer-btn bg-primary text-primary-foreground"
              >
                Save
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Loop Route Confirmation Warning Modal (MSG-14) */}
      <Dialog open={loopWarningModal} onOpenChange={setLoopWarningModal}>
        <DialogContent className="routes-modal-content">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-1.5 text-amber-600">
              <AlertCircle className="h-4 w-4" />
              Loop Route Warning
            </DialogTitle>
            <DialogDescription>
              Start and End points are identical or within 10 meters of each other.
              Do you want to continue and save as a loop route? (MSG-14)
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setLoopWarningModal(false)}
              className="routes-modal-btn"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setLoopWarningModal(false);
                commitSave();
              }}
              className="routes-modal-btn bg-primary text-primary-foreground"
            >
              Confirm & Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Unsaved Changes Confirmation Modal */}
      <Dialog open={unsavedChangesModal} onOpenChange={setUnsavedChangesModal}>
        <DialogContent className="routes-modal-content">
          <DialogHeader>
            <DialogTitle>Discard Unsaved Changes?</DialogTitle>
            <DialogDescription>
              You have unsaved changes on this route. Are you sure you want to discard them?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button
              variant="outline"
              onClick={() => setUnsavedChangesModal(false)}
              className="routes-modal-btn"
            >
              Keep Editing
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setUnsavedChangesModal(false);
                onCancel();
              }}
              className="routes-modal-btn"
            >
              Discard Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
