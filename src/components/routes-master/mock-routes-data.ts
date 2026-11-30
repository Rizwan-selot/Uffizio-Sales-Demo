export interface Waypoint {
  id: string;
  name: string;
  lat: number;
  lng: number;
  sequence: number;
}

export interface RouteItem {
  id: string;
  transporter: string;
  school: string;
  routeName: string;
  routeCode: string;
  description: string;
  startPoint: {
    name: string;
    lat: number;
    lng: number;
  };
  waypoints: Waypoint[];
  endPoint: {
    name: string;
    lat: number;
    lng: number;
  };
  pathCoords: [number, number][];
  distanceKm: number;
  durationMin: number;
  createdBy: string;
  createdAt: string;
  modifiedBy?: string;
  modifiedAt?: string;
  source: "Manual" | "KML";
  inUse?: boolean;
}

export interface ParsedKMLRoute {
  id: string;
  routeName: string;
  routeCode: string;
  school: string;
  description: string;
  waypointCount: number;
  distanceKm: number;
  startPoint: { name: string; lat: number; lng: number };
  endPoint: { name: string; lat: number; lng: number };
  pathCoords: [number, number][];
  waypoints: Waypoint[];
  status: "Valid" | "Warning" | "Error";
  statusReason?: string;
  color: string;
}

export const TRANSPORTERS = [
  "Al Noor Transport",
  "Emirates Bus",
  "City Transit LLC",
  "Apex School Transport",
];

export const SCHOOLS_BY_TRANSPORTER: Record<string, string[]> = {
  "Al Noor Transport": ["Sharjah Intl", "Dubai Modern Academy", "Al Nahda High"],
  "Emirates Bus": ["Al Ain Academ", "Oasis Model School", "Heritage Academy"],
  "City Transit LLC": ["Delhi Public Academy", "Greenwood High"],
  "Apex School Transport": ["Universal Grammar", "Cambridge School"],
};

export const INITIAL_ROUTES: RouteItem[] = [
  {
    id: "rt-1",
    transporter: "Al Noor Transport",
    school: "Sharjah Intl",
    routeName: "Route 01 – A",
    routeCode: "RT-0001",
    description: "Morning pickup route covering central residential districts",
    startPoint: { name: "Al Nahda Depo", lat: 25.3122, lng: 55.3725 },
    waypoints: [
      { id: "wp-1-1", name: "Al Nahda Park", lat: 25.321, lng: 55.378, sequence: 1 },
      { id: "wp-1-2", name: "Sahara Centre Gate 3", lat: 25.334, lng: 55.385, sequence: 2 },
      { id: "wp-1-3", name: "Al Taawun Tower A", lat: 25.341, lng: 55.392, sequence: 3 },
      { id: "wp-1-4", name: "Al Khan Roundabout", lat: 25.348, lng: 55.398, sequence: 4 },
    ],
    endPoint: { name: "Sharjah Intl", lat: 25.358, lng: 55.412 },
    pathCoords: [
      [25.3122, 55.3725],
      [25.321, 55.378],
      [25.334, 55.385],
      [25.341, 55.392],
      [25.348, 55.398],
      [25.358, 55.412],
    ],
    distanceKm: 14.2,
    durationMin: 32,
    createdBy: "A. Khan",
    createdAt: "28-Oct-2026 08:30",
    modifiedBy: "A. Khan",
    modifiedAt: "28-Oct-2026 11:15",
    source: "Manual",
    inUse: true,
  },
  {
    id: "rt-2",
    transporter: "Al Noor Transport",
    school: "Sharjah Intl",
    routeName: "Route 02 – M",
    routeCode: "RT-0002",
    description: "Afternoon drop service from primary campus",
    startPoint: { name: "Sharjah Intl", lat: 25.358, lng: 55.412 },
    waypoints: [
      { id: "wp-2-1", name: "Maliha Road Stop", lat: 25.35, lng: 55.421, sequence: 1 },
      { id: "wp-2-2", name: "University City South", lat: 25.338, lng: 55.435, sequence: 2 },
      { id: "wp-2-3", name: "Muwaileh Commercial St", lat: 25.326, lng: 55.442, sequence: 3 },
      { id: "wp-2-4", name: "Al Juraina Square", lat: 25.318, lng: 55.45, sequence: 4 },
      { id: "wp-2-5", name: "Al Nouf Community", lat: 25.31, lng: 55.461, sequence: 5 },
      { id: "wp-2-6", name: "Safari Mall Corner", lat: 25.305, lng: 55.472, sequence: 6 },
    ],
    endPoint: { name: "Muwaileh Stop", lat: 25.298, lng: 55.485 },
    pathCoords: [
      [25.358, 55.412],
      [25.35, 55.421],
      [25.338, 55.435],
      [25.326, 55.442],
      [25.318, 55.45],
      [25.31, 55.461],
      [25.305, 55.472],
      [25.298, 55.485],
    ],
    distanceKm: 18.5,
    durationMin: 40,
    createdBy: "A. Khan",
    createdAt: "28-Oct-2026 09:15",
    source: "Manual",
    inUse: false,
  },
  {
    id: "rt-3",
    transporter: "Emirates Bus",
    school: "Al Ain Academ",
    routeName: "Route 05 – J",
    routeCode: "RT-0005",
    description: "Express morning pickup with designated student hub stops",
    startPoint: { name: "Jimi Depot", lat: 24.234, lng: 55.748 },
    waypoints: [
      { id: "wp-3-1", name: "Jimi Mall Gate 1", lat: 24.24, lng: 55.755, sequence: 1 },
      { id: "wp-3-2", name: "Al Foah Junction", lat: 24.252, lng: 55.768, sequence: 2 },
      { id: "wp-3-3", name: "Hili Fun City Stop", lat: 24.265, lng: 55.78, sequence: 3 },
    ],
    endPoint: { name: "Al Ain Academ", lat: 24.275, lng: 55.792 },
    pathCoords: [
      [24.234, 55.748],
      [24.24, 55.755],
      [24.252, 55.768],
      [24.265, 55.78],
      [24.275, 55.792],
    ],
    distanceKm: 11.2,
    durationMin: 24,
    createdBy: "S. Ali",
    createdAt: "27-Oct-2026 14:20",
    source: "Manual",
    inUse: true,
  },
  {
    id: "rt-4",
    transporter: "Emirates Bus",
    school: "Al Ain Academ",
    routeName: "Route 06 – T",
    routeCode: "RT-0006",
    description: "KML import from GIS regional transport master",
    startPoint: { name: "Town Square", lat: 24.21, lng: 55.72 },
    waypoints: [
      { id: "wp-4-1", name: "Stop 1", lat: 24.218, lng: 55.73, sequence: 1 },
      { id: "wp-4-2", name: "Stop 2", lat: 24.225, lng: 55.74, sequence: 2 },
      { id: "wp-4-3", name: "Stop 3", lat: 24.235, lng: 55.75, sequence: 3 },
      { id: "wp-4-4", name: "Stop 4", lat: 24.242, lng: 55.76, sequence: 4 },
      { id: "wp-4-5", name: "Stop 5", lat: 24.25, lng: 55.77, sequence: 5 },
      { id: "wp-4-6", name: "Stop 6", lat: 24.258, lng: 55.78, sequence: 6 },
      { id: "wp-4-7", name: "Stop 7", lat: 24.266, lng: 55.788, sequence: 7 },
      { id: "wp-4-8", name: "Stop 8", lat: 24.271, lng: 55.791, sequence: 8 },
    ],
    endPoint: { name: "Al Ain Academ", lat: 24.275, lng: 55.792 },
    pathCoords: [
      [24.21, 55.72],
      [24.218, 55.73],
      [24.225, 55.74],
      [24.235, 55.75],
      [24.242, 55.76],
      [24.25, 55.77],
      [24.258, 55.78],
      [24.266, 55.788],
      [24.271, 55.791],
      [24.275, 55.792],
    ],
    distanceKm: 16.8,
    durationMin: 38,
    createdBy: "S. Ali",
    createdAt: "27-Oct-2026 16:45",
    source: "KML",
    inUse: false,
  },
];

export const SAMPLE_KML_ROUTES: ParsedKMLRoute[] = [
  {
    id: "kml-1",
    routeName: "Route 01 – Al Nahda",
    routeCode: "RT-0001",
    school: "Sharjah Intl",
    description: "Imported folder 1 path",
    waypointCount: 4,
    distanceKm: 14.2,
    startPoint: { name: "Al Nahda Central", lat: 25.312, lng: 55.372 },
    endPoint: { name: "Sharjah Intl Academy", lat: 25.358, lng: 55.412 },
    pathCoords: [
      [25.312, 55.372],
      [25.321, 55.378],
      [25.334, 55.385],
      [25.348, 55.398],
      [25.358, 55.412],
    ],
    waypoints: [
      { id: "kw-1-1", name: "Al Nahda Park", lat: 25.321, lng: 55.378, sequence: 1 },
      { id: "kw-1-2", name: "Sahara Gate", lat: 25.334, lng: 55.385, sequence: 2 },
      { id: "kw-1-3", name: "Al Taawun St", lat: 25.341, lng: 55.392, sequence: 3 },
      { id: "kw-1-4", name: "Khan Roundabout", lat: 25.348, lng: 55.398, sequence: 4 },
    ],
    status: "Valid",
    color: "#2563eb",
  },
  {
    id: "kml-2",
    routeName: "Route 02 – Muwaileh",
    routeCode: "RT-0002",
    school: "Sharjah Intl",
    description: "Imported folder 2 path",
    waypointCount: 6,
    distanceKm: 11.8,
    startPoint: { name: "Muwaileh Comm.", lat: 25.326, lng: 55.442 },
    endPoint: { name: "Sharjah Intl Academy", lat: 25.358, lng: 55.412 },
    pathCoords: [
      [25.326, 55.442],
      [25.335, 55.438],
      [25.345, 55.425],
      [25.358, 55.412],
    ],
    waypoints: [
      { id: "kw-2-1", name: "University St", lat: 25.335, lng: 55.438, sequence: 1 },
      { id: "kw-2-2", name: "Maliha Branch", lat: 25.345, lng: 55.425, sequence: 2 },
    ],
    status: "Valid",
    color: "#ea580c",
  },
  {
    id: "kml-3",
    routeName: "Route 03 – Khan",
    routeCode: "RT-0003",
    school: "",
    description: "Imported folder 3 without school assignment",
    waypointCount: 3,
    distanceKm: 9.4,
    startPoint: { name: "Al Khan Lagoon", lat: 25.332, lng: 55.378 },
    endPoint: { name: "Campus Hub", lat: 25.355, lng: 55.415 },
    pathCoords: [
      [25.332, 55.378],
      [25.341, 55.39],
      [25.355, 55.415],
    ],
    waypoints: [
      { id: "kw-3-1", name: "Lagoon View", lat: 25.341, lng: 55.39, sequence: 1 },
    ],
    status: "Error",
    statusReason: "School req.",
    color: "#dc2626",
  },
  {
    id: "kml-4",
    routeName: "Route 04 – Rolla",
    routeCode: "RT-0002",
    school: "Sharjah Intl",
    description: "Imported folder 4 duplicate code",
    waypointCount: 5,
    distanceKm: 16.0,
    startPoint: { name: "Rolla Square", lat: 25.358, lng: 55.388 },
    endPoint: { name: "Sharjah Intl Academy", lat: 25.358, lng: 55.412 },
    pathCoords: [
      [25.358, 55.388],
      [25.355, 55.4],
      [25.358, 55.412],
    ],
    waypoints: [
      { id: "kw-4-1", name: "Clock Tower", lat: 25.355, lng: 55.4, sequence: 1 },
    ],
    status: "Error",
    statusReason: "Dup. code",
    color: "#dc2626",
  },
  {
    id: "kml-5",
    routeName: "Route 05 – Buhaira",
    routeCode: "RT-0005",
    school: "Sharjah Intl",
    description: "Loop route around corniche",
    waypointCount: 2,
    distanceKm: 7.7,
    startPoint: { name: "Corniche Hub", lat: 25.339, lng: 55.389 },
    endPoint: { name: "Corniche Hub", lat: 25.339, lng: 55.389 },
    pathCoords: [
      [25.339, 55.389],
      [25.348, 55.392],
      [25.352, 55.384],
      [25.339, 55.389],
    ],
    waypoints: [
      { id: "kw-5-1", name: "Al Majaz Waterfront", lat: 25.348, lng: 55.392, sequence: 1 },
      { id: "kw-5-2", name: "Corniche Point", lat: 25.352, lng: 55.384, sequence: 2 },
    ],
    status: "Warning",
    statusReason: "Start = End",
    color: "#16a34a",
  },
  {
    id: "kml-6",
    routeName: "Route 06 – Qasimia",
    routeCode: "RT-0006",
    school: "Sharjah Intl",
    description: "Imported folder 6 residential route",
    waypointCount: 7,
    distanceKm: 12.5,
    startPoint: { name: "Qasimia Depo", lat: 25.342, lng: 55.395 },
    endPoint: { name: "Sharjah Intl Academy", lat: 25.358, lng: 55.412 },
    pathCoords: [
      [25.342, 55.395],
      [25.348, 55.402],
      [25.358, 55.412],
    ],
    waypoints: [
      { id: "kw-6-1", name: "Mega Mall St", lat: 25.348, lng: 55.402, sequence: 1 },
    ],
    status: "Valid",
    color: "#9333ea",
  },
];
