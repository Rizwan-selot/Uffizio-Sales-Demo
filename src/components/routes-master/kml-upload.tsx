import { useEffect, useRef, useState } from "react";
import type {
  Map as LeafletMap,
  Polyline as LeafletPolyline,
  LayerGroup as LeafletLayerGroup,
} from "leaflet";
import { Pencil } from "lucide-react";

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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

import {
  ParsedKMLRoute,
  RouteItem,
  SAMPLE_KML_ROUTES,
  SCHOOLS_BY_TRANSPORTER,
  TRANSPORTERS,
} from "./mock-routes-data";

interface KMLUploadProps {
  onCancel: () => void;
  onSaveBatch: (routes: RouteItem[]) => void;
}

const ALL_SCHOOLS = Array.from(
  new Set(Object.values(SCHOOLS_BY_TRANSPORTER).flat())
);

export function KMLUpload({ onCancel, onSaveBatch }: KMLUploadProps) {
  // 1 = Upload KML File, 2 = Review & Select Table
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // Step 1 form states (default empty to show exact placeholders from screenshot)
  const [transporter, setTransporter] = useState<string>("");
  const [defaultSchool, setDefaultSchool] = useState<string>("");
  const [file, setFile] = useState<{ name: string; size: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 2 states
  const [parsedRoutes, setParsedRoutes] = useState<ParsedKMLRoute[]>(SAMPLE_KML_ROUTES);
  const [selectedRouteIds, setSelectedRouteIds] = useState<Record<string, boolean>>({});
  const [highlightedRouteId, setHighlightedRouteId] = useState<string>("kml-1");
  const [step2Error, setStep2Error] = useState<string | null>(null);

  // Map legend visibility toggles (Step 2)
  const [showValidLines, setShowValidLines] = useState<boolean>(true);
  const [showSelectedLine, setShowSelectedLine] = useState<boolean>(true);
  const [showErrorLines, setShowErrorLines] = useState<boolean>(true);

  // Edit route row modal state
  const [editingRoute, setEditingRoute] = useState<ParsedKMLRoute | null>(null);
  const [editName, setEditName] = useState<string>("");
  const [editCode, setEditCode] = useState<string>("");
  const [editSchool, setEditSchool] = useState<string>("");

  // Full-bleed Leaflet map refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const routePolylinesRef = useRef<Record<string, LeafletPolyline>>({});
  const markersGroupRef = useRef<LeafletLayerGroup | null>(null);

  const availableSchools = transporter
    ? SCHOOLS_BY_TRANSPORTER[transporter] || ALL_SCHOOLS
    : ALL_SCHOOLS;

  // Initialize & update full-bleed background Leaflet map
  useEffect(() => {
    let isMounted = true;

    async function initOrUpdateMap() {
      if (!mapContainerRef.current) return;
      const L = await import("leaflet");

      if (!mapInstanceRef.current && isMounted) {
        const map = L.map(mapContainerRef.current, {
          zoomControl: false,
        }).setView([25.335, 55.39], 12);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
          maxZoom: 19,
        }).addTo(map);

        L.control.zoom({ position: "topright" }).addTo(map);
        markersGroupRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
      }

      const map = mapInstanceRef.current;
      if (!map) return;

      // Clear previous layers
      Object.values(routePolylinesRef.current).forEach((p) => p.remove());
      routePolylinesRef.current = {};
      if (markersGroupRef.current) {
        markersGroupRef.current.clearLayers();
      }

      // Only draw parsed routes on Step 2 (Review & Select)
      if (currentStep === 2) {
        const bounds = L.latLngBounds([]);

        parsedRoutes.forEach((route) => {
          const isHighlighted = route.id === highlightedRouteId;
          const isError = route.status === "Error";

          // Respect interactive legend filter toggles
          if (isError && !showErrorLines) return;
          if (!isError && !isHighlighted && !showValidLines) return;
          if (isHighlighted && !isError && !showSelectedLine && !showValidLines) return;

          const emphasize = isHighlighted && showSelectedLine;

          const polyline = L.polyline(route.pathCoords, {
            color: isError ? "#94a3b8" : route.color,
            weight: emphasize ? 5 : 3,
            dashArray: isError ? "6, 6" : undefined,
            opacity: emphasize ? 1 : 0.7,
          }).addTo(map);

          polyline.on("click", () => {
            setHighlightedRouteId(route.id);
          });

          polyline.bindTooltip(
            `<strong>${route.routeName}</strong> (${route.distanceKm} km)`
          );

          routePolylinesRef.current[route.id] = polyline;
          bounds.extend(polyline.getBounds());

          if (emphasize && markersGroupRef.current) {
            const startIcon = L.divIcon({
              className: "custom-leaflet-marker",
              html: `<div class="marker-circle marker-start">S</div>`,
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            });
            const endIcon = L.divIcon({
              className: "custom-leaflet-marker",
              html: `<div class="marker-circle marker-end">E</div>`,
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            });

            L.marker([route.startPoint.lat, route.startPoint.lng], {
              icon: startIcon,
            }).addTo(markersGroupRef.current);

            L.marker([route.endPoint.lat, route.endPoint.lng], {
              icon: endIcon,
            }).addTo(markersGroupRef.current);
          }
        });

        if (bounds.isValid()) {
          // Offset padding left so routes sit cleanly in the visible map area to the right of the floating card
          map.fitBounds(bounds, {
            paddingTopLeft: [580, 40],
            paddingBottomRight: [40, 40],
          });
        }
      }
    }

    initOrUpdateMap();

    return () => {
      isMounted = false;
    };
  }, [
    currentStep,
    parsedRoutes,
    highlightedRouteId,
    showValidLines,
    showSelectedLine,
    showErrorLines,
  ]);

  // Cleanup map on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // File input handler
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.name.toLowerCase().endsWith(".kml")) {
      setUploadError("Only .kml files are supported.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds 10 MB limit.");
      return;
    }

    setUploadError(null);
    const sizeKb =
      selected.size > 1024 * 1024
        ? `${(selected.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(selected.size / 1024))} KB`;
    setFile({ name: selected.name, size: sizeKb });
  };

  // Download Sample KML file
  const handleDownloadSampleFile = () => {
    const sampleKml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>SmartBus Sample Routes</name>
    <Placemark>
      <name>Route 01 - Al Nahda</name>
      <LineString>
        <coordinates>
          55.372,25.312,0
          55.378,25.321,0
          55.385,25.334,0
          55.398,25.348,0
          55.412,25.358,0
        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`;
    const blob = new Blob([sampleKml], {
      type: "application/vnd.google-earth.kml+xml",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sample_routes.kml";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Apply default school to parsed routes if chosen on Step 1
  const prepareParsedRoutes = () => {
    const baseRoutes = SAMPLE_KML_ROUTES.map((r) => {
      if (!r.school && defaultSchool) {
        return {
          ...r,
          school: defaultSchool,
          status: r.statusReason === "School req." ? ("Valid" as const) : r.status,
          statusReason:
            r.statusReason === "School req." ? undefined : r.statusReason,
        };
      }
      return { ...r };
    });
    setParsedRoutes(baseRoutes);
    setSelectedRouteIds({});
    setHighlightedRouteId(baseRoutes[0]?.id || "kml-1");
    setStep2Error(null);
  };

  // Step 1 -> Step 2
  const handleNext = () => {
    if (!transporter) {
      setUploadError("Please select a Transporter.");
      return;
    }
    if (!file) {
      setUploadError("Please choose a .kml file to upload.");
      return;
    }
    setUploadError(null);
    prepareParsedRoutes();
    setCurrentStep(2);
  };

  // Quick load sample file for testing if user clicks helper inside error
  const handleUseSampleFile = () => {
    if (!transporter) setTransporter(TRANSPORTERS[0]);
    setFile({ name: "sample_routes.kml", size: "1.2 MB" });
    setUploadError(null);
  };

  // Step 2 selection helpers
  const selectableRoutes = parsedRoutes.filter((r) => r.status !== "Error");
  const selectedRoutesList = parsedRoutes.filter((r) => selectedRouteIds[r.id]);
  const isAllValidSelected =
    selectableRoutes.length > 0 &&
    selectableRoutes.every((r) => selectedRouteIds[r.id]);

  const handleToggleSelectAll = (checked: boolean) => {
    setStep2Error(null);
    const next: Record<string, boolean> = {};
    if (checked) {
      selectableRoutes.forEach((r) => {
        next[r.id] = true;
      });
    }
    setSelectedRouteIds(next);
  };

  const handleToggleRow = (route: ParsedKMLRoute) => {
    if (route.status === "Error") return;
    setStep2Error(null);
    setSelectedRouteIds((prev) => ({
      ...prev,
      [route.id]: !prev[route.id],
    }));
  };

  // Step 2: Reset button
  const handleReset = () => {
    prepareParsedRoutes();
  };

  // Step 2: Edit row via pencil icon
  const handleOpenEdit = (route: ParsedKMLRoute) => {
    setEditingRoute(route);
    setEditName(route.routeName);
    setEditCode(route.routeCode);
    setEditSchool(route.school);
  };

  const handleSaveEdit = () => {
    if (!editingRoute) return;
    setParsedRoutes((prev) =>
      prev.map((r) => {
        if (r.id !== editingRoute.id) return r;
        const trimmedName = editName.trim() || r.routeName;
        const trimmedCode = editCode.trim().toUpperCase() || r.routeCode;
        const hasSchool = !!editSchool;
        const isDup = prev.some(
          (other) => other.id !== r.id && other.routeCode === trimmedCode
        );
        let status: ParsedKMLRoute["status"] = "Valid";
        let statusReason: string | undefined = undefined;
        if (!hasSchool) {
          status = "Error";
          statusReason = "School req.";
        } else if (isDup) {
          status = "Error";
          statusReason = "Dup. code";
        } else if (r.statusReason === "Start = End") {
          status = "Warning";
          statusReason = "Start = End";
        }
        return {
          ...r,
          routeName: trimmedName,
          routeCode: trimmedCode,
          school: editSchool,
          status,
          statusReason,
        };
      })
    );
    setEditingRoute(null);
  };

  // Step 2: Save selected routes
  const handleSave = () => {
    if (selectedRoutesList.length === 0) {
      setStep2Error("Please select at least one valid route to save.");
      return;
    }
    const now = new Date();
    const dateFormatted = `${now.getDate().toString().padStart(2, "0")}-Nov-2026 12:30`;
    const newItems: RouteItem[] = selectedRoutesList.map((r, i) => ({
      id: `rt-kml-${Date.now()}-${i}`,
      transporter: transporter || TRANSPORTERS[0],
      school: r.school || defaultSchool || ALL_SCHOOLS[0],
      routeName: r.routeName,
      routeCode: r.routeCode,
      description: r.description,
      startPoint: r.startPoint,
      waypoints: r.waypoints,
      endPoint: r.endPoint,
      pathCoords: r.pathCoords,
      distanceKm: r.distanceKm,
      durationMin: Math.round(r.distanceKm * 2.2),
      createdBy: "Admin User",
      createdAt: dateFormatted,
      source: "KML",
      inUse: false,
    }));
    onSaveBatch(newItems);
  };

  return (
    <div className="kml-floating-wrapper">
      {/* Full-Bleed Background Map */}
      <div ref={mapContainerRef} className="kml-bg-map" />

      {/* Top-Right Interactive Map Line Legend (Step 2) */}
      {currentStep === 2 && (
        <div className="kml-map-legend" aria-label="Route line legend">
          <label className="kml-legend-item">
            <input
              type="checkbox"
              checked={showValidLines}
              onChange={(e) => setShowValidLines(e.target.checked)}
              className="kml-legend-checkbox"
            />
            <span className="kml-legend-line kml-line-valid" />
            <span className="kml-legend-label">Valid / Warning Route</span>
          </label>

          <label className="kml-legend-item">
            <input
              type="checkbox"
              checked={showSelectedLine}
              onChange={(e) => setShowSelectedLine(e.target.checked)}
              className="kml-legend-checkbox"
            />
            <span className="kml-legend-line kml-line-selected" />
            <span className="kml-legend-label">Selected Route</span>
          </label>

          <label className="kml-legend-item">
            <input
              type="checkbox"
              checked={showErrorLines}
              onChange={(e) => setShowErrorLines(e.target.checked)}
              className="kml-legend-checkbox"
            />
            <span className="kml-legend-line kml-line-error" />
            <span className="kml-legend-label">Error Route</span>
          </label>
        </div>
      )}

      {/* Floating Left Panel: Add Routes KML */}
      <section
        className={`kml-floating-card${currentStep === 2 ? " is-review" : ""}`}
        aria-label="Add Routes KML"
      >
        {/* Solid Uffizio Blue Header Bar */}
        <header className="kml-card-header">
          <h1>Add Routes KML</h1>
        </header>

        {/* =============================================================== */}
        {/* STEP 1: UPLOAD KML FILE (Matches Reference Screenshot 2)        */}
        {/* =============================================================== */}
        {currentStep === 1 && (
          <>
            <div className="kml-step1-body">
              <div className="kml-step1-form">
                {/* Transporter* */}
                <div className="kml-form-row">
                  <label htmlFor="kml-transporter" className="kml-form-label">
                    Transporter<span className="kml-req">*</span>:
                  </label>
                  <Select
                    value={transporter}
                    onValueChange={(val) => {
                      setTransporter(val);
                      setUploadError(null);
                    }}
                  >
                    <SelectTrigger
                      id="kml-transporter"
                      className="kml-form-select"
                    >
                      <SelectValue placeholder="Transporter Name" />
                    </SelectTrigger>
                    <SelectContent className="trip-select-content">
                      {TRANSPORTERS.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* School */}
                <div className="kml-form-row">
                  <label htmlFor="kml-school" className="kml-form-label">
                    School :
                  </label>
                  <Select value={defaultSchool} onValueChange={setDefaultSchool}>
                    <SelectTrigger id="kml-school" className="kml-form-select">
                      <SelectValue placeholder="School name" />
                    </SelectTrigger>
                    <SelectContent className="trip-select-content">
                      {availableSchools.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Upload File* */}
                <div className="kml-form-row kml-form-row-top">
                  <label htmlFor="kml-file-input" className="kml-form-label kml-label-pt">
                    Upload File<span className="kml-req">*</span>:
                  </label>
                  <div className="kml-file-col">
                    <div className="kml-file-picker-row">
                      <input
                        ref={fileInputRef}
                        id="kml-file-input"
                        type="file"
                        accept=".kml"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        className="kml-choose-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Choose file
                      </button>
                      <span
                        className={`kml-file-status${file ? " has-file" : ""}`}
                        title={file ? file.name : "No File Chosen"}
                      >
                        {file ? file.name : "No File Chosen"}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadSampleFile}
                      className="kml-sample-link"
                    >
                      Download Sample File
                    </button>
                  </div>
                </div>

                {/* Validation feedback (only rendered if user triggers an error) */}
                {uploadError && (
                  <div className="kml-inline-error">
                    <span>{uploadError}</span>
                    {!file && (
                      <button
                        type="button"
                        onClick={handleUseSampleFile}
                        className="kml-quick-sample-btn"
                      >
                        Load sample_routes.kml
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Step 1 Bottom Action Bar */}
            <footer className="kml-card-footer kml-footer-single">
              <button
                type="button"
                onClick={handleNext}
                className="kml-primary-blue-btn"
              >
                Next
              </button>
            </footer>
          </>
        )}

        {/* =============================================================== */}
        {/* STEP 2: REVIEW & SELECT TABLE (Matches Reference Screenshot 1)  */}
        {/* =============================================================== */}
        {currentStep === 2 && (
          <>
            <div className="kml-step2-body">
              <table className="kml-review-table">
                <colgroup>
                  <col style={{ width: "30px" }} />
                  <col style={{ width: "23%" }} />
                  <col style={{ width: "14%" }} />
                  <col style={{ width: "25%" }} />
                  <col style={{ width: "7%" }} />
                  <col style={{ width: "12%" }} />
                  <col style={{ width: "9%" }} />
                  <col style={{ width: "10%" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="kml-th-center">
                      <input
                        type="checkbox"
                        checked={isAllValidSelected}
                        onChange={(e) => handleToggleSelectAll(e.target.checked)}
                        className="kml-review-checkbox"
                        title="Select all valid routes"
                      />
                    </th>
                    <th>Route Name</th>
                    <th>Code</th>
                    <th>School</th>
                    <th className="kml-th-center">Wps</th>
                    <th className="kml-th-center">Dist.</th>
                    <th className="kml-th-center">Status</th>
                    <th className="kml-th-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRoutes.map((route) => {
                    const isChecked = !!selectedRouteIds[route.id];
                    const isHighlighted = route.id === highlightedRouteId;
                    const isError = route.status === "Error";

                    return (
                      <tr
                        key={route.id}
                        onClick={() => setHighlightedRouteId(route.id)}
                        className={isHighlighted ? "is-highlighted" : ""}
                      >
                        <td
                          className="kml-td-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            disabled={isError}
                            onChange={() => handleToggleRow(route)}
                            className="kml-review-checkbox"
                            title={
                              isError
                                ? `Cannot select: ${route.statusReason || "Validation error"}`
                                : "Select route"
                            }
                          />
                        </td>
                        <td title={route.routeName}>{route.routeName}</td>
                        <td title={route.routeCode}>{route.routeCode}</td>
                        <td title={route.school || "—"}>
                          {route.school || "—"}
                        </td>
                        <td className="kml-td-center">{route.waypointCount}</td>
                        <td className="kml-td-center">{route.distanceKm} km</td>
                        <td className="kml-td-center">
                          {route.status === "Valid" && (
                            <span
                              className="kml-icon-valid"
                              title="Valid route"
                              aria-label="Valid"
                            >
                              &#10004;
                            </span>
                          )}
                          {route.status === "Warning" && (
                            <span
                              className="kml-icon-warning"
                              title={route.statusReason || "Warning"}
                              aria-label="Warning"
                            >
                              !
                            </span>
                          )}
                          {route.status === "Error" && (
                            <span
                              className="kml-icon-error"
                              title={route.statusReason || "Validation Error"}
                              aria-label="Error"
                            >
                              &#10006;
                            </span>
                          )}
                        </td>
                        <td
                          className="kml-td-center"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="kml-action-edit-btn"
                            onClick={() => handleOpenEdit(route)}
                            title="Edit route details"
                            aria-label={`Edit ${route.routeName}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {step2Error && (
                <div className="kml-inline-error mx-3 mt-3">{step2Error}</div>
              )}
            </div>

            {/* Step 2 Bottom 3-Button Bar: Back | Reset | Save */}
            <footer className="kml-card-footer kml-footer-triple">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="kml-primary-blue-btn"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="kml-primary-blue-btn"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="kml-primary-blue-btn"
              >
                Save
              </button>
            </footer>
          </>
        )}
      </section>

      {/* Edit Route Modal (triggered by Action pencil icon in Step 2) */}
      <Dialog
        open={!!editingRoute}
        onOpenChange={(open) => !open && setEditingRoute(null)}
      >
        <DialogContent className="max-w-sm rounded-none p-4">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold">
              Edit Parsed Route
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div>
              <label className="block mb-1 text-[11px] font-medium">
                Route Name
              </label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-7 rounded-none text-xs"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-medium">Code</label>
              <Input
                value={editCode}
                onChange={(e) => setEditCode(e.target.value)}
                className="h-7 rounded-none text-xs"
              />
            </div>
            <div>
              <label className="block mb-1 text-[11px] font-medium">
                School
              </label>
              <Select value={editSchool} onValueChange={setEditSchool}>
                <SelectTrigger className="h-7 rounded-none text-xs">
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
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditingRoute(null)}
              className="h-7 rounded-none text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSaveEdit}
              className="h-7 rounded-none bg-[#0084ff] hover:bg-[#0073e6] text-white text-xs"
            >
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
