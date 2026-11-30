export interface DonutSegment {
  name: string;
  value: number;
  percent?: string;
  color: string;
  bg?: string;
  textColor?: string;
}

export const FLEET_STATUS_DATA: DonutSegment[] = [
  {
    name: "Running",
    value: 1633,
    percent: "15.52%",
    color: "#12a100",
    bg: "#e6f6e6",
    textColor: "#147a08",
  },
  {
    name: "Idle",
    value: 232,
    percent: "2.21%",
    color: "#f7c815",
    bg: "#fef9df",
    textColor: "#8a6d00",
  },
  {
    name: "Stopped",
    value: 5346,
    percent: "50.82%",
    color: "#ff4f00",
    bg: "#fdece5",
    textColor: "#b83600",
  },
  {
    name: "InActive",
    value: 2464,
    percent: "23.42%",
    color: "#3895d3",
    bg: "#e7f2fa",
    textColor: "#1d6091",
  },
  {
    name: "No Data",
    value: 844,
    percent: "8.02%",
    color: "#b7bbc2",
    bg: "#f1f2f4",
    textColor: "#525866",
  },
];

export const VEHICLE_TYPE_DATA: DonutSegment[] = [
  { name: "School Bus 60 Seater", value: 3820, color: "#d61515" },
  { name: "School Bus 45 Seater", value: 2295, color: "#8f132a" },
  { name: "Mini Bus 30 Seater", value: 1620, color: "#7be0bd" },
  { name: "Coaster 26 Seater", value: 720, color: "#36071c" },
  { name: "Van 15 Seater", value: 490, color: "#28b8c5" },
  { name: "Shuttle Bus", value: 420, color: "#3b8bb3" },
  { name: "Special Needs Bus", value: 310, color: "#9da8c7" },
  { name: "Coach 50 Seater", value: 245, color: "#b535f0" },
  { name: "Activity Bus", value: 210, color: "#76ed5c" },
  { name: "Staff Bus", value: 160, color: "#4e08c7" },
  { name: "Supervisor Van", value: 118, color: "#4dd95e" },
  { name: "Utility Vehicle", value: 110, color: "#4169e1" },
];

export const MODEL_DEVICES_DATA: DonutSegment[] = [
  { name: "Teltonika FMB920", value: 6915, color: "#d61515" },
  { name: "Ruptela Pro5", value: 2374, color: "#4fc3e8" },
  { name: "Streamax MDVR-X5", value: 1212, color: "#8e0c5c" },
  { name: "Queclink GV300", value: 18, color: "#2e8b57" },
];

export const WEB_VS_MOBILE_DATA: DonutSegment[] = [
  { name: "Mobile App Users", value: 68420, color: "#3b82f6" },
  { name: "Web Portal Users", value: 14280, color: "#10b981" },
  { name: "Supervisor App", value: 9076, color: "#f59e0b" },
];

export interface MoeTripStatusRow {
  id: string;
  label: string;
  count: number;
  iconBg: string;
  iconColor: string;
  kind: "total" | "completed" | "ontime" | "delayed" | "early" | "missed" | "earlyPickup" | "activity";
}

export const MOE_TRIP_STATUS_ROWS: MoeTripStatusRow[] = [
  { id: "scheduled", label: "Scheduled Trips", count: 0, iconBg: "#1e3a5f", iconColor: "#60a5fa", kind: "total" },
  { id: "completed", label: "Completed Trips", count: 0, iconBg: "#14532d", iconColor: "#4ade80", kind: "completed" },
  { id: "ontime", label: "On Time Trips", count: 0, iconBg: "#1e3a2f", iconColor: "#34d399", kind: "ontime" },
  { id: "delayed", label: "Delayed Trips", count: 0, iconBg: "#4c1d24", iconColor: "#f87171", kind: "delayed" },
  { id: "early", label: "Early Trips", count: 0, iconBg: "#4c1d95", iconColor: "#c084fc", kind: "early" },
  { id: "missed", label: "No Closed (Missed) Trips", count: 0, iconBg: "#78350f", iconColor: "#fbbf24", kind: "missed" },
  { id: "early-pickup", label: "Early Pickup", count: 0, iconBg: "#713f12", iconColor: "#facc15", kind: "earlyPickup" },
  { id: "activity", label: "Activity Trips", count: 0, iconBg: "#7c2d12", iconColor: "#fb923c", kind: "activity" },
];

export const MOE_TIMING_BUCKETS = [
  { label: "<30 mins", count: 0, dotColor: "#22c55e" },
  { label: "<45 mins", count: 0, dotColor: "#3b82f6" },
  { label: "<60 mins", count: 0, dotColor: "#f97316" },
  { label: ">60 mins", count: 0, dotColor: "#ef4444" },
  { label: ">60 mins (Exception)", count: 0, dotColor: "#dc2626" },
];

export const MOE_KG_TIMING_BUCKETS = [
  { label: "<45 mins", count: 0 },
  { label: ">45 mins", count: 0 },
  { label: ">45 mins Exception", count: 0 },
];

export const MOE_FLEET_UTILIZATION = [
  { label: "Accidents - Injured", value: "0", icon: "injury", color: "#ef4444" },
  { label: "Accidents - No Injury", value: "0", icon: "shield", color: "#3b82f6" },
  { label: "Bus Breakdown", value: "0", icon: "wrench", color: "#64748b" },
  { label: "Total Trip Distance", value: "0 Kilometer", icon: "route", color: "#94a3b8" },
  { label: "Average Distance", value: "0 Kilometer", icon: "pin", color: "#06b6d4" },
  { label: "Average Trip Timing", value: "0 min", icon: "clock", color: "#3b82f6" },
  { label: "Average Speed", value: "0 km/h", icon: "gauge", color: "#a855f7" },
  { label: "Total Bus Seats", value: "0", icon: "seat", color: "#22c55e" },
];

export interface IncidentCluster {
  id: string;
  lat: number;
  lng: number;
  count: number;
  region: string;
  category: "iot" | "safety" | "accident";
  subType: string;
}

export const UAE_INCIDENT_CLUSTERS: IncidentCluster[] = [
  { id: "c1", lat: 25.276, lng: 55.34, count: 370, region: "Dubai Deira / Al Qusais", category: "iot", subType: "Speeding" },
  { id: "c2", lat: 25.346, lng: 55.43, count: 208, region: "Sharjah Central", category: "iot", subType: "Speeding" },
  { id: "c3", lat: 25.31, lng: 55.77, count: 163, region: "Al Dhaid Highway", category: "iot", subType: "Speeding" },
  { id: "c4", lat: 25.54, lng: 55.56, count: 125, region: "Umm Al Quwain", category: "iot", subType: "Video Loss" },
  { id: "c5", lat: 25.47, lng: 55.60, count: 110, region: "Falaj Al Mualla", category: "iot", subType: "Speeding" },
  { id: "c6", lat: 25.15, lng: 55.22, count: 107, region: "Al Quoz / Jumeirah", category: "iot", subType: "Speeding" },
  { id: "c7", lat: 25.12, lng: 55.34, count: 102, region: "Nad Al Sheba", category: "iot", subType: "DMS Camera Cover" },
  { id: "c8", lat: 25.41, lng: 55.52, count: 97, region: "Ajman Industrial", category: "iot", subType: "Speeding" },
  { id: "c9", lat: 25.28, lng: 55.58, count: 90, region: "Sharjah Al Sajaa", category: "iot", subType: "Speeding" },
  { id: "c10", lat: 25.23, lng: 55.61, count: 91, region: "Al Madam Road", category: "iot", subType: "PIR 1" },
  { id: "c11", lat: 25.49, lng: 55.90, count: 89, region: "Masafi Valley", category: "iot", subType: "Video Loss" },
  { id: "c12", lat: 25.85, lng: 55.98, count: 78, region: "Ras Al Khaimah North", category: "iot", subType: "Speeding" },
  { id: "c13", lat: 25.79, lng: 55.91, count: 75, region: "Al Nakheel RAK", category: "iot", subType: "Speeding" },
  { id: "c14", lat: 25.74, lng: 55.94, count: 74, region: "Al Hamra RAK", category: "iot", subType: "Video Loss" },
  { id: "c15", lat: 25.35, lng: 55.92, count: 58, region: "Al Manama", category: "iot", subType: "Speeding" },
  { id: "c16", lat: 25.06, lng: 55.26, count: 57, region: "Al Barsha / DIP", category: "iot", subType: "Speeding" },
  { id: "c17", lat: 25.37, lng: 55.39, count: 41, region: "Sharjah Corniche", category: "iot", subType: "DMS Camera Cover" },
  { id: "c18", lat: 25.21, lng: 55.27, count: 40, region: "Downtown Dubai", category: "iot", subType: "Speeding" },
  { id: "c19", lat: 25.40, lng: 55.77, count: 38, region: "Al Batayeh", category: "iot", subType: "PIR 1" },
  { id: "c20", lat: 24.99, lng: 55.72, count: 33, region: "Al Faqa", category: "iot", subType: "Speeding" },
  { id: "c21", lat: 25.17, lng: 55.94, count: 32, region: "Hatta Corridor", category: "iot", subType: "Speeding" },
  { id: "c22", lat: 25.44, lng: 55.72, count: 29, region: "Al Dhaid West", category: "iot", subType: "Video Loss" },
  { id: "c23", lat: 25.20, lng: 55.37, count: 29, region: "Mirdif / Al Warqa", category: "iot", subType: "Speeding" },
  { id: "c24", lat: 25.63, lng: 55.89, count: 28, region: "Digdaga RAK", category: "iot", subType: "Speeding" },
  { id: "c25", lat: 25.09, lng: 55.15, count: 26, region: "Dubai Marina / JLT", category: "iot", subType: "Speeding" },
  { id: "c26", lat: 25.30, lng: 55.68, count: 25, region: "Al Mileiha", category: "iot", subType: "PIR 1" },
  { id: "c27", lat: 25.56, lng: 55.90, count: 24, region: "Adhen RAK", category: "iot", subType: "Speeding" },
  { id: "c28", lat: 25.13, lng: 56.18, count: 23, region: "Fujairah South", category: "iot", subType: "Speeding" },
  { id: "c29", lat: 25.16, lng: 55.79, count: 21, region: "Al Madam", category: "iot", subType: "Speeding" },
  { id: "c30", lat: 25.03, lng: 55.79, count: 16, region: "Al Shuwaib", category: "iot", subType: "Speeding" },
  { id: "c31", lat: 24.95, lng: 56.04, count: 13, region: "Hatta Border", category: "iot", subType: "Video Loss" },
  { id: "c32", lat: 25.16, lng: 56.02, count: 12, region: "Huwaylat", category: "iot", subType: "Speeding" },
  { id: "c33", lat: 25.05, lng: 56.21, count: 12, region: "Kalba", category: "iot", subType: "Speeding" },
  { id: "c34", lat: 25.27, lng: 55.95, count: 9, region: "Masfout", category: "iot", subType: "SOS [App]" },
  { id: "c35", lat: 25.05, lng: 55.62, count: 9, region: "Al Lisaili", category: "iot", subType: "Speeding" },
  { id: "c36", lat: 25.29, lng: 56.24, count: 9, region: "Khor Fakkan", category: "iot", subType: "Speeding" },
  { id: "c37", lat: 25.25, lng: 55.85, count: 7, region: "Shawka", category: "iot", subType: "PIR 1" },
  { id: "c38", lat: 25.67, lng: 55.79, count: 6, region: "Al Jazirah Al Hamra", category: "iot", subType: "Speeding" },
  { id: "c39", lat: 25.55, lng: 56.11, count: 6, region: "Dibba Al Fujairah", category: "iot", subType: "Speeding" },
  { id: "c40", lat: 25.62, lng: 56.22, count: 6, region: "Dibba Al Hisn", category: "iot", subType: "Speeding" },
  { id: "c41", lat: 25.14, lng: 55.61, count: 5, region: "Al Awir", category: "iot", subType: "Speeding" },
  { id: "c42", lat: 25.43, lng: 56.07, count: 5, region: "Al Bithnah", category: "iot", subType: "Speeding" },
  { id: "c43", lat: 25.33, lng: 56.07, count: 5, region: "Fujairah City", category: "iot", subType: "Speeding" },
  { id: "c44", lat: 25.01, lng: 55.12, count: 4, region: "Jebel Ali", category: "iot", subType: "Speeding" },
  { id: "c45", lat: 25.01, lng: 55.36, count: 4, region: "Academic City", category: "iot", subType: "Speeding" },
  { id: "c46", lat: 25.25, lng: 55.41, count: 4, region: "Al Muhaisnah", category: "iot", subType: "Speeding" },
  { id: "c47", lat: 25.12, lng: 55.90, count: 4, region: "Al Madam South", category: "iot", subType: "Speeding" },
  { id: "c48", lat: 25.28, lng: 55.28, count: 3, region: "Bur Dubai", category: "iot", subType: "SOS [App]" },
  { id: "c49", lat: 25.63, lng: 55.82, count: 3, region: "Al Hamra South", category: "iot", subType: "Speeding" },
  { id: "c50", lat: 25.55, lng: 56.24, count: 3, region: "Al Aqah", category: "iot", subType: "Speeding" },
  { id: "c51", lat: 25.91, lng: 56.00, count: 2, region: "Al Rams RAK", category: "accident", subType: "Accident with Injury" },
  { id: "c52", lat: 25.62, lng: 55.65, count: 2, region: "UAQ Coast", category: "iot", subType: "SOS" },
  { id: "c53", lat: 25.12, lng: 55.85, count: 2, region: "Sharjah South", category: "safety", subType: "Student Behaviour" },
];

export interface ReportedEventGroup {
  id: "iot" | "safety" | "accident";
  title: string;
  total: number;
  badgeCount: number;
  accentColor: string;
  items: Array<{ label: string; count: number }>;
}

export const REPORTED_EVENT_GROUPS: ReportedEventGroup[] = [
  {
    id: "iot",
    title: "IoT Incidents",
    total: 9040,
    badgeCount: 6,
    accentColor: "#3b82f6",
    items: [
      { label: "Speeding", count: 7259 },
      { label: "PIR 1", count: 245 },
      { label: "Video Loss", count: 1249 },
      { label: "DMS Camera Cover", count: 276 },
      { label: "SOS [App]", count: 10 },
      { label: "SOS", count: 1 },
    ],
  },
  {
    id: "safety",
    title: "Safety Incidents",
    total: 1,
    badgeCount: 1,
    accentColor: "#f59e0b",
    items: [{ label: "Student Behaviour", count: 1 }],
  },
  {
    id: "accident",
    title: "Accidents",
    total: 2,
    badgeCount: 1,
    accentColor: "#ec4899",
    items: [{ label: "Accident with Injury", count: 2 }],
  },
];

export interface IotIncidentRow {
  id: string;
  school: string;
  vehicle: string;
  plateNumber: string;
  driver: string;
  driverId: string;
  attendant: string;
  attendantId: string;
  alertType: "Over Speed" | "Motion" | "Panic" | "Tamper";
  reportingType: string;
  status: "Pending" | "Acknowledged";
  timestamp: string;
  speed?: string;
}

export const INITIAL_IOT_INCIDENTS: IotIncidentRow[] = [
  { id: "iot-1", school: "Al Shahama(206)", vehicle: "B0079489", plateNumber: "AUH-1-9-26582", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:42 AM", speed: "94 km/h" },
  { id: "iot-2", school: "Al Quoz(401)", vehicle: "B0071087", plateNumber: "DXB-BB-39695", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:38 AM", speed: "91 km/h" },
  { id: "iot-3", school: "Bin Yass(202)", vehicle: "B0049454", plateNumber: "AUH-13-85532", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:35 AM", speed: "89 km/h" },
  { id: "iot-4", school: "Al Qusais(402)", vehicle: "B0041435", plateNumber: "DXB-V-94802", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:31 AM", speed: "96 km/h" },
  { id: "iot-5", school: "Al Fouh(501)", vehicle: "B0079444", plateNumber: "AUH-19-75925", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:29 AM", speed: "88 km/h" },
  { id: "iot-6", school: "Umm Al Quwain (M)(808) PVT", vehicle: "B0048829", plateNumber: "UAQ-A-36051", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:26 AM", speed: "92 km/h" },
  { id: "iot-7", school: "Umm Al Quwain (M)(808) PVT", vehicle: "B0048829", plateNumber: "UAQ-A-36051", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:22 AM", speed: "90 km/h" },
  { id: "iot-8", school: "Al Shahama(206)", vehicle: "B0079495", plateNumber: "AUH-18-98281", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:18 AM", speed: "87 km/h" },
  { id: "iot-9", school: "Al Shahama(206)", vehicle: "B0079523", plateNumber: "AUH-18-97095", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:15 AM", speed: "95 km/h" },
  { id: "iot-10", school: "Al Qusais(402)", vehicle: "B0077051", plateNumber: "DXB-M-54720", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:11 AM", speed: "93 km/h" },
  { id: "iot-11", school: "Al Quoz(401)", vehicle: "B0072751", plateNumber: "DXB-BB-25285", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:08 AM", speed: "88 km/h" },
  { id: "iot-12", school: "Al Shahama(206)", vehicle: "B0086220", plateNumber: "AUH-15-82216", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 07:04 AM", speed: "91 km/h" },
  { id: "iot-13", school: "Industrial Area AJ(601)", vehicle: "B0045886", plateNumber: "AJM-A-60415", driver: "--", driverId: "--", attendant: "--", attendantId: "--", alertType: "Over Speed", reportingType: "--", status: "Pending", timestamp: "Today 06:58 AM", speed: "86 km/h" },
];

export interface SafetyIncidentRow {
  id: string;
  school: string;
  vehicle: string;
  plateNumber: string;
  driver: string;
  driverId: string;
  attendant: string;
  attendantId: string;
  category: string;
  accidentOrIncident: "Accident" | "Incident";
  severity: "High" | "Medium" | "Low";
  tripNameType: string;
  student: number;
  reportingType: string;
  status: "Acknowledged" | "Pending";
}

export const INITIAL_SAFETY_INCIDENTS: SafetyIncidentRow[] = [
  {
    id: "saf-1",
    school: "Emirates Transport",
    vehicle: "SHARJAH 2 30517",
    plateNumber: "30517",
    driver: "--",
    driverId: "--",
    attendant: "Neha Verma",
    attendantId: "NNY2017",
    category: "Accident with Injury",
    accidentOrIncident: "Accident",
    severity: "High",
    tripNameType: "SH-02-AMISD1 / Drop",
    student: 2,
    reportingType: "--",
    status: "Acknowledged",
  },
  {
    id: "saf-2",
    school: "Emirates Transport",
    vehicle: "SHARJAH 2 30517",
    plateNumber: "30517",
    driver: "--",
    driverId: "--",
    attendant: "Neha Verma",
    attendantId: "NNY2017",
    category: "Accident with Injury",
    accidentOrIncident: "Accident",
    severity: "High",
    tripNameType: "SH-02-AMISD1 / Drop",
    student: 2,
    reportingType: "--",
    status: "Acknowledged",
  },
  {
    id: "saf-3",
    school: "Emirates Transport",
    vehicle: "SHARJAH 2 30517",
    plateNumber: "30517",
    driver: "--",
    driverId: "--",
    attendant: "Neha Verma",
    attendantId: "NNY2017",
    category: "Student Behaviour",
    accidentOrIncident: "Incident",
    severity: "High",
    tripNameType: "SH-02-AMISD1 / Drop",
    student: 2,
    reportingType: "--",
    status: "Pending",
  },
];
