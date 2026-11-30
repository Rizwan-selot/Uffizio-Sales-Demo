import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, MoreHorizontal, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SharedSidebar } from "@/components/routes-master/shared-sidebar";
import { RoutesOverview } from "@/components/routes-master/routes-overview";
import { RouteDetail } from "@/components/routes-master/route-detail";
import { KMLUpload } from "@/components/routes-master/kml-upload";
import { RouteItem } from "@/components/routes-master/mock-routes-data";
import { useDemoData } from "@/lib/demo-data-context";

export const Route = createFileRoute("/routes")({
  head: () => ({
    meta: [
      { title: "Routes Master | Uffizio SmartBus" },
      {
        name: "description",
        content: "Manage and configure centralized bus routes, manual waypoints, and KML bulk onboarding in Uffizio SmartBus.",
      },
      { property: "og:title", content: "Routes Master | Uffizio SmartBus" },
      {
        property: "og:description",
        content: "Manage and configure centralized bus routes, manual waypoints, and KML bulk onboarding in Uffizio SmartBus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoutesMasterPage,
});

type ViewMode = "overview" | "add" | "view" | "edit" | "kml-upload";

function RoutesMasterPage() {
  const { dataset, countryCode } = useDemoData();
  const [viewMode, setViewMode] = useState<ViewMode>("overview");
  const [routes, setRoutes] = useState<RouteItem[]>(dataset?.routes ?? []);
  const [selectedRoute, setSelectedRoute] = useState<RouteItem | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    setRoutes(dataset?.routes ?? []);
    setSelectedRoute(null);
    setViewMode("overview");
  }, [countryCode, dataset]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Handlers
  const handleAddRoute = () => {
    setSelectedRoute(null);
    setViewMode("add");
  };

  const handleViewRoute = (route: RouteItem) => {
    setSelectedRoute(route);
    setViewMode("view");
  };

  const handleEditRoute = (route: RouteItem) => {
    setSelectedRoute(route);
    setViewMode("edit");
  };

  const handleDeleteRoute = (routeId: string) => {
    const target = routes.find((r) => r.id === routeId);
    setRoutes((prev) => prev.filter((r) => r.id !== routeId));
    showNotification(`Route '${target?.routeName}' deleted successfully.`);
  };

  const handleUploadKml = () => {
    setViewMode("kml-upload");
  };

  const handleSaveRoute = (savedRoute: RouteItem) => {
    setRoutes((prev) => {
      const exists = prev.some((r) => r.id === savedRoute.id);
      if (exists) {
        return prev.map((r) => (r.id === savedRoute.id ? savedRoute : r));
      }
      return [savedRoute, ...prev];
    });

    if (viewMode === "add") {
      showNotification(`Route '${savedRoute.routeName}' created successfully. (MSG-01)`);
    } else {
      showNotification(`Route '${savedRoute.routeName}' updated successfully. (MSG-02)`);
    }
    setViewMode("overview");
  };

  const handleSaveKmlBatch = (newRoutes: RouteItem[]) => {
    setRoutes((prev) => [...newRoutes, ...prev]);
    showNotification(
      `${newRoutes.length} route(s) saved successfully under ${newRoutes[0]?.transporter || "Transporter"}. (MSG-09)`
    );
    setViewMode("overview");
  };

  return (
    <div className="sb-listing-page">
      {/* 70px Fixed Dark Navy Sidebar */}
      <SharedSidebar activeModule="Routes" />

      {/* Main Content Area */}
      {viewMode === "kml-upload" ? (
        <main className="sb-kml-fullscreen-main">
          <KMLUpload
            onCancel={() => setViewMode("overview")}
            onSaveBatch={handleSaveKmlBatch}
          />
        </main>
      ) : (
        <main className="sb-listing-main">
          {/* Top Header Banner */}
          <header className="sb-listing-header">
            <h1>SmartBus Master</h1>
            <div className="sb-header-actions">
              <Button
                variant="ghost"
                size="icon"
                className="sb-header-icon"
                aria-label="More options"
                title="More options"
              >
                <MoreHorizontal />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="sb-header-icon"
                aria-label="Profile"
                title="Profile"
              >
                <UserRound />
              </Button>
            </div>
          </header>

          {/* Global Notification Banner */}
          {notification && (
            <div className="routes-notification-banner">
              <CheckCircle2 className="h-4 w-4 mr-1.5 shrink-0 text-emerald-600" />
              <span>{notification}</span>
            </div>
          )}

          {/* View Switching */}
          {viewMode === "overview" && (
            <RoutesOverview
              routes={routes}
              onAddRoute={handleAddRoute}
              onViewRoute={handleViewRoute}
              onEditRoute={handleEditRoute}
              onDeleteRoute={handleDeleteRoute}
              onUploadKml={handleUploadKml}
            />
          )}

          {(viewMode === "add" || viewMode === "view" || viewMode === "edit") && (
            <RouteDetail
              mode={viewMode}
              initialRoute={selectedRoute}
              existingRoutes={routes}
              onSave={handleSaveRoute}
              onCancel={() => setViewMode("overview")}
              onSwitchToEdit={() => setViewMode("edit")}
            />
          )}
        </main>
      )}
    </div>
  );
}
