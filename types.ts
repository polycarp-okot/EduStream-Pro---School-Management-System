
export enum UserRole {
  ADMIN = 'ADMIN',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  NURSE = 'NURSE',
  LIBRARIAN = 'LIBRARIAN',
  PARENT = 'PARENT'
}

export interface TimetableSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  room: string;
  grade: number;
  stream: string;
  color?: string;
}

// --- Library Management System ---
export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  edition: string;
  category: string;
  language: string;
  status: 'Available' | 'Borrowed' | 'Reserved' | 'Lost' | 'Maintenance';
  location: string;
  totalCopies: number;
  availableCopies: number;
  coverImage?: string;
  addedDate: string;
}

export interface BorrowRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'Issued' | 'Returned' | 'Overdue';
  fineAmount: number;
  fineStatus: 'Unpaid' | 'Paid' | 'Waived';
}

export interface DigitalResource {
  id: string;
  title: string;
  author: string;
  type: string;
  description: string;
  category: string;
}

export interface LibrarySettings {
  id: string;
  studentBorrowPeriod: number;
  teacherBorrowPeriod: number;
  maxBooksPerStudent: number;
  maxBooksPerTeacher: number;
  finePerDay: number;
  gracePeriod: number;
}

// --- Leave & Absence Management ---
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
export type LeaveCategory = 'Sick' | 'Casual' | 'Maternity' | 'Sabbatical' | 'Earned' | 'Family' | 'Medical' | 'Other';

export interface LeaveRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterRole: UserRole;
  type: 'Staff' | 'Student';
  category: LeaveCategory;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  attachmentUrl?: string;
  approverComments?: string;
  approvedBy?: string;
}

export interface GatePass {
  id: string;
  studentId: string;
  studentName: string;
  parentName: string;
  pickupTime: string;
  authorizedPerson: string;
  reason: string;
  status: 'Requested' | 'Approved' | 'Used' | 'Expired';
  otp: string;
  approvedBy?: string;
  createdAt: string;
}

export interface StaffLeaveBalance {
  id: string; // teacherId
  casual: number;
  sick: number;
  earned: number;
  totalEntitlement: number;
}

// --- Health / Sick Bay ---
export interface MedicalProfile {
  bloodGroup: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: string;
  lastCheckup: string;
}

export interface SickBayVisit {
  id: string;
  studentId: string;
  checkIn: string;
  checkOut?: string;
  symptoms: string;
  diagnosis: string;
  treatment: string;
  medicationGiven?: string;
  officer: string;
  status: 'Observation' | 'Discharged' | 'Referred';
}

// --- Inventory / Stores ---
export interface InventoryItem {
  id: string;
  name: string;
  category: 'Stationery' | 'Medical' | 'Laboratory' | 'Food' | 'Maintenance';
  stock: number;
  unit: string;
  reorderLevel: number;
  location: string;
}

// --- Transport ---
export interface Vehicle {
  id: string;
  registrationNumber: string;
  type: 'Bus' | 'Van' | 'Pickup';
  capacity: number;
  fuelType: 'Diesel' | 'Petrol' | 'Electric';
  insuranceExpiry: string;
  roadLicenseExpiry: string;
  status: 'Active' | 'Maintenance' | 'Retired';
  driverId?: string;
}

export interface Route {
  id: string;
  name: string;
  code: string;
  distance: number;
  stops: { id: string; name: string; time: string }[];
  baseFee: number;
}

// --- Ticketing ---
export type TicketStatus = 'Open' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketCategory = 'IT Support' | 'Maintenance' | 'Transport' | 'Dormitory' | 'Discipline' | 'Academic';

export interface TicketComment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  date: string;
  isInternal: boolean;
}

export interface Ticket {
  id: string;
  creatorId: string;
  creatorName: string;
  category: TicketCategory;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignedToId?: string;
  assignedToName?: string;
  createdAt: string;
  updatedAt: string;
  comments: TicketComment[];
  attachments: string[];
}

// --- Dormitory ---
export interface Dormitory {
  id: string;
  name: string;
  gender: 'Boys' | 'Girls';
  capacity: number;
  occupied: number;
  warden: string;
}

// --- Academics ---
export interface Subject {
  id: string;
  name: string;
  code: string;
  category: string;
  isCompulsory: boolean;
}

export interface Stream {
  id: string;
  name: string;
  grade: number;
  capacity: number;
  classTeacherId: string;
}

export interface Exam {
  id: string;
  title: string;
  term: string;
  date: string;
  status: 'Completed' | 'Upcoming' | 'Cancelled';
}

// --- Finance ---
export interface Transaction {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  method: 'Online' | 'Cash' | 'Bank';
  status: 'Completed' | 'Pending' | 'Failed';
  category: string;
}

export interface FeeCategory {
  id: string;
  name: string;
  amount: number;
  isRequired: boolean;
  grade?: string;
  term?: string;
}

// --- Core ---
export interface GradeScale {
  grade: string;
  minMark: number;
  points: number;
  comment: string;
}

export interface EnrollmentRecord {
  academicYear: string;
  grade: number;
  stream: string;
  status: 'Promoted' | 'Repeating' | 'Ongoing' | 'Completed';
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  grade: number;
  stream: string;
  email: string;
  avatar: string;
  status: 'Active' | 'Alumni' | 'Suspended' | 'Transferred';
  gpa: number;
  attendance: number;
  enrollmentDate: string;
  feeBalance: number;
  phoneNumber?: string;
  address?: string;
  parentName?: string;
  medical?: MedicalProfile;
  boardingStatus?: 'Day' | 'Boarder';
  enrollmentHistory: EnrollmentRecord[];
  documents: any[];
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  subject: string;
  email: string;
  avatar: string;
  classes: string[];
  employmentStatus: 'Full-time' | 'Part-time' | 'On-Leave';
  joinedDate: string;
}

export interface SchoolConfig {
  schoolName: string;
  academicYear: string;
  currentTerm: string;
  gradingSystem: 'Percentage' | 'Letter' | '4.0 Scale';
  primaryColor: string;
  gradeScales: GradeScale[];
}
