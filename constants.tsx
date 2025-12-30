
import React from 'react';
import { 
  Student, Teacher, Subject, Stream, Exam, Transaction, 
  GradeScale, FeeCategory, Book, InventoryItem, Dormitory, SickBayVisit,
  Vehicle, Route, Ticket
} from './types';

export const DEFAULT_GRADE_SCALES: GradeScale[] = [
  { grade: 'A', minMark: 80, points: 4.0, comment: 'Excellent' },
  { grade: 'B', minMark: 70, points: 3.0, comment: 'Very Good' },
  { grade: 'C', minMark: 60, points: 2.0, comment: 'Good' },
  { grade: 'D', minMark: 50, points: 1.0, comment: 'Fair' },
  { grade: 'F', minMark: 0, points: 0.0, comment: 'Fail' },
];

export const MOCK_VEHICLES: Vehicle[] = [
  { id: 'VH01', registrationNumber: 'KCB 442X', type: 'Bus', capacity: 62, fuelType: 'Diesel', insuranceExpiry: '2025-10-12', roadLicenseExpiry: '2025-06-01', status: 'Active' },
  { id: 'VH02', registrationNumber: 'KDA 112L', type: 'Van', capacity: 14, fuelType: 'Petrol', insuranceExpiry: '2024-12-30', roadLicenseExpiry: '2025-01-15', status: 'Maintenance' },
];

export const MOCK_ROUTES: Route[] = [
  { id: 'RT01', name: 'Westlands - Lavington', code: 'RT-WL', distance: 12, baseFee: 450, stops: [
    { id: 'S1', name: 'Sarit Center', time: '06:30 AM' },
    { id: 'S2', name: 'ABC Place', time: '06:45 AM' },
    { id: 'S3', name: 'Valley Arcade', time: '07:05 AM' }
  ]},
  { id: 'RT02', name: 'Kilimani - Kileleshwa', code: 'RT-KK', distance: 8, baseFee: 380, stops: [
    { id: 'S4', name: 'Yaya Center', time: '06:40 AM' },
    { id: 'S5', name: 'Kasarani Mall', time: '07:10 AM' }
  ]}
];

export const MOCK_TICKETS: Ticket[] = [
  { 
    id: 'TICK-102', creatorId: 'ADM-2023-001', creatorName: 'Alice Johnson', category: 'IT Support', 
    subject: 'Cannot login to Portal', description: 'The password reset link is expiring instantly after being sent.',
    status: 'In Progress', priority: 'High', assignedToName: 'IT Dept (Kevin)', createdAt: '2024-10-25 09:00',
    updatedAt: '2024-10-25 10:30', comments: [], attachments: []
  },
  { 
    id: 'TICK-105', creatorId: 'T001', creatorName: 'John Doe', category: 'Maintenance', 
    subject: 'Broken Projector in Lab 2', description: 'The HDMI port seems loose and is not outputting signal.',
    status: 'Open', priority: 'Medium', createdAt: '2024-10-26 11:20',
    updatedAt: '2024-10-26 11:20', comments: [], attachments: []
  }
];

export const MOCK_BOOKS: Book[] = [
  { id: 'BK001', title: 'Advanced Physics', author: 'Stephen Hawking', isbn: '978-0123456', publisher: 'Bantam', edition: '1st', category: 'Science', language: 'English', status: 'Available', location: 'Shelf A1', totalCopies: 5, availableCopies: 5, addedDate: '2024-01-01' },
  { id: 'BK002', title: 'Macbeth', author: 'William Shakespeare', isbn: '978-0987654', publisher: 'Penguin', edition: 'Classic', category: 'Literature', language: 'English', status: 'Borrowed', location: 'Shelf B4', totalCopies: 2, availableCopies: 0, addedDate: '2024-01-01' },
  { id: 'BK003', title: 'World History', author: 'H.G. Wells', isbn: '978-1122334', publisher: 'Harper', edition: '1st', category: 'Humanities', language: 'English', status: 'Available', location: 'Shelf C2', totalCopies: 3, availableCopies: 3, addedDate: '2024-01-01' },
];

export const MOCK_INVENTORY: InventoryItem[] = [
  { id: 'INV001', name: 'A4 Printing Paper', category: 'Stationery', stock: 15, unit: 'Reams', reorderLevel: 10, location: 'Store A' },
  { id: 'INV002', name: 'Paracetamol 500mg', category: 'Medical', stock: 500, unit: 'Tablets', reorderLevel: 100, location: 'Sick Bay' },
  { id: 'INV003', name: 'Latex Gloves', category: 'Medical', stock: 5, unit: 'Boxes', reorderLevel: 10, location: 'Sick Bay' },
];

export const MOCK_DORMS: Dormitory[] = [
  { id: 'DRM01', name: 'Mount Everest Block', gender: 'Boys', capacity: 120, occupied: 112, warden: 'Mr. Nelson' },
  { id: 'DRM02', name: 'Victoria Falls Wing', gender: 'Girls', capacity: 100, occupied: 98, warden: 'Ms. Janet' },
];

export const MOCK_VISITS: SickBayVisit[] = [
  { id: 'V001', studentId: 'ADM-2023-001', checkIn: '2024-10-20 09:15', status: 'Discharged', symptoms: 'Fever', diagnosis: 'Mild Flu', treatment: 'Rest + Paracetamol', officer: 'Nurse Joy' },
];

export const MOCK_STUDENTS: Student[] = [
  { 
    id: 'ADM-2023-001', firstName: 'Alice', lastName: 'Johnson', grade: 10, stream: 'Science A', 
    email: 'alice.j@school.com', avatar: 'https://picsum.photos/seed/alice/100', status: 'Active', 
    gpa: 3.8, attendance: 95, enrollmentDate: '2023-09-01', feeBalance: 2500,
    parentName: 'Robert Johnson', phoneNumber: '+1 555-0101', address: '123 Maple Ave',
    medical: { bloodGroup: 'O+', allergies: ['Nuts'], chronicConditions: [], emergencyContact: 'Robert (Father)', lastCheckup: '2024-01-10' },
    boardingStatus: 'Boarder',
    enrollmentHistory: [], documents: []
  },
  { 
    id: 'ADM-2022-042', firstName: 'Bob', lastName: 'Smith', grade: 11, stream: 'Arts B', 
    email: 'bob.s@school.com', avatar: 'https://picsum.photos/seed/bob/100', status: 'Active', 
    gpa: 3.2, attendance: 88, enrollmentDate: '2022-09-01', feeBalance: 450,
    boardingStatus: 'Day',
    enrollmentHistory: [], documents: []
  },
];

export const MOCK_TEACHERS: Teacher[] = [
  { id: 'T001', firstName: 'John', lastName: 'Doe', subject: 'Mathematics', email: 'j.doe@school.com', avatar: 'https://picsum.photos/seed/john/100', classes: ['10A', '12C'], employmentStatus: 'Full-time', joinedDate: '2020-01-15' },
];

export const MOCK_SUBJECTS: Subject[] = [
  { id: 'SUB01', name: 'Mathematics', code: 'MATH101', category: 'Core', isCompulsory: true },
];

export const MOCK_STREAMS: Stream[] = [
  { id: 'STR01', name: 'Science A', grade: 10, capacity: 40, classTeacherId: 'T001' },
];

export const MOCK_EXAMS: Exam[] = [
  { id: 'EX01', title: 'Mid-Term Assessment', term: 'Fall', date: '2024-11-15', status: 'Completed' },
];

export const MOCK_FEES: FeeCategory[] = [
  { id: 'CAT01', name: 'Tuition Fee', amount: 2500, isRequired: true, grade: '10-12', term: 'Fall' },
  { id: 'CAT02', name: 'Library Fee', amount: 200, isRequired: true, term: 'Fall' },
  { id: 'CAT03', name: 'Transport Fee', amount: 500, isRequired: false, term: 'Fall' },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'TX-1001', studentId: 'ADM-2023-001', amount: 1500, date: '2024-09-05', method: 'Online', status: 'Completed', category: 'Tuition Fee' },
];

export const MOCK_CLASSES = [
  { id: 'C01', day: 'Monday', startTime: '08:00 AM', subject: 'Advanced Physics', teacher: 'Mr. Hawking', room: 'Lab 101' },
  { id: 'C02', day: 'Tuesday', startTime: '10:00 AM', subject: 'Mathematics', teacher: 'Mr. Doe', room: '202' },
  { id: 'C03', day: 'Wednesday', startTime: '09:00 AM', subject: 'World History', teacher: 'Ms. Janet', room: 'History Wing' },
];

type IconProps = React.SVGProps<SVGSVGElement>;

export const Icons = {
  Dashboard: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>,
  Students: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>,
  Teachers: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>,
  Health: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg>,
  Library: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>,
  Inventory: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path></svg>,
  Transport: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-1"></path><path d="M6 10H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"></path><path d="M6 18H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h3"></path><path d="M10 10h4"></path><path d="M10 14h4"></path></svg>,
  Support: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>,
  Dorm: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"></path><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"></path><path d="M12 4v16"></path></svg>,
  Academics: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>,
  Exams: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path></svg>,
  Fees: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>,
  AI: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>,
  Settings: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1-2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>,
  Search: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>,
  Plus: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>,
  Bell: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>,
  FileText: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>,
  Attendance: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v3"></path><path d="M16 2v3"></path><path d="M3 9h18"></path><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="m9 16 2 2 4-4"></path></svg>,
  History: (props: IconProps) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>,
};
