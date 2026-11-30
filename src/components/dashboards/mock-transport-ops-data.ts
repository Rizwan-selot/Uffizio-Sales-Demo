export type RegionKey =
  | "ALL"
  | "ABU_DHABI"
  | "DUBAI"
  | "SHARJAH"
  | "NORTHERN"
  | "ZERO_TEST";

export interface TripDirectionMetrics {
  planned: number;
  completed: number; // Completed + Partially Completed
  active: number; // Running
  delayed: number; // Actual End > Estimated End
  notStarted: number; // Now >= Est Start & Upcoming
  incomplete: number; // Fail
}

export interface CycleGenderPoint {
  cycle: string;
  male: number;
  female: number;
}

export interface TransportOpsDataset {
  regionLabel: string;
  pickup: TripDirectionMetrics;
  drop: TripDirectionMetrics;
  studentEvents: {
    male: number;
    female: number;
    pickedUp: number; // On Board
    disembarked: number; // Off Board
    absent: number; // Did not appear
    attendanceReset: number; // Marked then revoked
  };
  objectAlerts: {
    total: number;
    overspeed: number;
    videoLoss: number;
    dmsCover: number;
    sos: number;
  };
  tabletMessages: {
    nannyToday: number;
    allNanniesDay: number;
    unread: number;
  };
  fleet: {
    vehiclesCompletedOrPartial: number;
    vehiclesAssignedToTrips: number;
  };
  seats: {
    studentsOnboard: number;
    assignedVehicleCapacity: number;
  };
  distanceKm: number;
  avgSpeedKmh: number;
  schools: {
    total: number;
    live: number;
    notLive: number;
    noTransport: number;
  };
  students: {
    totalAssignedDistinct: number;
    morningDistinct: number;
    afternoonDistinct: number;
  };
  attendance: {
    present: number;
    absent: number;
  };
  buses: {
    total: number;
    active: number;
    operated: number;
    unexecuted: number; // Fail
  };
  cycleGraph: CycleGenderPoint[];
}

export const TRANSPORT_OPS_DATASETS: Record<RegionKey, TransportOpsDataset> = {
  ALL: {
    regionLabel: "All Emirates",
    pickup: {
      planned: 10480,
      completed: 9412,
      active: 148,
      delayed: 404,
      notStarted: 312,
      incomplete: 196,
    },
    drop: {
      planned: 10290,
      completed: 6840,
      active: 412,
      delayed: 285,
      notStarted: 2890,
      incomplete: 148,
    },
    studentEvents: {
      male: 54120,
      female: 49510,
      pickedUp: 91420,
      disembarked: 84610,
      absent: 7240,
      attendanceReset: 318,
    },
    objectAlerts: {
      total: 9040,
      overspeed: 7259,
      videoLoss: 1249,
      dmsCover: 276,
      sos: 11,
    },
    tabletMessages: {
      nannyToday: 1842,
      allNanniesDay: 2195,
      unread: 34,
    },
    fleet: {
      vehiclesCompletedOrPartial: 8740,
      vehiclesAssignedToTrips: 9680,
    },
    seats: {
      studentsOnboard: 91420,
      assignedVehicleCapacity: 112400,
    },
    distanceKm: 418620,
    avgSpeedKmh: 44.6,
    schools: {
      total: 600,
      live: 542,
      notLive: 41,
      noTransport: 17,
    },
    students: {
      totalAssignedDistinct: 103630,
      morningDistinct: 101840,
      afternoonDistinct: 99410,
    },
    attendance: {
      present: 96390,
      absent: 7240,
    },
    buses: {
      total: 10519,
      active: 560,
      operated: 9418,
      unexecuted: 344,
    },
    cycleGraph: [
      { cycle: "KG", male: 8420, female: 7910 },
      { cycle: "Cycle 1", male: 17650, female: 16480 },
      { cycle: "Cycle 2", male: 15240, female: 13890 },
      { cycle: "Cycle 3", male: 12810, female: 11230 },
    ],
  },
  ABU_DHABI: {
    regionLabel: "Abu Dhabi",
    pickup: { planned: 4120, completed: 3780, active: 52, delayed: 142, notStarted: 118, incomplete: 74 },
    drop: { planned: 4050, completed: 2790, active: 168, delayed: 110, notStarted: 1040, incomplete: 52 },
    studentEvents: { male: 21400, female: 19620, pickedUp: 36840, disembarked: 34120, absent: 2760, attendanceReset: 124 },
    objectAlerts: { total: 3420, overspeed: 2790, videoLoss: 460, dmsCover: 112, sos: 4 },
    tabletMessages: { nannyToday: 720, allNanniesDay: 865, unread: 12 },
    fleet: { vehiclesCompletedOrPartial: 3490, vehiclesAssignedToTrips: 3820 },
    seats: { studentsOnboard: 36840, assignedVehicleCapacity: 44600 },
    distanceKm: 172450,
    avgSpeedKmh: 47.2,
    schools: { total: 232, live: 214, notLive: 12, noTransport: 6 },
    students: { totalAssignedDistinct: 41020, morningDistinct: 40310, afternoonDistinct: 39480 },
    attendance: { present: 38260, absent: 2760 },
    buses: { total: 4180, active: 220, operated: 3740, unexecuted: 126 },
    cycleGraph: [
      { cycle: "KG", male: 3320, female: 3110 },
      { cycle: "Cycle 1", male: 6980, female: 6490 },
      { cycle: "Cycle 2", male: 6010, female: 5490 },
      { cycle: "Cycle 3", male: 5090, female: 4530 },
    ],
  },
  DUBAI: {
    regionLabel: "Dubai",
    pickup: { planned: 2890, completed: 2610, active: 44, delayed: 118, notStarted: 92, incomplete: 48 },
    drop: { planned: 2820, completed: 1890, active: 115, delayed: 84, notStarted: 775, incomplete: 40 },
    studentEvents: { male: 15280, female: 14120, pickedUp: 25940, disembarked: 23880, absent: 2140, attendanceReset: 89 },
    objectAlerts: { total: 2680, overspeed: 2150, videoLoss: 380, dmsCover: 88, sos: 3 },
    tabletMessages: { nannyToday: 540, allNanniesDay: 642, unread: 9 },
    fleet: { vehiclesCompletedOrPartial: 2410, vehiclesAssignedToTrips: 2690 },
    seats: { studentsOnboard: 25940, assignedVehicleCapacity: 31800 },
    distanceKm: 114200,
    avgSpeedKmh: 41.8,
    schools: { total: 164, live: 149, notLive: 11, noTransport: 4 },
    students: { totalAssignedDistinct: 29400, morningDistinct: 28920, afternoonDistinct: 28110 },
    attendance: { present: 27260, absent: 2140 },
    buses: { total: 2910, active: 159, operated: 2615, unexecuted: 88 },
    cycleGraph: [
      { cycle: "KG", male: 2410, female: 2290 },
      { cycle: "Cycle 1", male: 4990, female: 4680 },
      { cycle: "Cycle 2", male: 4310, female: 3960 },
      { cycle: "Cycle 3", male: 3570, female: 3190 },
    ],
  },
  SHARJAH: {
    regionLabel: "Sharjah",
    pickup: { planned: 1980, completed: 1742, active: 32, delayed: 86, notStarted: 64, incomplete: 44 },
    drop: { planned: 1950, completed: 1260, active: 78, delayed: 54, notStarted: 580, incomplete: 32 },
    studentEvents: { male: 10240, female: 9410, pickedUp: 16920, disembarked: 15640, absent: 1390, attendanceReset: 63 },
    objectAlerts: { total: 1790, overspeed: 1410, videoLoss: 254, dmsCover: 49, sos: 2 },
    tabletMessages: { nannyToday: 348, allNanniesDay: 412, unread: 8 },
    fleet: { vehiclesCompletedOrPartial: 1640, vehiclesAssignedToTrips: 1830 },
    seats: { studentsOnboard: 16920, assignedVehicleCapacity: 20900 },
    distanceKm: 76890,
    avgSpeedKmh: 42.9,
    schools: { total: 118, live: 105, notLive: 9, noTransport: 4 },
    students: { totalAssignedDistinct: 19650, morningDistinct: 19290, afternoonDistinct: 18820 },
    attendance: { present: 18260, absent: 1390 },
    buses: { total: 1989, active: 110, operated: 1775, unexecuted: 76 },
    cycleGraph: [
      { cycle: "KG", male: 1590, female: 1490 },
      { cycle: "Cycle 1", male: 3340, female: 3120 },
      { cycle: "Cycle 2", male: 2890, female: 2630 },
      { cycle: "Cycle 3", male: 2420, female: 2170 },
    ],
  },
  NORTHERN: {
    regionLabel: "Northern Emirates",
    pickup: { planned: 1490, completed: 1280, active: 20, delayed: 58, notStarted: 38, incomplete: 30 },
    drop: { planned: 1470, completed: 900, active: 51, delayed: 37, notStarted: 495, incomplete: 24 },
    studentEvents: { male: 7200, female: 6360, pickedUp: 11720, disembarked: 10970, absent: 950, attendanceReset: 42 },
    objectAlerts: { total: 1150, overspeed: 909, videoLoss: 155, dmsCover: 27, sos: 2 },
    tabletMessages: { nannyToday: 234, allNanniesDay: 276, unread: 5 },
    fleet: { vehiclesCompletedOrPartial: 1200, vehiclesAssignedToTrips: 1340 },
    seats: { studentsOnboard: 11720, assignedVehicleCapacity: 15100 },
    distanceKm: 55080,
    avgSpeedKmh: 46.1,
    schools: { total: 86, live: 74, notLive: 9, noTransport: 3 },
    students: { totalAssignedDistinct: 13560, morningDistinct: 13320, afternoonDistinct: 13000 },
    attendance: { present: 12610, absent: 950 },
    buses: { total: 1440, active: 71, operated: 1288, unexecuted: 54 },
    cycleGraph: [
      { cycle: "KG", male: 1100, female: 1020 },
      { cycle: "Cycle 1", male: 2340, female: 2190 },
      { cycle: "Cycle 2", male: 2030, female: 1810 },
      { cycle: "Cycle 3", male: 1730, female: 1340 },
    ],
  },
  ZERO_TEST: {
    regionLabel: "Zero-Data QA Verification",
    pickup: { planned: 0, completed: 0, active: 0, delayed: 0, notStarted: 0, incomplete: 0 },
    drop: { planned: 0, completed: 0, active: 0, delayed: 0, notStarted: 0, incomplete: 0 },
    studentEvents: { male: 0, female: 0, pickedUp: 0, disembarked: 0, absent: 0, attendanceReset: 0 },
    objectAlerts: { total: 0, overspeed: 0, videoLoss: 0, dmsCover: 0, sos: 0 },
    tabletMessages: { nannyToday: 0, allNanniesDay: 0, unread: 0 },
    fleet: { vehiclesCompletedOrPartial: 0, vehiclesAssignedToTrips: 0 },
    seats: { studentsOnboard: 0, assignedVehicleCapacity: 0 },
    distanceKm: 0,
    avgSpeedKmh: 0,
    schools: { total: 0, live: 0, notLive: 0, noTransport: 0 },
    students: { totalAssignedDistinct: 0, morningDistinct: 0, afternoonDistinct: 0 },
    attendance: { present: 0, absent: 0 },
    buses: { total: 0, active: 0, operated: 0, unexecuted: 0 },
    cycleGraph: [
      { cycle: "KG", male: 0, female: 0 },
      { cycle: "Cycle 1", male: 0, female: 0 },
      { cycle: "Cycle 2", male: 0, female: 0 },
      { cycle: "Cycle 3", male: 0, female: 0 },
    ],
  },
};

export function safePercent(numerator: number, denominator: number): number {
  if (!denominator || denominator <= 0 || !Number.isFinite(numerator)) {
    return 0;
  }
  return Math.min(100, Math.max(0, Number(((numerator / denominator) * 100).toFixed(1))));
}
