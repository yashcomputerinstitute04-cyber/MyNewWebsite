export type CourseCategory =
  | 'Office & Accounting'
  | 'Programming & Data'
  | 'Design & CAD'
  | 'Skills & Career';

export interface Course {
  id: string;
  code: string;
  title: string;
  category: CourseCategory;
  duration: string;
  fee: number;
  feeLabel?: string;
  batchTimings: string;
  seatsTotal: number;
  nextStartDate: string;
  description: string;
  syllabus: string[];
  imageUrl: string;
  pdfUrl?: string;
  eligibility?: string;
  certification?: string;
  documentsRequired?: string;
  status: 'Running' | 'Paused';
}

export type StudentStatus = 'Active' | 'Completed' | 'On Hold';

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  courseId: string;
  batch: string;
  admissionDate: string;
  totalFee: number;
  status: StudentStatus;
  address: string;
  completedModules?: string[];
}

export type InquiryStatus = 'New' | 'Contacted' | 'Converted' | 'Closed';

export interface Inquiry {
  id: string;
  refCode: string;
  name: string;
  phone: string;
  email: string;
  courseId: string;
  preferredBatch: string;
  message: string;
  status: InquiryStatus;
  counselorNote: string;
  submittedAt: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Leave';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export type PaymentMode = 'Cash' | 'UPI' | 'Bank Transfer' | 'Card';

export interface FeePayment {
  id: string;
  receiptNo: string;
  studentId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  mode: PaymentMode;
  remarks: string;
}

export interface ExamResult {
  id: string;
  studentId: string;
  courseId: string;
  subject: string;
  maxMarks: number;
  obtainedMarks: number;
  examDate: string; // YYYY-MM-DD
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  date: string; // YYYY-MM-DD
  audience: string; // 'All Students' or courseId
  priority: 'Normal' | 'Important';
}

export interface InstituteSettings {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  adminEmail: string;
  adminPassword: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  whatsappNumber?: string;
  facebookUrl?: string;
  googleBusinessUrl?: string;
  googleReviewUrl?: string;
}

export interface AuthSession {
  role: 'student' | 'admin';
  studentId?: string;
  email: string;
  name: string;
}

export interface InstituteData {
  courses: Course[];
  students: Student[];
  inquiries: Inquiry[];
  attendance: AttendanceRecord[];
  payments: FeePayment[];
  exams: ExamResult[];
  notices: Notice[];
  settings: InstituteSettings;
}

export type AppView = 'public' | 'login' | 'student' | 'admin';
