import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import type { Map as LeafletMap, LayerGroup as LeafletLayerGroup } from "leaflet";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  Flag,
  GripVertical,
  HelpCircle,
  Info,
  Layers,
  Lock,
  MapPin,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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

import { INITIAL_ROUTES, RouteItem } from "../components/routes-master/mock-routes-data";
import { SharedSidebar } from "../components/routes-master/shared-sidebar";
import {
  AVAILABLE_BUSES,
  SAMPLE_STUDENTS,
  SHIFTS,
  StudentItem,
  TripOverviewItem,
} from "../components/trip-creation/mock-trips-data";
import { useDemoData } from "@/lib/demo-data-context";
import type { LiveTripItem } from "@/components/tracking/mock-tracking-data";

export const Route = createFileRoute("/find-travel")({
  head: () => ({
    meta: [
      { title: "Create Trip | Uffizio SmartBus" },
      {
        name: "description",
        content: "Multi-step trip creation supporting Manual workflows and Route Master Shuttle enhancements in Uffizio SmartBus.",
      },
      { property: "og:title", content: "Create Trip | Uffizio SmartBus" },
      {
        property: "og:description",
        content: "Multi-step trip creation supporting Manual workflows and Route Master Shuttle enhancements in Uffizio SmartBus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FindTravelWizard,
});

type TripCreationType = "Manual" | "Playback" | "Copy From Trip" | "Route Master";
type TripType = "Pickup" | "Drop" | "Shuttle";

interface ManualPoint {
  id: string;
  name: string;
  location: string;
  type: "start" | "end" | "waypoint";
  lat: number;
  lng: number;
  isReturnPoint?: boolean;
}

function FindTravelWizard() {
  const navigate = useNavigate();
  const { country, dataset, addCreatedTrip } = useDemoData();
  const countryRoutes = dataset?.routes ?? INITIAL_ROUTES;
  const countryBuses = dataset?.availableBuses ?? AVAILABLE_BUSES;
  const countrySchools = useMemo(() => {
    if (!dataset) return ["Sharjah Intl", "Al Ain Academ", "Dubai Modern Academy"];
    const set = new Set<string>();
    dataset.liveTrips.forEach((t) => set.add(t.school));
    dataset.routes.forEach((r) => set.add(r.school));
    return Array.from(set);
  }, [dataset]);
  const countryBranches = useMemo(() => {
    if (!dataset) return ["Sharjah Intl", "Mumbai", "Pune", "Delhi"];
    const set = new Set<string>();
    dataset.liveTrips.forEach((t) => set.add(t.branch));
    countrySchools.forEach((s) => set.add(s));
    return Array.from(set);
  }, [dataset, countrySchools]);

  // Active step (1: Find Travel, 2: Plan Trip Order, 3: Allocate Students, 4: Set Schedule)
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);

  // =========================================================================
  // STEP 1: FIND TRAVEL STATES
  // =========================================================================
  const [tripCreation, setTripCreation] = useState<TripCreationType>("Manual");
  const [tripType, setTripType] = useState<TripType>("Pickup");
  const [singleBranch, setSingleBranch] = useState<string>("");
  const [multiBranches, setMultiBranches] = useState<string[]>(["Sharjah Intl"]);
  const [tripName, setTripName] = useState<string>("");
  const [selectedRouteId, setSelectedRouteId] = useState<string>("rt-1");
  const [withoutPath, setWithoutPath] = useState<boolean>(false);

  // =========================================================================
  // STEP 2: PLAN TRIP ORDER (Manual vs Route Master)
  // =========================================================================
  // Manual Point states matching production screenshots
  const [manualStartPoint, setManualStartPoint] = useState<ManualPoint | null>({
    id: "p-start",
    name: "1",
    location: "Kasarkhed, Gaulkhed, Murtijapur, Akola District, Maharashtra, India",
    type: "start",
    lat: 20.732,
    lng: 77.362,
  });

  const [manualEndPoint, setManualEndPoint] = useState<ManualPoint | null>({
    id: "p-end",
    name: "2",
    location: "Sumbha, Dharashiv, Dharashiv District, Maharashtra, India",
    type: "end",
    lat: 18.182,
    lng: 76.042,
  });

  const [manualWaypoints, setManualWaypoints] = useState<ManualPoint[]>([
    {
      id: "p-wp-1",
      name: "2",
      location: "Fetra, Barchitakli, Akola District, Maharashtra, 444402, India",
      type: "waypoint",
      lat: 20.401,
      lng: 77.181,
      isReturnPoint: false,
    },
  ]);

  // Modal dialog states for Add start point / Add end point / Add Point
  const [isPointModalOpen, setIsPointModalOpen] = useState<boolean>(false);
  const [pointModalType, setPointModalType] = useState<"start" | "end" | "waypoint">("waypoint");
  const [modalPointName, setModalPointName] = useState<string>("");
  const [modalPosition, setModalPosition] = useState<string>("20.401771959779453, 77.18170166015626");
  const [modalLocation, setModalLocation] = useState<string>("");
  const [modalRadius, setModalRadius] = useState<string>("50 m");
  const [modalAddAsAddress, setModalAddAsAddress] = useState<boolean>(false);

  // =========================================================================
  // STEP 3: ALLOCATE STUDENTS STATES
  // =========================================================================
  const [allocationVia, setAllocationVia] = useState<"Manual" | "Parent App">("Manual");
  const [studentList, setStudentList] = useState<StudentItem[]>(SAMPLE_STUDENTS);
  const [schoolFilter, setSchoolFilter] = useState<string>("ALL");
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const [isAddStudentOpen, setIsAddStudentOpen] = useState<boolean>(false);
  const [newStudentName, setNewStudentName] = useState<string>("");
  const [newStudentSchool, setNewStudentSchool] = useState<string>("Sharjah Intl");
  const [newStudentClass, setNewStudentClass] = useState<string>("10th-A");

  // =========================================================================
  // STEP 4: SET SCHEDULE STATES
  // =========================================================================
  const [selectedShiftId, setSelectedShiftId] = useState<string>("shift-1");
  const [bufferTime, setBufferTime] = useState<string>("15");
  const [selectedBuses, setSelectedBuses] = useState<string[]>(["GJ-15-AB-1021", "GJ-15-AB-1044"]);
  const [scheduleType, setScheduleType] = useState<"Temporary" | "Permanent">("Temporary");
  const [validityFrom, setValidityFrom] = useState<string>("01-Nov-2026");
  const [validityTo, setValidityTo] = useState<string>("30-Nov-2026");
  const [activeDays, setActiveDays] = useState<Record<string, boolean>>({
    Mo: true,
    Tu: true,
    We: true,
    Th: true,
    Fr: true,
    Sa: false,
    Su: false,
  });
  const [timingStart, setTimingStart] = useState<string>("06:30");
  const [timingEnd, setTimingEnd] = useState<string>("09:00");
  const [busConflictError, setBusConflictError] = useState<string | null>(null);

  // Success dialog
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState<boolean>(false);

  // Active selected Route Master object
  const activeRoute = countryRoutes.find((r) => r.id === selectedRouteId) || countryRoutes[0];

  // Sync branches, routes, buses, students, and map checkpoints whenever loaded country changes
  useEffect(() => {
    if (!dataset || !country) return;
    const firstBranch = countryBranches[0] || "";
    const firstSchool = countrySchools[0] || "";
    setSingleBranch(firstBranch);
    setMultiBranches(firstSchool ? [firstSchool] : []);
    setSelectedRouteId(countryRoutes[0]?.id || "rt-1");
    setSelectedBuses(countryBuses.slice(0, 2).map((b) => b.regNo));
    setNewStudentSchool(firstSchool);
    setSchoolFilter("ALL");

    const classes = ["10th-A", "10th-B", "9th-A", "8th-C", "7th-A", "6th-B"];
    const localizedStudents: StudentItem[] = dataset.trackingStudents.map((st, idx) => ({
      id: `std-${country.code}-${idx + 1}`,
      name: st.name,
      school: countrySchools[idx % countrySchools.length] || firstSchool,
      classDivision: classes[idx % classes.length]!,
      allocatedStopId: idx < 5 ? `stop-${(idx % 3) + 1}` : undefined,
    }));
    setStudentList(localizedStudents);

    const startCp = dataset.checkpoints[0];
    const midCp = dataset.checkpoints[Math.floor(dataset.checkpoints.length / 2)];
    const endCp = dataset.checkpoints[dataset.checkpoints.length - 1];
    if (startCp) {
      setManualStartPoint({
        id: "p-start",
        name: startCp.name,
        location: startCp.address,
        type: "start",
        lat: startCp.coords[0],
        lng: startCp.coords[1],
      });
    }
    if (midCp) {
      setManualWaypoints([
        {
          id: "p-wp-1",
          name: midCp.name,
          location: midCp.address,
          type: "waypoint",
          lat: midCp.coords[0],
          lng: midCp.coords[1],
          isReturnPoint: false,
        },
      ]);
    }
    if (endCp) {
      setManualEndPoint({
        id: "p-end",
        name: endCp.name,
        location: endCp.address,
        type: "end",
        lat: endCp.coords[0],
        lng: endCp.coords[1],
      });
    }
  }, [country?.code, dataset]);

  // Leaflet map references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const routeLayersRef = useRef<LeafletLayerGroup | null>(null);

  // Auto-fill timings when Shift is selected
  useEffect(() => {
    const shift = SHIFTS.find((s) => s.id === selectedShiftId);
    if (shift) {
      setTimingStart(shift.startTime);
      setTimingEnd(shift.endTime);
    }
  }, [selectedShiftId]);

  // When Trip Creation changes
  const handleTripCreationChange = (val: TripCreationType) => {
    setTripCreation(val);
    if (val !== "Route Master" && tripType === "Shuttle") {
      setTripType("Pickup");
    }
  };

  // Branch multi-select handlers for Shuttle
  const handleAddMultiBranch = (branchToAdd: string) => {
    if (!multiBranches.includes(branchToAdd)) {
      setMultiBranches([...multiBranches, branchToAdd]);
    }
  };

  const handleRemoveMultiBranch = (branchToRemove: string) => {
    if (multiBranches.length > 1) {
      setMultiBranches(multiBranches.filter((b) => b !== branchToRemove));
    } else {
      alert("At least one school must be selected for Shuttle. (MSG-02)");
    }
  };

  // Student metrics
  const allocatedCount = studentList.filter((s) => !!s.allocatedStopId).length;
  const notAllocatedCount = studentList.length - allocatedCount;

  // Filtered students
  const filteredStudents = studentList.filter((s) => {
    const matchSchool = schoolFilter === "ALL" || s.school === schoolFilter;
    const matchClass = classFilter === "ALL" || s.classDivision.startsWith(classFilter);
    return matchSchool && matchClass;
  });

  // Bus selection toggle
  const toggleBusSelection = (busReg: string) => {
    setBusConflictError(null);
    if (selectedBuses.includes(busReg)) {
      if (selectedBuses.length === 1) {
        alert("At least one bus is required for the schedule.");
        return;
      }
      setSelectedBuses(selectedBuses.filter((b) => b !== busReg));
    } else {
      // Simulate conflict check (e.g. bus 4112 already scheduled)
      if (busReg === "GJ-15-AB-4112") {
        setBusConflictError(`Bus ${busReg} is already assigned to an overlapping schedule. (MSG-08)`);
        return;
      }
      setSelectedBuses([...selectedBuses, busReg]);
    }
  };

  // Open modal to add or edit location
  const handleOpenPointModal = (type: "start" | "end" | "waypoint") => {
    setPointModalType(type);
    if (type === "start") {
      setModalPointName(manualStartPoint?.name || "1");
      setModalPosition("20.73241, 77.36214");
      setModalLocation(manualStartPoint?.location || "Kasarkhed, Gaulkhed, Murtijapur, Akola District, Maharashtra, India");
      setModalRadius("50 m");
    } else if (type === "end") {
      setModalPointName(manualEndPoint?.name || "2");
      setModalPosition("18.18241, 76.04214");
      setModalLocation(manualEndPoint?.location || "Sumbha, Dharashiv, Dharashiv District, Maharashtra, India");
      setModalRadius("50 m");
    } else {
      setModalPointName(`2`);
      setModalPosition("20.401771959779453, 77.18170166015626");
      setModalLocation("Fetra, Barchitakli, Akola District, Maharashtra, 444402, India");
      setModalRadius("50 m");
    }
    setIsPointModalOpen(true);
  };

  // Save point from modal
  const handleSavePointFromModal = () => {
    if (!modalLocation.trim()) {
      alert("Location is required.");
      return;
    }

    if (pointModalType === "start") {
      setManualStartPoint({
        id: "p-start",
        name: modalPointName || "1",
        location: modalLocation,
        type: "start",
        lat: 20.732,
        lng: 77.362,
      });
    } else if (pointModalType === "end") {
      setManualEndPoint({
        id: "p-end",
        name: modalPointName || "2",
        location: modalLocation,
        type: "end",
        lat: 18.182,
        lng: 76.042,
      });
    } else {
      const newWp: ManualPoint = {
        id: `wp-${Date.now()}`,
        name: modalPointName || `${manualWaypoints.length + 2}`,
        location: modalLocation,
        type: "waypoint",
        lat: 20.401,
        lng: 77.181,
        isReturnPoint: false,
      };
      setManualWaypoints([...manualWaypoints, newWp]);
    }

    setIsPointModalOpen(false);
  };

  // Toggle return point for waypoint
  const toggleReturnPoint = (id: string) => {
    setManualWaypoints((prev) =>
      prev.map((wp) => (wp.id === id ? { ...wp, isReturnPoint: !wp.isReturnPoint } : wp))
    );
  };

  // Delete waypoint
  const handleDeleteWaypoint = (id: string) => {
    setManualWaypoints((prev) => prev.filter((wp) => wp.id !== id));
  };

  // =========================================================================
  // LEAFLET MAP INITIALIZATION & RENDERING
  // =========================================================================
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      if (!mapContainerRef.current) return;
      const L = await import("leaflet");

      if (!mapInstanceRef.current && isMounted) {
        // Initial center on India / region (matches Image 2)
        const map = L.map(mapContainerRef.current, {
          zoomControl: false,
        }).setView(country?.center ?? [20.5937, 78.9629], country ? 12 : 5);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 19,
        }).addTo(map);

        L.control.zoom({ position: "topright" }).addTo(map);
        routeLayersRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
      }

      const map = mapInstanceRef.current;
      if (!map || !routeLayersRef.current) return;

      routeLayersRef.current.clearLayers();

      // On Step 1 with Manual creation, keep map clean on India with no markers/lines (matches Image 2)
      if (activeStep === 1 && tripCreation === "Manual") {
        map.setView(country?.center ?? [20.5937, 78.9629], country ? 12 : 5);
        return;
      }

      // SVGs for custom markers matching Screenshots 4 & 6
      const greenFlagHtml = `
        <div class="marker-flag-icon">
          <svg width="30" height="30" viewBox="0 0 30 30">
            <path d="M8 5h15v10H8z" fill="#2e7d32" stroke="#1b5e20" stroke-width="1.2"/>
            <line x1="8" y1="4" x2="8" y2="28" stroke="#212121" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>`;

      const checkeredFlagHtml = `
        <div class="marker-flag-icon">
          <svg width="30" height="30" viewBox="0 0 30 30">
            <rect x="8" y="5" width="7" height="5" fill="#212121"/>
            <rect x="15" y="5" width="8" height="5" fill="#ffffff"/>
            <rect x="8" y="10" width="7" height="5" fill="#ffffff"/>
            <rect x="15" y="10" width="8" height="5" fill="#212121"/>
            <rect x="8" y="5" width="15" height="10" fill="none" stroke="#212121" stroke-width="1.2"/>
            <line x1="8" y1="4" x2="8" y2="28" stroke="#212121" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>`;

      // ---------------------------------------------------------------------
      // 1. ROUTE MASTER RENDERING (FRS-SB-10349-1)
      // ---------------------------------------------------------------------
      if (tripCreation === "Route Master") {
        const bounds = L.latLngBounds([]);

        // A. Outbound solid blue polyline (A -> B)
        const outboundPolyline = L.polyline(activeRoute.pathCoords, {
          color: "#2563eb",
          weight: 4,
          opacity: 0.9,
        }).addTo(routeLayersRef.current);
        bounds.extend(outboundPolyline.getBounds());

        // B. Return dashed orange line (B -> A) for Shuttle
        if (tripType === "Shuttle") {
          const returnCoords = [...activeRoute.pathCoords].reverse();
          L.polyline(returnCoords, {
            color: "#ea580c",
            weight: 3.5,
            dashArray: "6, 6",
            opacity: 0.85,
          }).addTo(routeLayersRef.current);
        }

        // C. Start Marker (Green Flag or "A")
        const startIcon = L.divIcon({
          className: "custom-leaflet-marker",
          html: greenFlagHtml,
          iconSize: [30, 30],
          iconAnchor: [8, 28],
        });
        L.marker([activeRoute.startPoint.lat, activeRoute.startPoint.lng], { icon: startIcon })
          .bindTooltip(`<strong>Point A (Start):</strong> ${activeRoute.startPoint.name}`)
          .addTo(routeLayersRef.current);

        // D. Waypoint Markers (Numbered + Student Count Badges if on step 3)
        activeRoute.waypoints.forEach((wp, idx) => {
          const studentCountForStop = studentList.filter((s) => s.allocatedStopId === `stop-${idx + 1}`).length;
          const badgeHtml =
            activeStep === 3
              ? `<div class="stop-student-badge">${studentCountForStop}</div>`
              : "";

          const wpIcon = L.divIcon({
            className: "custom-leaflet-marker",
            html: `<div class="marker-waypoint-circle">${wp.sequence}</div>${badgeHtml}`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });

          L.marker([wp.lat, wp.lng], { icon: wpIcon })
            .bindTooltip(`<strong>Stop ${wp.sequence}:</strong> ${wp.name}<br/>Students: ${studentCountForStop}`)
            .addTo(routeLayersRef.current!);
        });

        // E. End Marker (Checkered Flag or "B")
        const endIcon = L.divIcon({
          className: "custom-leaflet-marker",
          html: checkeredFlagHtml,
          iconSize: [30, 30],
          iconAnchor: [8, 28],
        });
        L.marker([activeRoute.endPoint.lat, activeRoute.endPoint.lng], { icon: endIcon })
          .bindTooltip(`<strong>Point B (End):</strong> ${activeRoute.endPoint.name}`)
          .addTo(routeLayersRef.current);

        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40] });
        }
      } else {
        // -------------------------------------------------------------------
        // 2. MANUAL WORKFLOW RENDERING (Matching user screenshots 4 & 6)
        // -------------------------------------------------------------------
        const bounds = L.latLngBounds([]);
        const pathCoords: [number, number][] = [];

        // Start Point Marker
        if (manualStartPoint) {
          const startIcon = L.divIcon({
            className: "custom-leaflet-marker",
            html: greenFlagHtml,
            iconSize: [30, 30],
            iconAnchor: [8, 28],
          });
          L.marker([manualStartPoint.lat, manualStartPoint.lng], { icon: startIcon })
            .bindTooltip(`<strong>Start Point (1):</strong> ${manualStartPoint.location}`)
            .addTo(routeLayersRef.current);
          bounds.extend([manualStartPoint.lat, manualStartPoint.lng]);
          pathCoords.push([manualStartPoint.lat, manualStartPoint.lng]);
        }

        // Waypoints Markers
        manualWaypoints.forEach((wp, idx) => {
          const wpIcon = L.divIcon({
            className: "custom-leaflet-marker",
            html: `<div class="marker-waypoint-circle">${idx + 2}</div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });
          L.marker([wp.lat, wp.lng], { icon: wpIcon })
            .bindTooltip(`<strong>Point ${idx + 2}:</strong> ${wp.location}`)
            .addTo(routeLayersRef.current!);
          bounds.extend([wp.lat, wp.lng]);
          pathCoords.push([wp.lat, wp.lng]);
        });

        // End Point Marker
        if (manualEndPoint) {
          const endIcon = L.divIcon({
            className: "custom-leaflet-marker",
            html: checkeredFlagHtml,
            iconSize: [30, 30],
            iconAnchor: [8, 28],
          });
          L.marker([manualEndPoint.lat, manualEndPoint.lng], { icon: endIcon })
            .bindTooltip(`<strong>End Point (2):</strong> ${manualEndPoint.location}`)
            .addTo(routeLayersRef.current);
          bounds.extend([manualEndPoint.lat, manualEndPoint.lng]);
          pathCoords.push([manualEndPoint.lat, manualEndPoint.lng]);
        }

        // Polyline connecting points
        if (pathCoords.length > 1) {
          L.polyline(pathCoords, {
            color: "#2563eb",
            weight: 3.5,
            dashArray: withoutPath ? "5, 5" : undefined,
          }).addTo(routeLayersRef.current);
        }

        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40] });
        }
      }
    }

    initMap();

    return () => {
      isMounted = false;
    };
  }, [
    tripCreation,
    tripType,
    activeRoute,
    activeStep,
    manualStartPoint,
    manualEndPoint,
    manualWaypoints,
    studentList,
    withoutPath,
  ]);

  // Final Trip Save Handler — registers trip in Create Trips AND launches it live on Tracking!
  const handleFinalSaveTrip = () => {
    const cleanName = tripName.trim() || `${tripType} Live Trip`;
    const primarySchool =
      tripType === "Shuttle" && multiBranches.length > 0
        ? multiBranches[0]!
        : singleBranch || dataset?.liveTrips[0]?.school || "SmartBus International Academy";
    const branchLabel =
      tripType === "Shuttle" && multiBranches.length > 1
        ? "Multi"
        : singleBranch || dataset?.liveTrips[0]?.branch || "Main Campus";
    const primaryVehicle = selectedBuses[0] || dataset?.availableBuses[0]?.regNo || "SB-LIVE-101";

    // Build real moving routePath around selected route, manual points, or active country center
    const center = country?.center ?? [25.2048, 55.295];
    const allManualPoints = [manualStartPoint, ...manualWaypoints, manualEndPoint].filter(
      (pt): pt is ManualPoint => Boolean(pt)
    );
    let routePath: [number, number][] = [];
    if (tripCreation === "Route Master" && activeRoute && activeRoute.pathCoords.length >= 2) {
      routePath = activeRoute.pathCoords;
    } else if (country) {
      routePath = [
        [Number((center[0] + 0.018).toFixed(4)), Number((center[1] - 0.022).toFixed(4))],
        [Number((center[0] + 0.012).toFixed(4)), Number((center[1] - 0.012).toFixed(4))],
        [Number((center[0] + 0.006).toFixed(4)), Number((center[1] - 0.004).toFixed(4))],
        [Number(center[0].toFixed(4)), Number((center[1] + 0.005).toFixed(4))],
        [Number((center[0] - 0.006).toFixed(4)), Number((center[1] + 0.014).toFixed(4))],
        [Number((center[0] - 0.012).toFixed(4)), Number((center[1] + 0.022).toFixed(4))],
      ];
    } else if (allManualPoints.length >= 2) {
      routePath = allManualPoints.map((pt) => [pt.lat, pt.lng] as [number, number]);
    } else {
      routePath = [
        [Number((center[0] + 0.018).toFixed(4)), Number((center[1] - 0.022).toFixed(4))],
        [Number((center[0] + 0.012).toFixed(4)), Number((center[1] - 0.012).toFixed(4))],
        [Number((center[0] + 0.006).toFixed(4)), Number((center[1] - 0.004).toFixed(4))],
        [Number(center[0].toFixed(4)), Number((center[1] + 0.005).toFixed(4))],
        [Number((center[0] - 0.006).toFixed(4)), Number((center[1] + 0.014).toFixed(4))],
        [Number((center[0] - 0.012).toFixed(4)), Number((center[1] + 0.022).toFixed(4))],
      ];
    }

    const nowId = `created-trip-${Date.now()}`;
    const totalStudents = Math.max(studentList.length, 12);
    const allocatedCount = studentList.filter((s) => Boolean(s.allocatedStopId)).length || 8;
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newOverview: TripOverviewItem = {
      id: nowId,
      school: primarySchool,
      schoolsList: tripType === "Shuttle" ? multiBranches : [primarySchool],
      branch: branchLabel,
      tripName: cleanName,
      tripCreation,
      tripType,
      routeId: tripCreation === "Route Master" ? activeRoute?.id : undefined,
      routeName: tripCreation === "Route Master" ? activeRoute?.routeName : undefined,
      routeCode: tripCreation === "Route Master" ? activeRoute?.routeCode : undefined,
      vehiclesCount: selectedBuses.length,
      vehiclesList: selectedBuses,
      totalStudents,
      allocatedStudents: allocatedCount,
      allocationVia: "Manual",
      pickupDropPoints:
        tripCreation === "Route Master"
          ? `${activeRoute?.waypoints.length ?? 4} + A/B`
          : String(Math.max(allManualPoints.length, 4)),
      pointsWithoutStudent: 0,
      createdBy: "Admin Demo",
      createdAt: `Today ${nowTime}`,
      modifiedBy: "--",
      modifiedAt: "--",
      validity: scheduleType === "Permanent" ? "Permanent" : `${validityFrom}`,
      warning: false,
    };

    const newLiveTrip: LiveTripItem = {
      id: nowId,
      school: primarySchool,
      branch: branchLabel,
      name: cleanName,
      sub: `Just started - ${nowTime}`,
      status: "running",
      onTime: true,
      vehicle: primaryVehicle,
      vehOnline: true,
      speed: 42,
      vehTime: "00:05",
      currTrip: "3.40 km",
      odometer: "0042180",
      driver: "Live Demo Driver",
      mobile: "+971 50 555 0199",
      timestamp: `Today ${nowTime}`,
      type: tripType === "Drop" ? "D" : "P",
      tripTypeLabel: tripType === "Drop" ? "DROP" : "PICKUP",
      stats: [2, 1, Math.max(routePath.length - 2, 3), 0, 0, totalStudents],
      estStart: `Today ${timingStart}`,
      estEnd: `Today ${timingEnd}`,
      actualStart: `Today ${nowTime}`,
      duration: "00:05",
      distance: `${activeRoute?.distanceKm ?? 12.5} km`,
      avgSpeed: "38 km/h",
      maxSpeed: "58 km/h",
      location: `${country?.city ?? "Dubai"}, ${country?.name ?? "UAE"} (Live Route)`,
      coords: routePath[0]!,
      routePath,
      studentsTotal: totalStudents,
    };

    addCreatedTrip(newOverview, newLiveTrip);
    setIsSuccessModalOpen(true);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <SharedSidebar activeModule="Tracking" />
      <main className="find-travel-page flex-1">
      {/* ===================================================================== */}
      {/* LEFT CONFIGURATION PANEL                                              */}
      {/* ===================================================================== */}
      <section className="find-travel-panel" aria-label="Trip details">
        {/* Header Bar with Current Step Title */}
        <header className="find-travel-header">
          <h1>
            {activeStep === 1 && "Find Travel"}
            {activeStep === 2 && "Plan Your Trip Order"}
            {activeStep === 3 && "Allocate Students"}
            {activeStep === 4 && "Set Your Schedule"}
          </h1>
          <Button variant="outline" className="find-help-button" type="button">
            Help
          </Button>
        </header>

        {/* =================================================================== */}
        {/* STEP 1: FIND TRAVEL (Screenshot 1)                                  */}
        {/* =================================================================== */}
        {activeStep === 1 && (
          <div className="find-travel-fields">
            {/* Trip Creation Dropdown */}
            <div className="find-field-row">
              <label htmlFor="trip-creation">Trip Creation :</label>
              <Select
                value={tripCreation}
                onValueChange={(v) => handleTripCreationChange(v as TripCreationType)}
              >
                <SelectTrigger id="trip-creation" className="find-field-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="find-select-content">
                  <SelectItem value="Manual">Manual</SelectItem>
                  <SelectItem value="Playback">Playback</SelectItem>
                  <SelectItem value="Copy From Trip">Copy From Trip</SelectItem>
                  <SelectItem value="Route Master">Route Master (New)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Branch (Single for Pickup/Drop; Multi-Chips for Shuttle) */}
            <div className="find-field-row">
              <label htmlFor="branch">Branch :</label>
              {tripType === "Shuttle" && tripCreation === "Route Master" ? (
                <div className="flex flex-col gap-1 w-full">
                  <div className="flex flex-wrap gap-1 min-h-[24px] p-1 border border-smartbus-border bg-background">
                    {multiBranches.map((b) => (
                      <span key={b} className="shuttle-school-chip">
                        {b}
                        <button
                          type="button"
                          onClick={() => handleRemoveMultiBranch(b)}
                          className="hover:text-destructive ml-0.5"
                        >
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>
                  <Select onValueChange={handleAddMultiBranch}>
                    <SelectTrigger className="find-field-select text-[9.5px] h-[22px]">
                      <SelectValue placeholder="+ Add School to Shuttle" />
                    </SelectTrigger>
                    <SelectContent className="find-select-content">
                      {countrySchools.map((sch) => (
                        <SelectItem key={sch} value={sch}>
                          {sch}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <Select value={singleBranch} onValueChange={setSingleBranch}>
                  <SelectTrigger id="branch" className="find-field-select">
                    <SelectValue placeholder="Select Branch" />
                  </SelectTrigger>
                  <SelectContent className="find-select-content">
                    {countryBranches.map((br) => (
                      <SelectItem key={br} value={br}>
                        {br}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Trip Name */}
            <div className="find-field-row">
              <label htmlFor="trip-name">Trip Name :</label>
              <Input
                id="trip-name"
                className="find-field-input"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                placeholder="Trip Name"
              />
            </div>

            {/* Trip Type Toggle (Pickup / Drop / Shuttle) */}
            <div className="find-field-row find-trip-type-row">
              <span className="find-field-label">Trip Type :</span>
              <div
                className={`find-trip-type-options${tripCreation === "Route Master" ? " is-three-cols" : ""}`}
              >
                <button
                  type="button"
                  className={`find-trip-type-button${tripType === "Pickup" ? " is-selected" : ""}`}
                  onClick={() => setTripType("Pickup")}
                >
                  Pickup
                </button>
                <button
                  type="button"
                  className={`find-trip-type-button${tripType === "Drop" ? " is-selected" : ""}`}
                  onClick={() => setTripType("Drop")}
                >
                  Drop
                </button>
                {tripCreation === "Route Master" && (
                  <button
                    type="button"
                    className={`find-trip-type-button${tripType === "Shuttle" ? " is-selected" : ""}`}
                    onClick={() => setTripType("Shuttle")}
                  >
                    Shuttle
                  </button>
                )}
              </div>
            </div>

            {/* Route Selection (Exclusive to Route Master per FRS-SB-10349-1) */}
            {tripCreation === "Route Master" && (
              <>
                <div className="find-field-row">
                  <label htmlFor="route-select">Route * :</label>
                  <Select value={selectedRouteId} onValueChange={setSelectedRouteId}>
                    <SelectTrigger id="route-select" className="find-field-select">
                      <SelectValue placeholder="Select Route" />
                    </SelectTrigger>
                    <SelectContent className="find-select-content">
                      {countryRoutes.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.routeName} ({r.routeCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Read-Only Route Summary Card (Uffizio Web Design System) */}
                <div className="route-summary-card" role="region" aria-label="Route Summary">
                  <div className="route-summary-header">
                    <span className="route-summary-title">Route Summary (Read-Only)</span>
                    <span className="route-summary-code">{activeRoute.routeCode}</span>
                  </div>

                  <div className="route-summary-body">
                    <div className="route-summary-kv">
                      <span className="route-summary-label">Start Point</span>
                      <span className="route-summary-value">
                        <span className="route-summary-pin is-start">A</span>
                        <span className="truncate">{activeRoute.startPoint.name}</span>
                      </span>
                    </div>

                    <div className="route-summary-kv">
                      <span className="route-summary-label">End Point</span>
                      <span className="route-summary-value">
                        <span className="route-summary-pin is-end">B</span>
                        <span className="truncate">{activeRoute.endPoint.name}</span>
                      </span>
                    </div>
                  </div>

                  <div
                    className={`route-summary-kpis${tripType === "Shuttle" ? " is-four-cols" : ""}`}
                  >
                    <div className="route-summary-kpi">
                      <span className="route-summary-kpi-val">
                        {activeRoute.waypoints.length}
                      </span>
                      <span className="route-summary-kpi-lbl">Stops</span>
                    </div>
                    <div className="route-summary-kpi">
                      <span className="route-summary-kpi-val">
                        {activeRoute.distanceKm} km
                      </span>
                      <span className="route-summary-kpi-lbl">Distance</span>
                    </div>
                    <div className="route-summary-kpi">
                      <span className="route-summary-kpi-val">
                        {activeRoute.durationMin} min
                      </span>
                      <span className="route-summary-kpi-lbl">Est. Time</span>
                    </div>
                    {tripType === "Shuttle" && (
                      <div className="route-summary-kpi">
                        <span className="route-summary-kpi-val is-loop">A &gt; B &gt; A</span>
                        <span className="route-summary-kpi-lbl">Loop</span>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Create Trip Without Path Checkbox (Only for Manual) */}
            {tripCreation !== "Route Master" && (
              <div className="find-without-path-row">
                <Checkbox
                  id="without-path"
                  checked={withoutPath}
                  onCheckedChange={(checked) => setWithoutPath(!!checked)}
                  className="find-without-path-checkbox"
                />
                <label htmlFor="without-path">Create Trip Without Path</label>
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* STEP 2: PLAN YOUR TRIP ORDER (Screenshots 2, 4, 6)                  */}
        {/* =================================================================== */}
        {activeStep === 2 && (
          <div className="find-travel-fields">
            {tripCreation === "Route Master" ? (
              <>
                {/* Lock Alert Banner */}
                <div className="route-locked-banner">
                  <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                  <span>Route locked – taken from Routes Master (cannot be edited or re-routed)</span>
                </div>

                {/* Ordered Route Stop List */}
                <div className="route-order-list">
                  {/* Point A (Start) */}
                  <div className="route-order-item">
                    <span className="marker-circle marker-start w-5 h-5 text-[10px]">A</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[10px] text-foreground">Start Point</div>
                      <div className="text-[9px] text-muted-foreground truncate">
                        {activeRoute.startPoint.name}
                      </div>
                    </div>
                    <Lock className="h-3 w-3 text-muted-foreground" />
                  </div>

                  {/* Waypoints */}
                  {activeRoute.waypoints.map((wp) => (
                    <div key={wp.id} className="route-order-item">
                      <span className="marker-circle marker-waypoint w-5 h-5 text-[10px]">
                        {wp.sequence}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[10px] text-foreground">Stop {wp.sequence}</div>
                        <div className="text-[9px] text-muted-foreground truncate">{wp.name}</div>
                      </div>
                      <Lock className="h-3 w-3 text-muted-foreground" />
                    </div>
                  ))}

                  {/* Point B (End) */}
                  <div className="route-order-item">
                    <span className="marker-circle marker-end w-5 h-5 text-[10px]">B</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-[10px] text-foreground">End Point</div>
                      <div className="text-[9px] text-muted-foreground truncate">
                        {activeRoute.endPoint.name}
                      </div>
                    </div>
                    <Lock className="h-3 w-3 text-muted-foreground" />
                  </div>

                  {/* Automatic Loop Row for Shuttle */}
                  {tripType === "Shuttle" && (
                    <div className="route-order-item bg-amber-50/70 border-amber-200">
                      <span className="marker-circle marker-start w-5 h-5 text-[10px]">A</span>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[10px] text-amber-900 flex items-center justify-between">
                          <span>Return to Start (Loop)</span>
                          <span className="text-[8.5px] bg-amber-200 text-amber-800 px-1 rounded">Auto</span>
                        </div>
                        <div className="text-[9px] text-amber-700 truncate">
                          {activeRoute.startPoint.name}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-[9px] text-muted-foreground mt-2 p-1.5 bg-slate-50 border border-border">
                  <span className="text-primary font-bold">Blue Line:</span> A &rarr; B (Outbound) &bull;{" "}
                  <span className="text-amber-700 font-bold">Orange Dashed:</span> B &rarr; A (Return)
                </div>
              </>
            ) : (
              /* Manual Flow Points (Matching user's screenshots 2, 4, 6) */
              <>
                {/* Header row link */}
                <div className="flex justify-end pb-1">
                  <button
                    type="button"
                    onClick={() => handleOpenPointModal("waypoint")}
                    className="text-[9.5px] text-primary hover:underline flex items-center gap-0.5"
                  >
                    Add Point &#x2b07;
                  </button>
                </div>

                {/* Points Table with "Points" and "Return Point" Columns */}
                <table className="plan-points-table">
                  <thead>
                    <tr>
                      <th>Points</th>
                      <th>Return Point</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* 1. START POINT ROW */}
                    <tr>
                      <td>
                        <div className="plan-point-cell">
                          {/* Green Flag Icon */}
                          <div className="shrink-0 mt-0.5">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" fill="#388e3c" stroke="#1b5e20" strokeWidth="1.5"/>
                              <line x1="4" y1="22" x2="4" y2="15" stroke="#212121" strokeWidth="2.5" strokeLinecap="round"/>
                            </svg>
                          </div>
                          <div className="min-w-0 flex-1">
                            {manualStartPoint ? (
                              <>
                                <div className="font-bold text-[10px] text-foreground">{manualStartPoint.name}</div>
                                <div className="text-[9px] text-muted-foreground leading-tight truncate">
                                  {manualStartPoint.location}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="font-bold text-[10px] text-foreground">Start Point</div>
                                <button
                                  type="button"
                                  onClick={() => handleOpenPointModal("start")}
                                  className="point-add-location-link"
                                >
                                  Add Location
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="text-center">--</td>
                    </tr>

                    {/* 2. WAYPOINTS ROWS */}
                    {manualWaypoints.map((wp, idx) => (
                      <tr key={wp.id}>
                        <td>
                          <div className="plan-point-cell">
                            {/* Red Circle with number */}
                            <div className="marker-waypoint-circle shrink-0 w-4 h-4 text-[9px] mt-0.5">
                              {idx + 2}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-[10px] text-foreground">{wp.name}</div>
                              <div className="text-[9px] text-muted-foreground leading-tight truncate">
                                {wp.location}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Checkbox
                              checked={!!wp.isReturnPoint}
                              onCheckedChange={() => toggleReturnPoint(wp.id)}
                              className="h-3 w-3 rounded-none"
                            />
                            <GripVertical className="h-3 w-3 text-muted-foreground cursor-grab" />
                            <button
                              type="button"
                              onClick={() => handleDeleteWaypoint(wp.id)}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {/* 3. END POINT ROW */}
                    <tr>
                      <td>
                        <div className="plan-point-cell">
                          {/* Checkered Flag Icon */}
                          <div className="shrink-0 mt-0.5">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                              <rect x="4" y="3" width="6" height="5" fill="#212121"/>
                              <rect x="10" y="3" width="6" height="5" fill="#ffffff"/>
                              <rect x="4" y="8" width="6" height="5" fill="#ffffff"/>
                              <rect x="10" y="8" width="6" height="5" fill="#212121"/>
                              <rect x="4" y="3" width="12" height="10" fill="none" stroke="#212121" strokeWidth="1.2"/>
                              <line x1="4" y1="2" x2="4" y2="22" stroke="#212121" strokeWidth="2.5" strokeLinecap="round"/>
                            </svg>
                          </div>
                          <div className="min-w-0 flex-1">
                            {manualEndPoint ? (
                              <>
                                <div className="font-bold text-[10px] text-foreground">{manualEndPoint.name}</div>
                                <div className="text-[9px] text-muted-foreground leading-tight truncate">
                                  {manualEndPoint.location}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="font-bold text-[10px] text-foreground">End Point</div>
                                <button
                                  type="button"
                                  onClick={() => handleOpenPointModal("end")}
                                  className="point-add-location-link"
                                >
                                  Add Location
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="text-center">--</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* STEP 3: ALLOCATE STUDENTS                                           */}
        {/* =================================================================== */}
        {activeStep === 3 && (
          <div className="find-travel-fields">
            {/* Allocation Method Radio */}
            <div className="flex items-center gap-4 text-[10px] text-foreground pb-1 border-b border-border">
              <span>Point Allocation Via:</span>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="allocVia"
                  checked={allocationVia === "Parent App"}
                  onChange={() => setAllocationVia("Parent App")}
                />
                Parent App
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="allocVia"
                  checked={allocationVia === "Manual"}
                  onChange={() => setAllocationVia("Manual")}
                />
                Manual
              </label>
            </div>

            {/* Quick Actions */}
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAddStudentOpen(true)}
                className="h-6 text-[9.5px] rounded-none"
              >
                <UserPlus className="h-3 w-3 mr-1" />
                Add Student
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => alert("Simulate Excel Student Point Allocation upload.")}
                className="h-6 text-[9.5px] rounded-none ml-auto"
              >
                <Upload className="h-3 w-3 mr-1" />
                Upload Points
              </Button>
            </div>

            {/* Metric Tiles */}
            <div className="grid grid-cols-3 gap-1.5">
              <div className="p-2 bg-emerald-50 border border-emerald-200 text-center">
                <span className="text-[9px] text-emerald-700 block">Allocated</span>
                <span className="text-xs font-bold text-emerald-900">{allocatedCount}</span>
              </div>
              <div className="p-2 bg-red-50 border border-red-200 text-center">
                <span className="text-[9px] text-red-700 block">Not Allocated</span>
                <span className="text-xs font-bold text-red-900">{notAllocatedCount}</span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 text-center">
                <span className="text-[9px] text-muted-foreground block">Total</span>
                <span className="text-xs font-bold text-slate-800">{studentList.length}</span>
              </div>
            </div>

            {/* Filter Dropdowns for Multi-School Shuttle */}
            <div className="grid grid-cols-2 gap-1.5">
              <Select value={schoolFilter} onValueChange={setSchoolFilter}>
                <SelectTrigger className="find-field-select h-[22px] text-[9.5px]">
                  <SelectValue placeholder="School" />
                </SelectTrigger>
                <SelectContent className="find-select-content">
                  <SelectItem value="ALL">All Schools</SelectItem>
                  {multiBranches.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={classFilter} onValueChange={setClassFilter}>
                <SelectTrigger className="find-field-select h-[22px] text-[9.5px]">
                  <SelectValue placeholder="Class" />
                </SelectTrigger>
                <SelectContent className="find-select-content">
                  <SelectItem value="ALL">All Classes</SelectItem>
                  <SelectItem value="10th">10th Grade</SelectItem>
                  <SelectItem value="9th">9th Grade</SelectItem>
                  <SelectItem value="8th">8th Grade</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Students Table */}
            <div className="border border-border max-h-[160px] overflow-y-auto">
              <table className="sb-trip-table w-full">
                <thead>
                  <tr className="sb-group-header">
                    <th>Student</th>
                    <th>School</th>
                    <th style={{ width: "50px" }}>Class</th>
                    <th style={{ width: "70px" }}>Stop</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((st) => (
                    <tr key={st.id}>
                      <td className="font-semibold">{st.name}</td>
                      <td className="text-[9px] truncate">{st.school}</td>
                      <td>{st.classDivision}</td>
                      <td>
                        <Select
                          value={st.allocatedStopId || "none"}
                          onValueChange={(val) => {
                            setStudentList((prev) =>
                              prev.map((item) =>
                                item.id === st.id
                                  ? { ...item, allocatedStopId: val === "none" ? undefined : val }
                                  : item
                              )
                            );
                          }}
                        >
                          <SelectTrigger className="h-[20px] text-[9px] rounded-none px-1">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent className="trip-select-content">
                            <SelectItem value="none">-- None --</SelectItem>
                            <SelectItem value="stop-1">Stop 1</SelectItem>
                            <SelectItem value="stop-2">Stop 2</SelectItem>
                            <SelectItem value="stop-3">Stop 3</SelectItem>
                            <SelectItem value="stop-4">Stop 4</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* STEP 4: SET YOUR SCHEDULE                                          */}
        {/* =================================================================== */}
        {activeStep === 4 && (
          <div className="find-travel-fields">
            {/* Shift Dropdown */}
            <div className="find-field-row">
              <label>Shift :</label>
              <Select value={selectedShiftId} onValueChange={setSelectedShiftId}>
                <SelectTrigger className="find-field-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="find-select-content">
                  {SHIFTS.map((sh) => (
                    <SelectItem key={sh.id} value={sh.id}>
                      {sh.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Trip Start Buffer Time */}
            <div className="find-field-row">
              <label>Buffer Time :</label>
              <div className="flex items-center gap-1 w-full">
                <Input
                  className="find-field-input w-16"
                  value={bufferTime}
                  onChange={(e) => setBufferTime(e.target.value)}
                />
                <span className="text-[10px] text-muted-foreground">Min</span>
              </div>
            </div>

            {/* Multi-Bus Selection */}
            <div className="find-field-row">
              <label>Bus * :</label>
              <div className="flex flex-col gap-1 w-full">
                <div className="flex flex-wrap gap-1 min-h-[24px] p-1 border border-smartbus-border bg-background">
                  {selectedBuses.map((b) => (
                    <span key={b} className="shuttle-school-chip bg-blue-50 text-blue-900 border-blue-200">
                      {b}
                      <button
                        type="button"
                        onClick={() => toggleBusSelection(b)}
                        className="hover:text-destructive ml-0.5"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
                <Select onValueChange={toggleBusSelection}>
                  <SelectTrigger className="find-field-select text-[9.5px] h-[22px]">
                    <SelectValue placeholder="+ Add Bus to Schedule" />
                  </SelectTrigger>
                  <SelectContent className="find-select-content">
                    {countryBuses.map((bus) => (
                      <SelectItem key={bus.id} value={bus.regNo}>
                        {bus.regNo} ({bus.capacity} seats)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {busConflictError && (
              <div className="text-[9.5px] text-destructive bg-destructive/10 p-1.5 border border-destructive/20 flex items-center gap-1">
                <AlertCircle className="h-3 w-3 shrink-0" />
                <span>{busConflictError}</span>
              </div>
            )}

            {/* Type Radio: Temporary vs Permanent */}
            <div className="find-field-row">
              <span className="find-field-label">Type :</span>
              <div className="flex items-center gap-3 text-[10px]">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="schedType"
                    checked={scheduleType === "Temporary"}
                    onChange={() => setScheduleType("Temporary")}
                  />
                  Temporary
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="schedType"
                    checked={scheduleType === "Permanent"}
                    onChange={() => setScheduleType("Permanent")}
                  />
                  Permanent
                </label>
              </div>
            </div>

            {/* Validity Range */}
            {scheduleType === "Temporary" && (
              <div className="find-field-row">
                <label>Validity :</label>
                <div className="flex items-center gap-1 w-full">
                  <Input
                    className="find-field-input text-[9.5px]"
                    value={validityFrom}
                    onChange={(e) => setValidityFrom(e.target.value)}
                  />
                  <span className="text-[10px] text-muted-foreground">To</span>
                  <Input
                    className="find-field-input text-[9.5px]"
                    value={validityTo}
                    onChange={(e) => setValidityTo(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Days Toggle */}
            <div className="find-field-row">
              <span className="find-field-label">Days :</span>
              <div className="flex gap-1">
                {Object.keys(activeDays).map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setActiveDays({ ...activeDays, [day]: !activeDays[day] })}
                    className={`w-5 h-5 text-[9px] font-bold border ${activeDays[day] ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border"}`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Auto-filled Trip Timing */}
            <div className="find-field-row">
              <label>Trip Timing :</label>
              <div className="flex items-center gap-1 w-full">
                <Input className="find-field-input text-[10px] font-mono" value={timingStart} readOnly />
                <span className="text-[10px] text-muted-foreground">To</span>
                <Input className="find-field-input text-[10px] font-mono" value={timingEnd} readOnly />
              </div>
            </div>

            {/* Shuttle Loop Grace Banner */}
            {tripType === "Shuttle" && (
              <div className="p-2 bg-amber-50 border border-amber-200 text-[9.5px] text-amber-900 leading-tight">
                <strong>Shuttle Execution:</strong> Loop A &gt; B &gt; A repeats until {timingEnd}. Trip
                marked <strong>Delayed</strong> if not completed by 09:40 (+40m grace window).
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* BOTTOM NAVIGATION ACTIONS (Screenshots 1, 2, 4, 6)                   */}
        {/* =================================================================== */}
        <div className="find-travel-footer-actions">
          {activeStep === 1 && (
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="find-travel-next-btn"
            >
              Next
            </button>
          )}

          {activeStep === 2 && (
            <div className="flex items-center justify-between w-full gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveStep(1)}
                className="find-nav-btn text-primary border-primary"
              >
                Back
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => alert("Draft saved successfully.")}
                className="find-nav-btn text-primary border-primary"
              >
                Save As Draft
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveStep(1)}
                className="find-nav-btn text-primary border-primary"
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={() => setActiveStep(3)}
                className="find-nav-btn bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              >
                Routing
              </Button>
            </div>
          )}

          {activeStep === 3 && (
            <div className="flex items-center justify-between w-full">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveStep(2)}
                className="find-nav-btn text-primary border-primary"
              >
                <ArrowLeft className="h-3 w-3 mr-1" />
                Back
              </Button>
              <Button
                type="button"
                onClick={() => setActiveStep(4)}
                className="find-nav-btn bg-primary hover:bg-primary/90 text-primary-foreground font-semibold ml-auto"
              >
                Next
                <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          )}

          {activeStep === 4 && (
            <div className="flex items-center justify-between w-full">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveStep(3)}
                className="find-nav-btn text-primary border-primary"
              >
                <ArrowLeft className="h-3 w-3 mr-1" />
                Back
              </Button>
              <Button
                type="button"
                onClick={handleFinalSaveTrip}
                className="find-nav-btn bg-emerald-600 hover:bg-emerald-700 text-white font-semibold ml-auto px-4"
              >
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Save Trip
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* RIGHT INTERACTIVE MAP CANVAS (Screenshot 4)                           */}
      {/* ===================================================================== */}
      <section className="find-map-panel" aria-label="Route map">
        <div ref={mapContainerRef} className="find-map-canvas" />

        {/* Map Top Right Search Overlay (Screenshot 4) */}
        <div className="map-top-search-overlay">
          <label className="flex items-center gap-1 cursor-pointer text-[9.5px]">
            <input type="radio" name="mapSearchMode" defaultChecked />
            Map
          </label>
          <label className="flex items-center gap-1 cursor-pointer text-[9.5px]">
            <input type="radio" name="mapSearchMode" />
            Address Book
          </label>
          <div className="relative flex items-center">
            <Input
              placeholder="Search location..."
              className="h-5 text-[9px] w-36 pl-4 pr-1 border border-smartbus-border rounded-none"
            />
            <Search className="h-2.5 w-2.5 text-muted-foreground absolute left-1" />
          </div>
        </div>

        {/* Map Tools Overlay (Screenshot 4: Layers, Zoom, and Location Pin with tooltip 'Add Point') */}
        <div className="map-tools-overlay">
          <button
            type="button"
            className="map-tool-btn"
            title="Layers"
            onClick={() => alert("Toggle Map Layers")}
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="map-tool-btn"
            title="Add Point"
            onClick={() => handleOpenPointModal("waypoint")}
          >
            <MapPin className="h-3.5 w-3.5 text-blue-600" />
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT POINT (Screenshots 2, 3, 5)                       */}
      {/* ===================================================================== */}
      <Dialog open={isPointModalOpen} onOpenChange={setIsPointModalOpen}>
        <DialogContent className="p-0 border border-smartbus-border max-w-md overflow-hidden rounded-none shadow-xl">
          {/* Blue Title Banner */}
          <div className="uffizio-modal-banner">
            <span>
              {pointModalType === "start" && "Add start point"}
              {pointModalType === "end" && "Add end point"}
              {pointModalType === "waypoint" && "Add Point"}
            </span>
            <button
              type="button"
              onClick={() => setIsPointModalOpen(false)}
              className="text-white hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-4 flex flex-col gap-3 text-[10px] bg-background">
            {/* Map Preview Thumbnail */}
            <div className="w-full h-36 bg-slate-100 border border-smartbus-border relative overflow-hidden flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <MapPin className="h-6 w-6 text-blue-600 mx-auto mb-1 animate-bounce" />
                <span className="text-[9px] font-mono">{modalPosition}</span>
              </div>
              <div className="absolute top-2 left-2 flex flex-col border border-smartbus-border bg-white shadow-sm">
                <button type="button" className="w-5 h-5 flex items-center justify-center text-xs border-b">+</button>
                <button type="button" className="w-5 h-5 flex items-center justify-center text-xs">-</button>
              </div>
            </div>

            {/* Search Location Radio & Input */}
            <div className="flex items-center gap-3">
              <span className="font-semibold text-muted-foreground">Search Location</span>
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="modalSearchLoc" defaultChecked />
                Map
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="radio" name="modalSearchLoc" />
                Address Book
              </label>
            </div>
            <div className="relative">
              <Input
                placeholder="Search..."
                className="find-field-input pl-6"
              />
              <Search className="h-3 w-3 text-muted-foreground absolute left-2 top-1.5" />
            </div>

            {/* Point Name Input */}
            <div>
              <label className="font-semibold block mb-0.5">Point Name</label>
              <Input
                value={modalPointName}
                onChange={(e) => setModalPointName(e.target.value)}
                placeholder="Point Name"
                className="find-field-input"
              />
              <span className="text-[8.5px] text-muted-foreground italic mt-0.5 block">
                Avoid using '&' in checkpoint names.
              </span>
            </div>

            {/* Position Coordinates (for Add Point modal) */}
            {pointModalType === "waypoint" && (
              <div>
                <label className="font-semibold block mb-0.5">Position *</label>
                <Input
                  value={modalPosition}
                  onChange={(e) => setModalPosition(e.target.value)}
                  className="find-field-input font-mono text-[9px]"
                />
              </div>
            )}

            {/* Location Address */}
            <div>
              <label className="font-semibold block mb-0.5">Location *</label>
              <Input
                value={modalLocation}
                onChange={(e) => setModalLocation(e.target.value)}
                placeholder="Full location address"
                className="find-field-input"
              />
            </div>

            {/* Radius Segmented Button Group */}
            <div>
              <label className="font-semibold block mb-0.5">Radius *</label>
              <div className="radius-pill-group">
                {["50 m", "150 m", "300 m", "500 m", "1000 m", "Other"].map((rad) => (
                  <button
                    key={rad}
                    type="button"
                    onClick={() => setModalRadius(rad)}
                    className={`radius-pill-btn ${modalRadius === rad ? "active" : ""}`}
                  >
                    {rad}
                  </button>
                ))}
              </div>
            </div>

            {/* Add as Address Checkbox */}
            <div className="flex items-center gap-1.5 mt-0.5">
              <Checkbox
                id="modal-add-address"
                checked={modalAddAsAddress}
                onCheckedChange={(c) => setModalAddAsAddress(!!c)}
                className="h-3 w-3 rounded-none"
              />
              <label htmlFor="modal-add-address" className="text-[9.5px] cursor-pointer">
                Add as address
              </label>
            </div>
          </div>

          {/* Modal Footer with Save and Cancel buttons */}
          <div className="p-3 border-t border-smartbus-border bg-slate-50 flex items-center justify-center gap-4">
            <Button
              type="button"
              onClick={handleSavePointFromModal}
              className="h-6 text-[10px] rounded-none bg-primary text-primary-foreground font-semibold px-4 flex items-center gap-1"
            >
              <Save className="h-3 w-3" />
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsPointModalOpen(false)}
              className="h-6 text-[10px] rounded-none px-4 flex items-center gap-1"
            >
              <X className="h-3 w-3" />
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ===================================================================== */}
      {/* MODAL 2: ADD STUDENT POPUP (Step 3)                                   */}
      {/* ===================================================================== */}
      <Dialog open={isAddStudentOpen} onOpenChange={setIsAddStudentOpen}>
        <DialogContent className="routes-modal-content max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Student to Trip</DialogTitle>
            <DialogDescription>Assign student from the selected schools.</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2 text-[10px]">
            <div>
              <label className="font-semibold block mb-0.5">Student Name *:</label>
              <Input
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="Full student name"
                className="detail-input"
              />
            </div>
            <div>
              <label className="font-semibold block mb-0.5">School *:</label>
              <Select value={newStudentSchool} onValueChange={setNewStudentSchool}>
                <SelectTrigger className="find-field-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="find-select-content">
                  {multiBranches.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="font-semibold block mb-0.5">Class / Division:</label>
              <Input
                value={newStudentClass}
                onChange={(e) => setNewStudentClass(e.target.value)}
                placeholder="e.g. 10th-A"
                className="detail-input"
              />
            </div>
          </div>

          <DialogFooter className="mt-3 gap-2">
            <Button
              variant="outline"
              onClick={() => setIsAddStudentOpen(false)}
              className="h-7 text-xs rounded-none"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (newStudentName.trim()) {
                  setStudentList([
                    ...studentList,
                    {
                      id: `std-${Date.now()}`,
                      name: newStudentName.trim(),
                      school: newStudentSchool,
                      classDivision: newStudentClass,
                    },
                  ]);
                  setNewStudentName("");
                }
                setIsAddStudentOpen(false);
              }}
              className="h-7 text-xs rounded-none bg-primary text-primary-foreground"
            >
              Add Student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ===================================================================== */}
      {/* MODAL 3: FINAL TRIP SAVE SUCCESS (MSG-01)                             */}
      {/* ===================================================================== */}
      <Dialog open={isSuccessModalOpen} onOpenChange={setIsSuccessModalOpen}>
        <DialogContent className="routes-modal-content max-w-sm text-center">
          <div className="py-2 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <DialogTitle className="text-sm">Trip Created Successfully!</DialogTitle>
            <DialogDescription className="text-xs mt-1">
              Trip <strong>{tripName}</strong> ({tripType}) has been registered and scheduled with{" "}
              {selectedBuses.length} bus(es). (MSG-01)
            </DialogDescription>
          </div>
          <DialogFooter className="mt-2 flex flex-wrap justify-center gap-2">
            <Link to="/tracking">
              <Button className="h-7 text-xs rounded-none bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4">
                View on Live Tracking
              </Button>
            </Link>
            <Link to="/create-trips">
              <Button variant="outline" className="h-7 text-xs rounded-none font-semibold px-4">
                Go to Trip Overview
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
    </div>
  );
}
