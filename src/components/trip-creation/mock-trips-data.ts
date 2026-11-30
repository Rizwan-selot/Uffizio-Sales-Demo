import { RouteItem, INITIAL_ROUTES } from "../routes-master/mock-routes-data";

export interface ShiftMasterItem {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
}

export const SHIFTS: ShiftMasterItem[] = [
  {
    id: "shift-1",
    name: "Morning Shuttle (06:30 - 09:00)",
    startTime: "06:30",
    endTime: "09:00",
    graceMinutes: 40,
  },
  {
    id: "shift-2",
    name: "Mid-day Shuttle (11:30 - 13:30)",
    startTime: "11:30",
    endTime: "13:30",
    graceMinutes: 40,
  },
  {
    id: "shift-3",
    name: "Afternoon Drop (14:00 - 16:30)",
    startTime: "14:00",
    endTime: "16:30",
    graceMinutes: 40,
  },
  {
    id: "shift-4",
    name: "Evening Activity (17:00 - 19:00)",
    startTime: "17:00",
    endTime: "19:00",
    graceMinutes: 40,
  },
];

export const AVAILABLE_BUSES = [
  { id: "bus-1", regNo: "DXB-V-94802", capacity: 45, status: "Active" },
  { id: "bus-2", regNo: "DXB-BB-39695", capacity: 42, status: "Active" },
  { id: "bus-3", regNo: "DXB-M-54720", capacity: 50, status: "Active" },
  { id: "bus-4", regNo: "DXB-BB-25285", capacity: 35, status: "Active" },
  { id: "bus-5", regNo: "DXB-A-61420", capacity: 40, status: "Active" },
  { id: "bus-6", regNo: "DXB-C-88210", capacity: 48, status: "Active" },
];

export interface StudentItem {
  id: string;
  name: string;
  school: string;
  classDivision: string;
  allocatedStopId?: string;
}

export const SAMPLE_STUDENTS: StudentItem[] = [
  { id: "std-1", name: "Prince J.", school: "Sharjah Intl", classDivision: "10th-B", allocatedStopId: "stop-1" },
  { id: "std-2", name: "Deepak T.", school: "Sharjah Intl", classDivision: "10th-B", allocatedStopId: "stop-2" },
  { id: "std-3", name: "Reem A.", school: "Al Ain Academ", classDivision: "9th-A", allocatedStopId: "stop-3" },
  { id: "std-4", name: "Parit K.", school: "Al Ain Academ", classDivision: "9th-A", allocatedStopId: "stop-3" },
  { id: "std-5", name: "Sara M.", school: "Sharjah Intl", classDivision: "8th-C" },
  { id: "std-6", name: "Zaid H.", school: "Al Ain Academ", classDivision: "11th-A", allocatedStopId: "stop-1" },
  { id: "std-7", name: "Ayaan S.", school: "Sharjah Intl", classDivision: "7th-A", allocatedStopId: "stop-2" },
  { id: "std-8", name: "Fatima R.", school: "Sharjah Intl", classDivision: "6th-B" },
  { id: "std-9", name: "Rohan M.", school: "Al Ain Academ", classDivision: "10th-A" },
  { id: "std-10", name: "Zara K.", school: "Sharjah Intl", classDivision: "9th-B" },
];

export interface TripOverviewItem {
  id: string;
  school: string;
  schoolsList?: string[];
  branch: string;
  tripName: string;
  tripCreation: "Manual" | "Playback" | "Copy From Trip" | "Route Master";
  tripType: "Pickup" | "Drop" | "Shuttle";
  routeId?: string;
  routeName?: string;
  routeCode?: string;
  vehiclesCount: number;
  vehiclesList: string[];
  totalStudents: number;
  allocatedStudents: number;
  allocationVia: "Manual" | "Parent App";
  pickupDropPoints: string;
  pointsWithoutStudent: number;
  createdBy: string;
  createdAt: string;
  modifiedBy: string;
  modifiedAt: string;
  validity: string;
  warning?: boolean;
}

export const INITIAL_TRIPS: TripOverviewItem[] = [
  {
    id: "tr-1",
    school: "Sharjah Intl",
    schoolsList: ["Sharjah Intl", "Al Ain Academ"],
    branch: "Multi",
    tripName: "Morning Shuttle 01",
    tripCreation: "Route Master",
    tripType: "Shuttle",
    routeId: "rt-1",
    routeName: "Route 01 – Al Nahda",
    routeCode: "RT-0001",
    vehiclesCount: 2,
    vehiclesList: ["DXB-V-94802", "DXB-BB-39695"],
    totalStudents: 10,
    allocatedStudents: 6,
    allocationVia: "Manual",
    pickupDropPoints: "4 + A/B",
    pointsWithoutStudent: 1,
    createdBy: "Asadmin01",
    createdAt: "24-Nov-2026 09:15 AM",
    modifiedBy: "--",
    modifiedAt: "--",
    validity: "01-30 Nov",
    warning: true,
  },
  {
    id: "tr-2",
    school: "Sharjah Intl",
    schoolsList: ["Sharjah Intl"],
    branch: "SIS",
    tripName: "Route Pickup 02",
    tripCreation: "Route Master",
    tripType: "Pickup",
    routeId: "rt-2",
    routeName: "Route 02 – Muwaileh",
    routeCode: "RT-0002",
    vehiclesCount: 3,
    vehiclesList: ["DXB-M-54720", "DXB-BB-25285", "DXB-A-61420"],
    totalStudents: 24,
    allocatedStudents: 24,
    allocationVia: "Parent App",
    pickupDropPoints: "6",
    pointsWithoutStudent: 0,
    createdBy: "Asadmin01",
    createdAt: "24-Nov-2026 10:30 AM",
    modifiedBy: "--",
    modifiedAt: "--",
    validity: "Permanent",
    warning: false,
  },
  {
    id: "tr-3",
    school: "NEW TEST",
    schoolsList: ["NEW TEST"],
    branch: "AS Co.",
    tripName: "1",
    tripCreation: "Manual",
    tripType: "Pickup",
    vehiclesCount: 0,
    vehiclesList: [],
    totalStudents: 0,
    allocatedStudents: 0,
    allocationVia: "Manual",
    pickupDropPoints: "1",
    pointsWithoutStudent: 0,
    createdBy: "Shreya.patel@uffizio.com",
    createdAt: "12-09-2026 11:36 AM",
    modifiedBy: "Shreya.patel@uffizio.com",
    modifiedAt: "14-09-2026 05:02 PM",
    validity: "--",
    warning: true,
  },
  {
    id: "tr-4",
    school: "NEW TEST",
    schoolsList: ["NEW TEST"],
    branch: "AS Co.",
    tripName: "Pickup",
    tripCreation: "Manual",
    tripType: "Pickup",
    vehiclesCount: 2,
    vehiclesList: ["Test_2", "Test_1"],
    totalStudents: 4,
    allocatedStudents: 4,
    allocationVia: "Manual",
    pickupDropPoints: "2",
    pointsWithoutStudent: 0,
    createdBy: "Shreya.patel@uffizio.com",
    createdAt: "11-08-2026 12:23 PM",
    modifiedBy: "Shreya.patel@uffizio.com",
    modifiedAt: "14-09-2026 05:02 PM",
    validity: "Expired",
    warning: false,
  },
  {
    id: "tr-5",
    school: "NEW TEST",
    schoolsList: ["NEW TEST"],
    branch: "Main Campus",
    tripName: "test trip vehicle next trip",
    tripCreation: "Manual",
    tripType: "Pickup",
    vehiclesCount: 1,
    vehiclesList: ["Test_4"],
    totalStudents: 2,
    allocatedStudents: 0,
    allocationVia: "Manual",
    pickupDropPoints: "2",
    pointsWithoutStudent: 2,
    createdBy: "Shreya.patel@uffizio.com",
    createdAt: "14-09-2026 03:26 PM",
    modifiedBy: "Shreya.patel@uffizio.com",
    modifiedAt: "14-09-2026 05:02 PM",
    validity: "Expired",
    warning: true,
  },
  {
    id: "tr-6",
    school: "NEW TEST",
    schoolsList: ["NEW TEST"],
    branch: "Main Campus",
    tripName: "revoke option test",
    tripCreation: "Manual",
    tripType: "Drop",
    vehiclesCount: 1,
    vehiclesList: ["Test vehicle revoke"],
    totalStudents: 5,
    allocatedStudents: 5,
    allocationVia: "Manual",
    pickupDropPoints: "2",
    pointsWithoutStudent: 0,
    createdBy: "Shreya.patel@uffizio.com",
    createdAt: "17-10-2026 11:44 AM",
    modifiedBy: "--",
    modifiedAt: "--",
    validity: "Expired",
    warning: false,
  },
  {
    id: "tr-7",
    school: "NEW TEST",
    schoolsList: ["NEW TEST"],
    branch: "Campus West",
    tripName: "Test trip",
    tripCreation: "Manual",
    tripType: "Drop",
    vehiclesCount: 1,
    vehiclesList: ["Test_5"],
    totalStudents: 2,
    allocatedStudents: 2,
    allocationVia: "Manual",
    pickupDropPoints: "2",
    pointsWithoutStudent: 1,
    createdBy: "Shreya.patel@uffizio.com",
    createdAt: "18-11-2026 02:06 PM",
    modifiedBy: "--",
    modifiedAt: "--",
    validity: "Valid",
    warning: false,
  },
];
