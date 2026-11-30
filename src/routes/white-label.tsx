import { createFileRoute } from "@tanstack/react-router";
import { WhiteLabelPreview } from "@/components/white-label/WhiteLabelPreview";

export const Route = createFileRoute("/white-label")({
  head: () => ({
    meta: [
      { title: "White-Label Preview | Uffizio SmartBus Demo" },
      {
        name: "description",
        content: "Dynamic White-Label Preview Generator for SmartBus Login, Admin Dashboard, and Mobile App Splash Screens.",
      },
    ],
  }),
  component: WhiteLabelPreview,
});
