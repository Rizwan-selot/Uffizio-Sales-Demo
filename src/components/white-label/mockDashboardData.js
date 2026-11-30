// Copied from smartbus/admin-web/src/components/dashboard/mock-dashboard-data.ts

export const DASHBOARD_DATASETS = {
  all: {
    label: 'All Schools (ET Network)',
    date: '25 Nov 2026',
    pickupTrips: {
      totalPlanned: 148,
      completed: 112,
      active: 18,
      delayed: 9,
      notStarted: 11,
      incomplete: 7,
    },
    dropTrips: {
      totalPlanned: 144,
      completed: 54,
      active: 26,
      delayed: 6,
      notStarted: 58,
      incomplete: 6,
    },
    studentEvents: {
      male: 2140,
      female: 1985,
      onBoard: 1284,
      offBoard: 2496,
      absent: 345,
      attendanceReset: 19,
    },
    objectAlertsToday: 64,
    alertBreakdown: { overspeed: 38, routeDeviation: 14, geofence: 10, sos: 2 },
    tabletMessages: {
      nannyToday: 142,
      allNanniesDay: 218,
    },
    fleet: {
      assignedVehicles: 132,
      completedOrPartialVehicles: 114,
      totalBuses: 150,
      activeBuses: 44,
      operatedBuses: 126,
      unexecutedBuses: 9,
    },
    seats: {
      studentsOnboard: 3780,
      assignedCapacity: 4620,
    },
    performance: {
      totalKm: 4862.4,
      averageSpeedKmh: 38.6,
    },
    transportedByCycle: [
      { cycle: 'KG', male: 340, female: 325 },
      { cycle: 'Cycle 1', male: 685, female: 640 },
      { cycle: 'Cycle 2', male: 615, female: 560 },
      { cycle: 'Cycle 3', male: 500, female: 460 },
    ],
    schools: {
      total: 42,
      live: 34,
      notLive: 5,
      noTransport: 3,
    },
    students: {
      totalDistinctAssigned: 4125,
      morningPickup: 3980,
      afternoonDrop: 3895,
    },
    attendance: {
      present: 3780,
      absent: 345,
    },
    cancelledTrips: 4,
  },
  stxaviers: {
    label: "St. Xavier's High School",
    date: '25 Nov 2026',
    pickupTrips: {
      totalPlanned: 12,
      completed: 8,
      active: 2,
      delayed: 1,
      notStarted: 1,
      incomplete: 1,
    },
    dropTrips: {
      totalPlanned: 10,
      completed: 3,
      active: 2,
      delayed: 0,
      notStarted: 4,
      incomplete: 1,
    },
    studentEvents: {
      male: 184,
      female: 162,
      onBoard: 94,
      offBoard: 224,
      absent: 28,
      attendanceReset: 2,
    },
    objectAlertsToday: 38,
    alertBreakdown: { overspeed: 26, routeDeviation: 8, geofence: 4, sos: 0 },
    tabletMessages: {
      nannyToday: 16,
      allNanniesDay: 24,
    },
    fleet: {
      assignedVehicles: 10,
      completedOrPartialVehicles: 8,
      totalBuses: 12,
      activeBuses: 4,
      operatedBuses: 9,
      unexecutedBuses: 1,
    },
    seats: {
      studentsOnboard: 318,
      assignedCapacity: 400,
    },
    performance: {
      totalKm: 313.0,
      averageSpeedKmh: 27.0,
    },
    transportedByCycle: [
      { cycle: 'KG', male: 32, female: 28 },
      { cycle: 'Cycle 1', male: 58, female: 52 },
      { cycle: 'Cycle 2', male: 51, female: 46 },
      { cycle: 'Cycle 3', male: 43, female: 36 },
    ],
    schools: {
      total: 1,
      live: 1,
      notLive: 0,
      noTransport: 0,
    },
    students: {
      totalDistinctAssigned: 346,
      morningPickup: 340,
      afternoonDrop: 332,
    },
    attendance: {
      present: 318,
      absent: 28,
    },
    cancelledTrips: 1,
  },
  empty: {
    label: 'Holiday / No Scheduled Trips',
    date: '25 Nov 2026',
    pickupTrips: { totalPlanned: 0, completed: 0, active: 0, delayed: 0, notStarted: 0, incomplete: 0 },
    dropTrips: { totalPlanned: 0, completed: 0, active: 0, delayed: 0, notStarted: 0, incomplete: 0 },
    studentEvents: { male: 0, female: 0, onBoard: 0, offBoard: 0, absent: 0, attendanceReset: 0 },
    objectAlertsToday: 0,
    alertBreakdown: { overspeed: 0, routeDeviation: 0, geofence: 0, sos: 0 },
    tabletMessages: { nannyToday: 0, allNanniesDay: 0 },
    fleet: { assignedVehicles: 0, completedOrPartialVehicles: 0, totalBuses: 0, activeBuses: 0, operatedBuses: 0, unexecutedBuses: 0 },
    seats: { studentsOnboard: 0, assignedCapacity: 0 },
    performance: { totalKm: 0, averageSpeedKmh: 0 },
    transportedByCycle: [
      { cycle: 'KG', male: 0, female: 0 },
      { cycle: 'Cycle 1', male: 0, female: 0 },
      { cycle: 'Cycle 2', male: 0, female: 0 },
      { cycle: 'Cycle 3', male: 0, female: 0 },
    ],
    schools: { total: 0, live: 0, notLive: 0, noTransport: 0 },
    students: { totalDistinctAssigned: 0, morningPickup: 0, afternoonDrop: 0 },
    attendance: { present: 0, absent: 0 },
    cancelledTrips: 0,
  },
};

export function safePercent(numerator, denominator) {
  if (!denominator || denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}
