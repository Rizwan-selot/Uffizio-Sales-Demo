import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import type { LayerGroup as LeafletLayerGroup, Map as LeafletMap, TileLayer as LeafletTileLayer } from "leaflet";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Filter,
  Minus,
  Plus,
  Radio,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import { useDemoData } from "@/lib/demo-data-context";

export const Route = createFileRoute("/dashboard_/incident-location")({
  head: () => ({
    meta: [
      { title: "Incident Location Dashboard | Uffizio ET SmartBus" },
      { name: "description", content: "UAE geospatial incident cluster map and reported events breakdown." },
    ],
  }),
  component: IncidentLocationDashboardPage,
});

function IncidentLocationDashboardPage() {
  const { dataset, country } = useDemoData();
  const UAE_INCIDENT_CLUSTERS = dataset?.incidentClusters ?? [];
  const REPORTED_EVENT_GROUPS = dataset?.reportedEventGroups ?? [];
  const [mapMode, setMapMode] = useState<"map" | "satellite">("map");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubType, setSelectedSubType] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    iot: true,
    safety: true,
    accident: true,
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mapReady, setMapReady] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const tileLayerRef = useRef<LeafletTileLayer | null>(null);
  const clusterLayerRef = useRef<LeafletLayerGroup | null>(null);

  const visibleClusters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return UAE_INCIDENT_CLUSTERS.filter((c) => {
      const catOk = !selectedCategory || c.category === selectedCategory;
      const subOk = !selectedSubType || c.subType === selectedSubType;
      const searchOk =
        !q ||
        c.region.toLowerCase().includes(q) ||
        c.subType.toLowerCase().includes(q);
      return catOk && subOk && searchOk;
    });
  }, [UAE_INCIDENT_CLUSTERS, selectedCategory, selectedSubType, searchQuery]);

  // Initialize Leaflet Map
  useEffect(() => {
    let mounted = true;
    async function initMap() {
      if (!mapContainerRef.current || mapRef.current) return;
      const L = await import("leaflet");
      if (!mounted || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        center: country?.center ?? [20, 25],
        zoom: country?.incidentZoom ?? 2,
        zoomControl: false,
        attributionControl: false,
      });

      tileLayerRef.current = L.tileLayer(
        "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
        { maxZoom: 19 }
      ).addTo(map);

      clusterLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setMapReady(true);
    }

    initMap();
    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        clusterLayerRef.current = null;
      }
      setMapReady(false);
    };
  }, []);

  // Re-center map when country changes
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    mapRef.current.setView(country?.center ?? [20, 25], country?.incidentZoom ?? 2, {
      animate: true,
    });
  }, [mapReady, country?.code]);

  // Switch Map / Satellite tiles
  useEffect(() => {
    async function updateTiles() {
      if (!mapReady || !mapRef.current) return;
      const L = await import("leaflet");
      if (tileLayerRef.current) {
        mapRef.current.removeLayer(tileLayerRef.current);
      }
      const url =
        mapMode === "satellite"
          ? "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
          : "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";
      tileLayerRef.current = L.tileLayer(url, { maxZoom: 19 }).addTo(mapRef.current);
    }
    updateTiles();
  }, [mapMode, mapReady]);

  // Sync hexagonal cluster markers
  useEffect(() => {
    let cancelled = false;
    async function syncMarkers() {
      if (!mapReady || !mapRef.current || !clusterLayerRef.current) return;
      const L = await import("leaflet");
      if (cancelled || !clusterLayerRef.current) return;

      clusterLayerRef.current.clearLayers();
      visibleClusters.forEach((cluster) => {
        const extraClass =
          cluster.category === "accident"
            ? "is-accident"
            : cluster.category === "safety"
              ? "is-safety"
              : "";
        const icon = L.divIcon({
          className: "",
          html: `<div class="et-hex-marker ${extraClass}" title="${cluster.region}: ${cluster.count} (${cluster.subType})">${cluster.count}</div>`,
          iconSize: [34, 36],
          iconAnchor: [17, 18],
        });
        const marker = L.marker([cluster.lat, cluster.lng], { icon });
        marker.bindPopup(
          `<div style="font-family:Open Sans,Arial,sans-serif;font-size:12px;">
            <strong>${cluster.region}</strong><br/>
            <span style="color:#b45309;font-weight:600;">${cluster.count} Events</span> · ${cluster.subType}
          </div>`
        );
        marker.addTo(clusterLayerRef.current!);
      });
    }
    syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [visibleClusters, mapReady]);

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="et-dash-shell is-dark">
      <SharedSidebar activeModule="Dashboard" activeDashboardKey="incident-location" />

      <div className="et-dash-main h-screen overflow-hidden">
        {/* Top Dark Header */}
        <header className="et-dash-topbar">
          <span className="et-dash-topbar-title">Incident Location Dashboard</span>
          <div className="et-dash-topbar-actions">
            {searchOpen && (
              <div className="flex items-center bg-slate-800 border border-slate-700 rounded px-2 py-0.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search region or event..."
                  className="bg-transparent text-xs text-slate-100 placeholder-slate-400 outline-none w-40"
                />
                <button type="button" onClick={() => { setSearchQuery(""); setSearchOpen(false); }}>
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-white" />
                </button>
              </div>
            )}
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Search location"
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="et-dash-icon-btn"
              title="Clear filters"
              onClick={() => {
                setSelectedCategory(null);
                setSelectedSubType(null);
                setSearchQuery("");
              }}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Split: UAE Map + Dark Reported Events Panel */}
        <div className="flex-1 min-h-0 flex gap-2.5 overflow-hidden">
          {/* Interactive Map Area */}
          <div className="relative flex-1 rounded-md overflow-hidden border border-[#242e42] bg-[#d9e5f0]">
            <div ref={mapContainerRef} className="w-full h-full" />

            {/* Top-left Zoom Controls */}
            <div className="absolute top-3 left-3 z-[500] flex flex-col bg-white rounded shadow-md border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn()}
                className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-100 border-b border-slate-200"
                aria-label="Zoom in"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut()}
                className="w-7 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-100"
                aria-label="Zoom out"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Active Filter Pill */}
            {(selectedCategory || selectedSubType) && (
              <div className="absolute top-3 left-14 z-[500] bg-[#141a26]/95 text-white text-xs px-3 py-1.5 rounded-full shadow flex items-center gap-2 border border-slate-700">
                <span>
                  Filtered: <strong>{selectedSubType || selectedCategory?.toUpperCase()}</strong> ({visibleClusters.length} clusters)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubType(null);
                  }}
                  className="text-slate-300 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Bottom-right Map / Satellite Switcher */}
            <div className="absolute bottom-3 right-3 z-[500] flex rounded-md overflow-hidden shadow-lg border border-slate-700 bg-[#141a26]">
              <button
                type="button"
                onClick={() => setMapMode("map")}
                className={`px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  mapMode === "map"
                    ? "bg-[#2563eb] text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Map
              </button>
              <button
                type="button"
                onClick={() => setMapMode("satellite")}
                className={`px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  mapMode === "satellite"
                    ? "bg-[#2563eb] text-white"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                Satellite
              </button>
            </div>
          </div>

          {/* Right Panel: Reported Events */}
          <aside className="w-[275px] shrink-0 rounded-md bg-[#161c2a] border border-[#242e42] p-3 flex flex-col gap-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold text-white">Reported Events</h2>
              {(selectedCategory || selectedSubType) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedSubType(null);
                  }}
                  className="text-[10px] text-sky-400 hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            {REPORTED_EVENT_GROUPS.map((group) => {
              const isOpen = openGroups[group.id];
              const isSelectedGroup = selectedCategory === group.id && !selectedSubType;
              return (
                <div
                  key={group.id}
                  className={`rounded-lg border transition-colors ${
                    isSelectedGroup
                      ? "bg-[#1d273b] border-sky-500/60"
                      : "bg-[#111622] border-[#222b3e]"
                  }`}
                >
                  {/* Group Header */}
                  <div className="p-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSubType(null);
                        setSelectedCategory((prev) => (prev === group.id ? null : group.id));
                      }}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                    >
                      <span
                        className="w-7 h-7 rounded-md flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: group.accentColor }}
                      >
                        {group.id === "iot" ? (
                          <Radio className="w-4 h-4" />
                        ) : group.id === "safety" ? (
                          <ShieldAlert className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-slate-100 leading-tight truncate">
                          {group.title}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {group.total} Total
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                        style={{ backgroundColor: group.accentColor }}
                      >
                        {group.badgeCount}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className="text-slate-400 hover:text-white p-0.5"
                        aria-label={`Toggle ${group.title}`}
                      >
                        {isOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Group Items */}
                  {isOpen && (
                    <div className="border-t border-[#1e2739] px-2.5 py-1.5 space-y-0.5">
                      {group.items.map((item) => {
                        const isItemActive = selectedSubType === item.label;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(group.id);
                              setSelectedSubType((prev) =>
                                prev === item.label ? null : item.label
                              );
                            }}
                            className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11px] transition-colors ${
                              isItemActive
                                ? "bg-sky-500/20 text-sky-300 font-semibold"
                                : "text-slate-300 hover:bg-white/5"
                            }`}
                          >
                            <span>{item.label}</span>
                            <span className="font-bold text-slate-100">{item.count}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </aside>
        </div>
      </div>
    </div>
  );
}
