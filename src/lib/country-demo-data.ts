import {
  FLEET_STATUS_DATA,
  MODEL_DEVICES_DATA,
  REPORTED_EVENT_GROUPS,
  UAE_INCIDENT_CLUSTERS,
  VEHICLE_TYPE_DATA,
  WEB_VS_MOBILE_DATA,
  type DonutSegment,
  type IncidentCluster,
  type ReportedEventGroup,
} from "@/components/dashboards/mock-dashboards-data";
import {
  ACTUAL_PATH_COORDS,
  DEFINED_PATH_COORDS,
  LIVE_TRIPS_DATA,
  TRACKING_CHECKPOINTS,
  TRACKING_STUDENTS,
  VIDEO_SCHOOL_GROUPS,
  type CheckpointRow,
  type LiveTripItem,
  type VideoSchoolGroup,
} from "@/components/tracking/mock-tracking-data";
import {
  INITIAL_ROUTES,
  type RouteItem,
} from "@/components/routes-master/mock-routes-data";
import {
  AVAILABLE_BUSES,
  INITIAL_TRIPS,
  type TripOverviewItem,
} from "@/components/trip-creation/mock-trips-data";

export type CountryCode = "ae" | "in" | "sa" | "us" | "gb" | "ke";

export interface CountryMeta {
  code: CountryCode;
  name: string;
  shortName: string;
  flag: string;
  city: string;
  regionLabel: string;
  center: [number, number];
  defaultZoom: number;
  incidentZoom: number;
  fleetCountLabel: string;
  schoolsCountLabel: string;
  regions: string[];
}

export interface DashboardMetrics {
  totalVehicles: number;
  availabilityPercent: string;
  availableVehicles: number;
  onTrip: number;
  offTrip: number;
  dailyTrips: number;
  boardedStudents: number;
  tripDurationOver30: number;
  tripDurationOver45: number;
  tripDurationOver60: number;
  doubleRoutePercent: number;
  doubleRouteCount: number;
  seatOccupancyPercent: number;
  totalStudents: number;
  availableSeats: number;
  startDelayTrips: number;
  endDelayTrips: number;
  pointNotAllocPickupToday: number;
  pointNotAllocDropToday: number;
  tripNotAllocPickup: number;
  tripNotAllocDrop: number;
  totalAlerts: number;
  fleetStatus: DonutSegment[];
  vehicleTypes: DonutSegment[];
  modelDevices: DonutSegment[];
  webVsMobile: DonutSegment[];
}

export interface CountryDemoDataset {
  meta: CountryMeta;
  dashboard: DashboardMetrics;
  liveTrips: LiveTripItem[];
  definedPathCoords: [number, number][];
  actualPathCoords: [number, number][];
  checkpoints: CheckpointRow[];
  trackingStudents: Array<{ name: string; cp: string; addr: string; status: string }>;
  videoSchoolGroups: VideoSchoolGroup[];
  routes: RouteItem[];
  tripsOverview: TripOverviewItem[];
  availableBuses: Array<{ id: string; regNo: string; capacity: number; status: string }>;
  incidentClusters: IncidentCluster[];
  reportedEventGroups: ReportedEventGroup[];
}

export const COUNTRIES: CountryMeta[] = [
  {
    code: "ae",
    name: "United Arab Emirates",
    shortName: "UAE",
    flag: "🇦🇪",
    city: "Dubai & Sharjah",
    regionLabel: "Middle East",
    center: [25.2048, 55.295],
    defaultZoom: 12,
    incidentZoom: 9,
    fleetCountLabel: "10,519 Vehicles",
    schoolsCountLabel: "320+ Schools",
    regions: ["All Schools", "Abu Dhabi Region", "Dubai Region", "Sharjah Region", "Northern Emirates"],
  },
  {
    code: "in",
    name: "India",
    shortName: "India",
    flag: "🇮🇳",
    city: "Ahmedabad, Gujarat",
    regionLabel: "South Asia",
    center: [23.0225, 72.5714],
    defaultZoom: 12,
    incidentZoom: 10,
    fleetCountLabel: "4,820 Vehicles",
    schoolsCountLabel: "185+ Schools",
    regions: ["All Schools", "Ahmedabad West", "SG Highway Corridor", "Gandhinagar", "Surat & Vadodara"],
  },
  {
    code: "sa",
    name: "Saudi Arabia",
    shortName: "KSA",
    flag: "🇸🇦",
    city: "Riyadh",
    regionLabel: "Middle East",
    center: [24.7136, 46.6753],
    defaultZoom: 12,
    incidentZoom: 10,
    fleetCountLabel: "7,340 Vehicles",
    schoolsCountLabel: "240+ Schools",
    regions: ["All Schools", "Riyadh North", "Olaya & Sulaimaniyah", "Jeddah Coast", "Eastern Province"],
  },
  {
    code: "us",
    name: "United States",
    shortName: "USA",
    flag: "🇺🇸",
    city: "Dallas, Texas",
    regionLabel: "North America",
    center: [32.7767, -96.797],
    defaultZoom: 12,
    incidentZoom: 10,
    fleetCountLabel: "6,190 Vehicles",
    schoolsCountLabel: "210+ Districts",
    regions: ["All Schools", "Dallas ISD", "Highland Park ISD", "Plano & Frisco", "Fort Worth Metro"],
  },
  {
    code: "gb",
    name: "United Kingdom",
    shortName: "UK",
    flag: "🇬🇧",
    city: "London",
    regionLabel: "Europe",
    center: [51.5072, -0.1276],
    defaultZoom: 12,
    incidentZoom: 10,
    fleetCountLabel: "3,450 Vehicles",
    schoolsCountLabel: "145+ Academies",
    regions: ["All Schools", "Central London", "Kensington & Chelsea", "Camden & Islington", "Greater London"],
  },
  {
    code: "ke",
    name: "Kenya",
    shortName: "Kenya",
    flag: "🇰🇪",
    city: "Nairobi",
    regionLabel: "East Africa",
    center: [-1.2921, 36.8219],
    defaultZoom: 12,
    incidentZoom: 10,
    fleetCountLabel: "2,180 Vehicles",
    schoolsCountLabel: "95+ Schools",
    regions: ["All Schools", "Westlands & Kilimani", "Karen & Lang'ata", "Lavington", "Nairobi CBD"],
  },
];

interface CountryLocalizationProfile {
  scale: number;
  baseCenter: [number, number];
  schools: [string, string, string];
  branches: [string, string, string];
  transporters: [string, string];
  platePrefix: string;
  phonePrefix: string;
  drivers: string[];
  students: string[];
  areas: string[];
  streets: string[];
  tripLabels: string[];
  citySuffix: string;
}

const PROFILES: Record<Exclude<CountryCode, "ae">, CountryLocalizationProfile> = {
  in: {
    scale: 0.46,
    baseCenter: [23.0225, 72.5714],
    schools: ["Delhi Public School Bopal", "Udgam School for Children", "Zydus School for Excellence"],
    branches: ["Bopal Campus", "Thaltej Wing", "Vastrapur Campus"],
    transporters: ["Gujarat School Transit", "Sabarmati Fleet Lines"],
    platePrefix: "GJ-01-BX",
    phonePrefix: "+91 98250",
    drivers: ["Rajesh Patel", "Mahesh Solanki", "Dinesh Jadeja", "Kiran Chauhan", "Suresh Parmar", "Vikram Rathod", "Nitin Desai", "Paresh Gohil", "Harish Mehta"],
    students: ["Aarav Shah", "Diya Patel", "Vihaan Mehta", "Ananya Joshi", "Kabir Desai", "Myra Trivedi", "Reyansh Bhatt", "Isha Pandya", "Rohan Kulkarni"],
    areas: ["Bopal", "Satellite", "Prahlad Nagar", "Vastrapur", "Navrangpura", "Thaltej", "Bodakdev", "SG Highway", "Gota", "Science City"],
    streets: ["SG Highway, Bopal", "100 Feet Road, Satellite", "Corporate Road, Prahlad Nagar", "Judges Bungalow Rd, Bodakdev", "Drive-In Road, Thaltej", "C.G. Road, Navrangpura", "Sindhu Bhavan Marg, Thaltej", "IIM Road, Vastrapur"],
    tripLabels: [
      "Bopal–SG Highway Morning Pickup",
      "Satellite–Prahlad Nagar Pickup",
      "Navrangpura Primary Pickup",
      "Bopal–SG Highway Afternoon Drop",
      "Thaltej–Science City Drop",
      "Vastrapur Morning Pickup",
      "Bodakdev–Sindhu Bhavan Express",
      "Gota–Chandkheda Morning Pickup",
      "Paldi–Ellisbridge Nursery Pickup",
      "Maninagar South Drop",
      "Paldi–Ellisbridge Afternoon Drop",
      "Naroda–Nikol Morning Pickup",
      "Sabarmati–Motera Pickup",
      "Memnagar–Gurukul Primary Pickup",
      "Sabarmati–Motera Afternoon Drop",
      "Memnagar–Gurukul Afternoon Drop",
      "Shela–South Bopal Drop",
      "Riverfront Sports Shuttle",
    ],
    citySuffix: "Ahmedabad, India",
  },
  sa: {
    scale: 0.7,
    baseCenter: [24.7136, 46.6753],
    schools: ["Riyadh International School", "King Faisal School", "Al Yasmin International"],
    branches: ["Olaya Campus", "Diplomatic Quarter", "Al Nakheel Wing"],
    transporters: ["Najd School Transport", "Al Riyadh Mobility"],
    platePrefix: "KSA-RUH",
    phonePrefix: "+966 50",
    drivers: ["Abdullah Al Qahtani", "Fahad Al Dosari", "Saud Al Harbi", "Turki Al Otaibi", "Bandar Al Shehri", "Majed Al Ghamdi", "Sultan Al Mutairi", "Nawaf Al Zahrani", "Yasser Al Subaie"],
    students: ["Faisal Al Saud", "Noura Al Qahtani", "Salman Al Harbi", "Lama Al Otaibi", "Rakan Al Dosari", "Joud Al Ghamdi", "Waleed Al Shehri", "Reema Al Zahrani", "Badr Al Mutairi"],
    areas: ["Al Olaya", "Al Malaz", "Al Nakheel", "Al Yasmin", "Al Sahafa", "Hittin", "Al Muruj", "Diplomatic Quarter", "Al Rabwah", "Al Narjis"],
    streets: ["King Fahd Road, Al Olaya", "Prince Turki St, Al Nakheel", "Tahlia Street, Al Sulaimaniyah", "Northern Ring Rd, Al Yasmin", "Al Urubah Rd, Diplomatic Quarter", "Khurais Road, Al Malaz", "Anas Bin Malik Rd, Al Sahafa", "Imam Saud Rd, Al Muruj"],
    tripLabels: [
      "Olaya–Al Malaz Morning Pickup",
      "Al Nakheel–Hittin Pickup",
      "Diplomatic Quarter Primary Pickup",
      "Olaya–Al Malaz Afternoon Drop",
      "Al Yasmin–Al Narjis Drop",
      "Al Sahafa Morning Pickup",
      "Al Muruj–Tahlia Express Drop",
      "King Abdullah District Pickup",
      "Al Rabwah Nursery Pickup",
      "Al Rawdah South Drop",
      "Al Rabwah Afternoon Drop",
      "Al Sulay Morning Pickup",
      "Al Hamra–Qurtubah Pickup",
      "Granada Primary Pickup",
      "Al Hamra–Qurtubah Afternoon Drop",
      "Granada Afternoon Drop",
      "Al Aqiq–Hittin Drop",
      "Riyadh Park Sports Shuttle",
    ],
    citySuffix: "Riyadh, Saudi Arabia",
  },
  us: {
    scale: 0.59,
    baseCenter: [32.7767, -96.797],
    schools: ["Highland Park Academy", "Dallas Metro Prep", "Plano West International"],
    branches: ["Uptown Campus", "Preston Hollow", "Lake Highlands Wing"],
    transporters: ["Lone Star Student Transit", "Metroplex School Bus Co."],
    platePrefix: "TX-SB",
    phonePrefix: "+1 (214) 555",
    drivers: ["Marcus Johnson", "David Miller", "Carlos Ramirez", "Robert Carter", "James Walker", "Anthony Brooks", "Michael Turner", "Daniel Collins", "Kevin Stewart"],
    students: ["Emma Carter", "Liam Johnson", "Olivia Martinez", "Noah Anderson", "Ava Thompson", "Elijah White", "Sophia Harris", "Lucas Clark", "Mia Robinson"],
    areas: ["Uptown", "Highland Park", "Oak Lawn", "Preston Hollow", "Lake Highlands", "Bishop Arts", "Deep Ellum", "Knox-Henderson", "Richardson", "Irving"],
    streets: ["McKinney Ave, Uptown", "Preston Road, Highland Park", "Oak Lawn Ave, Dallas", "Northwest Hwy, Preston Hollow", "Mockingbird Ln, Lake Highlands", "Bishop Ave, Oak Cliff", "Commerce St, Deep Ellum", "Greenville Ave, Lower Greenville"],
    tripLabels: [
      "Uptown–Oak Lawn Morning Pickup",
      "Highland Park–Knox Pickup",
      "Preston Hollow Primary Pickup",
      "Uptown–Oak Lawn Afternoon Drop",
      "Lake Highlands–White Rock Drop",
      "Bishop Arts Morning Pickup",
      "Lower Greenville Express Drop",
      "Richardson–Plano Corridor Pickup",
      "University Park Nursery Pickup",
      "Irving–Las Colinas Drop",
      "University Park Afternoon Drop",
      "East Dallas Morning Pickup",
      "NorthPark–Meadows Pickup",
      "Victory Park Primary Pickup",
      "NorthPark–Meadows Afternoon Drop",
      "Victory Park Afternoon Drop",
      "Trinity Groves–Design District Drop",
      "Downtown Arts Sports Shuttle",
    ],
    citySuffix: "Dallas, TX, USA",
  },
  gb: {
    scale: 0.33,
    baseCenter: [51.5072, -0.1276],
    schools: ["Westminster Academy", "Kensington Prep School", "Hampstead Comprehensive"],
    branches: ["Westminster Wing", "Kensington Campus", "Camden North"],
    transporters: ["Thames School Coaches", "London Education Transit"],
    platePrefix: "LD24-SB",
    phonePrefix: "+44 7700",
    drivers: ["Oliver Wright", "George Davies", "Arthur Evans", "Harry Thomas", "Jack Roberts", "Charlie Green", "Thomas Baker", "Henry Clarke", "Edward Hall"],
    students: ["Amelia Taylor", "Oliver Brown", "Isla Wilson", "George Davies", "Freya Evans", "Arthur Thomas", "Poppy Roberts", "Leo Walker", "Grace Hall"],
    areas: ["Westminster", "Kensington", "Camden Town", "Hampstead", "Greenwich", "Canary Wharf", "Chelsea", "Islington", "Richmond", "Wimbledon"],
    streets: ["Victoria Street, Westminster", "Kensington High St, W8", "Camden High St, NW1", "Finchley Road, Hampstead", "King's Road, Chelsea", "Upper Street, Islington", "Trafalgar Rd, Greenwich", "Euston Road, King's Cross"],
    tripLabels: [
      "Westminster–Victoria Morning Pickup",
      "Kensington–Chelsea Pickup",
      "Camden–Islington Primary Pickup",
      "Westminster–Victoria Afternoon Drop",
      "Hampstead–Highgate Drop",
      "Paddington Morning Pickup",
      "Greenwich–Blackheath Express Drop",
      "Canary Wharf–Docklands Pickup",
      "Fulham–Hammersmith Nursery Pickup",
      "Wimbledon–Putney Drop",
      "Fulham–Hammersmith Afternoon Drop",
      "Stratford East Morning Pickup",
      "Richmond–Kew Gardens Pickup",
      "Notting Hill Primary Pickup",
      "Richmond–Kew Gardens Afternoon Drop",
      "Notting Hill Afternoon Drop",
      "Battersea–Clapham Drop",
      "Hyde Park Sports Shuttle",
    ],
    citySuffix: "London, UK",
  },
  ke: {
    scale: 0.21,
    baseCenter: [-1.2921, 36.8219],
    schools: ["Brookhouse School Karen", "Braeburn School Gitanga", "Peponi House Nairobi"],
    branches: ["Karen Campus", "Lavington Wing", "Westlands Campus"],
    transporters: ["Savannah School Fleet", "Nairobi Metro Coaches"],
    platePrefix: "KDL-SB",
    phonePrefix: "+254 712",
    drivers: ["Samuel Kamau", "Peter Ochieng", "Joseph Mwangi", "David Kipchoge", "Daniel Njoroge", "John Otieno", "Paul Mutua", "Stephen Kariuki", "Francis Wanjiru"],
    students: ["Amani Kamau", "Zuri Ochieng", "Baraka Mwangi", "Neema Kipchoge", "Jabari Njoroge", "Imani Otieno", "Kofi Mutua", "Malaika Kariuki", "Taji Wanjiru"],
    areas: ["Westlands", "Kilimani", "Karen", "Lavington", "Kileleshwa", "Runda", "Muthaiga", "Lang'ata", "Parklands", "Gigiri"],
    streets: ["Waiyaki Way, Westlands", "Ngong Road, Kilimani", "Karen Road, Karen", "Gitanga Road, Lavington", "Limuru Road, Runda", "Lang'ata Road, Nairobi", "Parklands Road, Westlands", "UN Avenue, Gigiri"],
    tripLabels: [
      "Westlands–Parklands Morning Pickup",
      "Kilimani–Kileleshwa Pickup",
      "Lavington Primary Pickup",
      "Westlands–Parklands Afternoon Drop",
      "Karen–Lang'ata Drop",
      "Muthaiga Morning Pickup",
      "Runda–Gigiri Express Drop",
      "Riverside–Lavington Pickup",
      "South B–South C Nursery Pickup",
      "Nyayo–Lang'ata Drop",
      "South B–South C Afternoon Drop",
      "Industrial Area Morning Pickup",
      "Kitisuru–Spring Valley Pickup",
      "Hurlingham Primary Pickup",
      "Kitisuru–Spring Valley Afternoon Drop",
      "Hurlingham Afternoon Drop",
      "Upper Hill–CBD Drop",
      "Kasarani Sports Shuttle",
    ],
    citySuffix: "Nairobi, Kenya",
  },
};

const UAE_CENTER: [number, number] = [25.2048, 55.295];

function shiftCoord(coord: [number, number], targetCenter: [number, number], spread = 0.65): [number, number] {
  const dLat = (coord[0] - UAE_CENTER[0]) * spread;
  const dLng = (coord[1] - UAE_CENTER[1]) * spread;
  return [
    Number((targetCenter[0] + dLat).toFixed(4)),
    Number((targetCenter[1] + dLng).toFixed(4)),
  ];
}

function scaleSegments(segments: DonutSegment[], factor: number): DonutSegment[] {
  const scaled = segments.map((s) => ({
    ...s,
    value: Math.max(1, Math.round(s.value * factor)),
  }));
  const total = scaled.reduce((acc, s) => acc + s.value, 0);
  return scaled.map((s) => ({
    ...s,
    percent: s.percent ? `${((s.value / total) * 100).toFixed(2)}%` : undefined,
  }));
}

function buildUaeDataset(): CountryDemoDataset {
  const meta = COUNTRIES[0];
  return {
    meta,
    dashboard: {
      totalVehicles: 10519,
      availabilityPercent: "68.55%",
      availableVehicles: 7211,
      onTrip: 5,
      offTrip: 10514,
      dailyTrips: 142,
      boardedStudents: 3840,
      tripDurationOver30: 3213,
      tripDurationOver45: 1840,
      tripDurationOver60: 612,
      doubleRoutePercent: 4,
      doubleRouteCount: 391,
      seatOccupancyPercent: 100,
      totalStudents: 103630,
      availableSeats: 56650,
      startDelayTrips: 404,
      endDelayTrips: 192,
      pointNotAllocPickupToday: 1020,
      pointNotAllocDropToday: 441,
      tripNotAllocPickup: 921,
      tripNotAllocDrop: 630,
      totalAlerts: 462638,
      fleetStatus: FLEET_STATUS_DATA,
      vehicleTypes: VEHICLE_TYPE_DATA,
      modelDevices: MODEL_DEVICES_DATA,
      webVsMobile: WEB_VS_MOBILE_DATA,
    },
    liveTrips: LIVE_TRIPS_DATA,
    definedPathCoords: DEFINED_PATH_COORDS,
    actualPathCoords: ACTUAL_PATH_COORDS,
    checkpoints: TRACKING_CHECKPOINTS,
    trackingStudents: TRACKING_STUDENTS,
    videoSchoolGroups: VIDEO_SCHOOL_GROUPS,
    routes: INITIAL_ROUTES,
    tripsOverview: INITIAL_TRIPS,
    availableBuses: AVAILABLE_BUSES,
    incidentClusters: UAE_INCIDENT_CLUSTERS,
    reportedEventGroups: REPORTED_EVENT_GROUPS,
  };
}

function buildLocalizedDataset(code: Exclude<CountryCode, "ae">): CountryDemoDataset {
  const meta = COUNTRIES.find((c) => c.code === code)!;
  const p = PROFILES[code];
  const fleetStatus = scaleSegments(FLEET_STATUS_DATA, p.scale);
  const totalVehicles = fleetStatus.reduce((a, b) => a + b.value, 0);
  const availableVehicles = Math.round(totalVehicles * 0.72);

  const plateMap = new Map<string, string>();
  let plateCounter = 101;
  const mapPlate = (oldPlate: string) => {
    if (!plateMap.has(oldPlate)) {
      plateMap.set(oldPlate, `${p.platePrefix}-${plateCounter}`);
      plateCounter += 17;
    }
    return plateMap.get(oldPlate)!;
  };

  const mapSchool = (oldSchool: string) => {
    if (oldSchool.includes("GEMS") || oldSchool.includes("Sharjah")) return p.schools[0];
    if (oldSchool.includes("Dubai National") || oldSchool.includes("Al Ain")) return p.schools[1];
    return p.schools[2];
  };

  const mapBranch = (oldBranch: string) => {
    if (oldBranch.includes("Nad Al Sheba") || oldBranch === "SIS") return p.branches[0];
    if (oldBranch.includes("Al Barsha")) return p.branches[1];
    return p.branches[2];
  };

  const liveTrips: LiveTripItem[] = LIVE_TRIPS_DATA.map((t, idx) => ({
    ...t,
    school: mapSchool(t.school),
    branch: mapBranch(t.branch),
    name: p.tripLabels[idx % p.tripLabels.length],
    vehicle: mapPlate(t.vehicle),
    driver: p.drivers[idx % p.drivers.length],
    mobile: `${p.phonePrefix} ${String(1040 + idx * 137).slice(0, 4)}`,
    location: `${p.streets[idx % p.streets.length]}, ${p.citySuffix}`,
    coords: shiftCoord(t.coords, p.baseCenter, 0.55),
    routePath: t.routePath?.map((c) => shiftCoord(c, p.baseCenter, 0.55)),
  }));

  const definedPathCoords = DEFINED_PATH_COORDS.map((c) => shiftCoord(c, p.baseCenter, 0.55));
  const actualPathCoords = ACTUAL_PATH_COORDS.map((c) => shiftCoord(c, p.baseCenter, 0.55));

  const checkpoints: CheckpointRow[] = TRACKING_CHECKPOINTS.map((cp, idx) => ({
    ...cp,
    name:
      cp.index === "Start"
        ? `${p.transporters[0]} Central Depot`
        : cp.index === "End"
        ? p.schools[0]
        : `${p.areas[idx % p.areas.length]} Bus Stop`,
    address: `${p.streets[idx % p.streets.length]}, ${p.citySuffix}`,
    coords: shiftCoord(cp.coords, p.baseCenter, 0.55),
  }));

  const trackingStudents = TRACKING_STUDENTS.map((s, idx) => ({
    ...s,
    name: p.students[idx % p.students.length],
    cp: `${p.areas[(idx + 1) % p.areas.length]} Bus Stop`,
    addr: `${p.streets[idx % p.streets.length]}, ${p.citySuffix}`,
  }));

  const videoSchoolGroups: VideoSchoolGroup[] = VIDEO_SCHOOL_GROUPS.map((g, gi) => ({
    school: p.schools[gi % p.schools.length],
    branch: p.branches[gi % p.branches.length],
    buses: g.buses.map((b, bi) => ({
      ...b,
      name: mapPlate(b.name),
      address: `${p.streets[(gi * 3 + bi) % p.streets.length]}, ${p.citySuffix}`,
      coords: shiftCoord(b.coords, p.baseCenter, 0.55),
    })),
  }));

  const routes: RouteItem[] = INITIAL_ROUTES.map((r, idx) => {
    const startC = shiftCoord([r.startPoint.lat, r.startPoint.lng], p.baseCenter, 0.45);
    const endC = shiftCoord([r.endPoint.lat, r.endPoint.lng], p.baseCenter, 0.45);
    return {
      ...r,
      transporter: p.transporters[idx % p.transporters.length],
      school: p.schools[idx % p.schools.length],
      routeName: `Route 0${idx + 1} – ${p.areas[idx % p.areas.length]}`,
      startPoint: { name: `${p.areas[idx % p.areas.length]} Depot`, lat: startC[0], lng: startC[1] },
      endPoint: { name: p.schools[idx % p.schools.length], lat: endC[0], lng: endC[1] },
      waypoints: r.waypoints.map((wp, wi) => {
        const wc = shiftCoord([wp.lat, wp.lng], p.baseCenter, 0.45);
        return {
          ...wp,
          name: `${p.areas[(idx + wi + 1) % p.areas.length]} Stop ${wi + 1}`,
          lat: wc[0],
          lng: wc[1],
        };
      }),
      pathCoords: r.pathCoords.map((c) => shiftCoord(c, p.baseCenter, 0.45)),
    };
  });

  const tripsOverview: TripOverviewItem[] = INITIAL_TRIPS.map((tr, idx) => ({
    ...tr,
    school: p.schools[idx % p.schools.length],
    schoolsList: idx === 0 ? [p.schools[0], p.schools[1]] : [p.schools[idx % p.schools.length]],
    branch: idx === 0 ? "Multi" : p.branches[idx % p.branches.length],
    tripName:
      idx < 2
        ? `${p.areas[idx % p.areas.length]} ${tr.tripType} 0${idx + 1}`
        : `${p.areas[(idx + 2) % p.areas.length]} ${tr.tripType} Route`,
    routeName: tr.routeName ? `Route 0${(idx % 4) + 1} – ${p.areas[idx % p.areas.length]}` : undefined,
    vehiclesList: tr.vehiclesList.map((v) => mapPlate(v)),
    createdBy: `${p.drivers[idx % p.drivers.length].split(" ")[0].toLowerCase()}@smartbus.demo`,
  }));

  const availableBuses = AVAILABLE_BUSES.map((b) => ({
    ...b,
    regNo: mapPlate(b.regNo),
  }));

  const incidentClusters: IncidentCluster[] = UAE_INCIDENT_CLUSTERS.slice(0, 28).map((c, idx) => {
    const shifted = shiftCoord([c.lat, c.lng], p.baseCenter, 0.55);
    return {
      ...c,
      lat: shifted[0],
      lng: shifted[1],
      count: Math.max(1, Math.round(c.count * p.scale)),
      region: `${p.areas[idx % p.areas.length]}, ${meta.city}`,
    };
  });

  const reportedEventGroups: ReportedEventGroup[] = REPORTED_EVENT_GROUPS.map((g) => {
    const items = g.items.map((it) => ({
      ...it,
      count: Math.max(1, Math.round(it.count * p.scale)),
    }));
    return {
      ...g,
      items,
      total: items.reduce((a, b) => a + b.count, 0),
    };
  });

  return {
    meta,
    dashboard: {
      totalVehicles,
      availabilityPercent: `${((availableVehicles / totalVehicles) * 100).toFixed(2)}%`,
      availableVehicles,
      onTrip: Math.max(4, Math.round(18 * p.scale)),
      offTrip: Math.max(10, totalVehicles - Math.max(4, Math.round(18 * p.scale))),
      dailyTrips: Math.round(180 * p.scale),
      boardedStudents: Math.round(4920 * p.scale),
      tripDurationOver30: Math.round(3213 * p.scale),
      tripDurationOver45: Math.round(1840 * p.scale),
      tripDurationOver60: Math.round(612 * p.scale),
      doubleRoutePercent: Math.max(3, Math.round(5 * p.scale + 2)),
      doubleRouteCount: Math.round(391 * p.scale),
      seatOccupancyPercent: Math.min(98, Math.round(84 + p.scale * 16)),
      totalStudents: Math.round(103630 * p.scale),
      availableSeats: Math.round(56650 * p.scale),
      startDelayTrips: Math.round(404 * p.scale),
      endDelayTrips: Math.round(192 * p.scale),
      pointNotAllocPickupToday: Math.round(1020 * p.scale),
      pointNotAllocDropToday: Math.round(441 * p.scale),
      tripNotAllocPickup: Math.round(921 * p.scale),
      tripNotAllocDrop: Math.round(630 * p.scale),
      totalAlerts: Math.round(462638 * p.scale),
      fleetStatus,
      vehicleTypes: scaleSegments(VEHICLE_TYPE_DATA, p.scale),
      modelDevices: scaleSegments(MODEL_DEVICES_DATA, p.scale),
      webVsMobile: scaleSegments(WEB_VS_MOBILE_DATA, p.scale),
    },
    liveTrips,
    definedPathCoords,
    actualPathCoords,
    checkpoints,
    trackingStudents,
    videoSchoolGroups,
    routes,
    tripsOverview,
    availableBuses,
    incidentClusters,
    reportedEventGroups,
  };
}

const DATASET_CACHE: Partial<Record<CountryCode, CountryDemoDataset>> = {};

export function getCountryDataset(code: CountryCode): CountryDemoDataset {
  if (!DATASET_CACHE[code]) {
    DATASET_CACHE[code] = code === "ae" ? buildUaeDataset() : buildLocalizedDataset(code);
  }
  return DATASET_CACHE[code]!;
}
