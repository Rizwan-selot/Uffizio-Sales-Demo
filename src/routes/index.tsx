import { createFileRoute } from "@tanstack/react-router";
import { EmptyDashboardView } from "@/components/dashboards/empty-dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | Uffizio SmartBus Demo" },
      { name: "description", content: "Uffizio SmartBus Demo Dashboard." },
    ],
  }),
  component: EmptyDashboardView,
});
