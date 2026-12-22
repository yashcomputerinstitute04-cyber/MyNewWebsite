import { useState, useEffect, useCallback } from 'react';
import {
  InstituteData,
  AuthSession,
  Course,
  Student,
  Inquiry,
  InquiryStatus,
  AttendanceStatus,
  FeePayment,
  ExamResult,
  Notice,
  InstituteSettings,
  PaymentMode,
} from '../types';
import {
  IMG_ACCOUNTING,
  IMG_DESIGN,
  IMG_PROGRAMMING,
  INITIAL_SEED_DATA,
} from '../data/seedData';

const DATA_STORAGE_KEY = 'yash_computers_ims_data_v4';
const SESSION_STORAGE_KEY = 'yash_computers_session_v1';

const LEGACY_COURSE_IMAGE_BY_ID: Record<string, string> = {
  'c-mscit': IMG_ACCOUNTING,
  'c-tally': IMG_ACCOUNTING,
  'c-da': IMG_PROGRAMMING,
  'c-hw': IMG_PROGRAMMING,
  'c-autocad': IMG_DESIGN,
  'c-dm': IMG_DESIGN,
  'c-typing': IMG_ACCOUNTING,
};

function loadInitialData(): InstituteData {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as InstituteData;
      if (parsed && Array.isArray(parsed.courses) && Array.isArray(parsed.students) && parsed.settings) {
        const seedImageById = new Map(INITIAL_SEED_DATA.courses.map((c) => [c.id, c.imageUrl]));
        const migratedCourses = parsed.courses.map((course) => {
          const legacyUrl = LEGACY_COURSE_IMAGE_BY_ID[course.id];
          const updatedUrl = seedImageById.get(course.id);
          if (legacyUrl && updatedUrl && course.imageUrl === legacyUrl) {
            return { ...course, imageUrl: updatedUrl };
          }
          return course;
        });
        return {
          ...parsed,
          courses: migratedCourses,
          settings: {
            ...INITIAL_SEED_DATA.settings,
            ...parsed.settings,
          },
        };
      }
    }
  } catch {
    // Fallback to initial seed data if localStorage is corrupted
  }
  return INITIAL_SEED_DATA;
}

function loadInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as AuthSession;
    }
  } catch {
    // Ignore parse error
  }
  return null;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function useInstituteStore() {
  const [data, setData] = useState<InstituteData>(loadInitialData);
  const [session, setSession] = useState<AuthSession | null>(loadInitialSession);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  const loginStudent = useCallback(
    (identifier: string, password: string): { ok: boolean; error?: string } => {
      const normalized = identifier.trim().toLowerCase();
      const match = data.students.find(
        (s) =>
          s.rollNo.toLowerCase() === normalized ||
          s.email.toLowerCase() === normalized
      );
      if (!match) {
        return { ok: false, error: 'No student account found with that Roll Number or Email.' };
      }
      if (match.password !== password) {
        return { ok: false, error: 'Incorrect password. Please check and try again.' };
      }
      setSession({
        role: 'student',
        studentId: match.id,
        email: match.email,
        name: match.name,
      });
      return { ok: true };
    },
    [data.students]
  );

  const loginAdmin = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      if (
        email.trim().toLowerCase() !== data.settings.adminEmail.toLowerCase() ||
        password !== data.settings.adminPassword
      ) {
        return { ok: false, error: 'Invalid administrator credentials.' };
      }
      setSession({
        role: 'admin',
        email: data.settings.adminEmail,
        name: 'Institute Administrator',
      });
      return { ok: true };
    },
    [data.settings.adminEmail, data.settings.adminPassword]
  );

  const logout = useCallback(() => {
    setSession(null);
  }, []);

  // Inquiries
  const submitInquiry = useCallback(
    (payload: Omit<Inquiry, 'id' | 'refCode' | 'status' | 'counselorNote' | 'submittedAt'>): Inquiry => {
      const refNum = 4013 + data.inquiries.length + Math.floor(Math.random() * 90);
      const inquiry: Inquiry = {
        ...payload,
        id: makeId('inq'),
        refCode: `YC-INQ-${refNum}`,
        status: 'New',
        counselorNote: '',
        submittedAt: new Date().toISOString().slice(0, 10),
      };
      setData((prev) => ({
        ...prev,
        inquiries: [inquiry, ...prev.inquiries],
      }));
      return inquiry;
    },
    [data.inquiries.length]
  );

  const updateInquiry = useCallback((id: string, patch: { status?: InquiryStatus; counselorNote?: string }) => {
    setData((prev) => ({
      ...prev,
      inquiries: prev.inquiries.map((inq) => (inq.id === id ? { ...inq, ...patch } : inq)),
    }));
  }, []);

  const deleteInquiry = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      inquiries: prev.inquiries.filter((inq) => inq.id !== id),
    }));
  }, []);

  // Courses
  const addCourse = useCallback((course: Omit<Course, 'id'>) => {
    const newCourse: Course = { ...course, id: makeId('c') };
    setData((prev) => ({
      ...prev,
      courses: [...prev.courses, newCourse],
    }));
    return newCourse;
  }, []);

  const updateCourse = useCallback((id: string, patch: Partial<Course>) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCourse = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  }, []);

  // Students
  const generateRollNo = useCallback(
    (existing: Student[]) => {
      const nums = existing
        .map((s) => parseInt(s.rollNo.split('-').pop() || '100', 10))
        .filter((n) => !Number.isNaN(n));
      const maxNum = nums.length ? Math.max(...nums) : 100;
      return `YC-2026-${maxNum + 1}`;
    },
    []
  );

  const addStudent = useCallback(
    (payload: Omit<Student, 'id' | 'rollNo'> & { rollNo?: string }, convertInquiryId?: string): Student => {
      let created!: Student;
      setData((prev) => {
        const rollNo = payload.rollNo?.trim() || generateRollNo(prev.students);
        created = {
          ...payload,
          id: makeId('s'),
          rollNo,
          completedModules: payload.completedModules || [],
        };
        return {
          ...prev,
          students: [created, ...prev.students],
          inquiries: convertInquiryId
            ? prev.inquiries.map((inq) =>
                inq.id === convertInquiryId
                  ? {
                      ...inq,
                      status: 'Converted',
                      counselorNote: inq.counselorNote
                        ? `${inq.counselorNote} · Enrolled as ${rollNo}.`
                        : `Enrolled as ${rollNo}.`,
                    }
                  : inq
              )
            : prev.inquiries,
        };
      });
      return created;
    },
    [generateRollNo]
  );

  const updateStudent = useCallback((id: string, patch: Partial<Student>) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const toggleStudentModule = useCallback((studentId: string, moduleName: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.map((s) => {
        if (s.id !== studentId) return s;
        const current = s.completedModules || [];
        const next = current.includes(moduleName)
          ? current.filter((m) => m !== moduleName)
          : [...current, moduleName];
        return { ...s, completedModules: next };
      }),
    }));
  }, []);

  const deleteStudent = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      attendance: prev.attendance.filter((a) => a.studentId !== id),
      payments: prev.payments.filter((p) => p.studentId !== id),
      exams: prev.exams.filter((e) => e.studentId !== id),
    }));
  }, []);

  // Attendance
  const saveAttendanceBatch = useCallback(
    (date: string, courseId: string, entries: { studentId: string; status: AttendanceStatus }[]) => {
      setData((prev) => {
        const filtered = prev.attendance.filter(
          (a) => !(a.date === date && a.courseId === courseId && entries.some((e) => e.studentId === a.studentId))
        );
        const created = entries.map((e) => ({
          id: makeId('att'),
          studentId: e.studentId,
          courseId,
          date,
          status: e.status,
        }));
        return {
          ...prev,
          attendance: [...created, ...filtered],
        };
      });
    },
    []
  );

  // Fees
  const addPayment = useCallback(
    (payload: { studentId: string; amount: number; date: string; mode: PaymentMode; remarks: string }): FeePayment => {
      let receipt!: FeePayment;
      setData((prev) => {
        const nextNo = 2623 + prev.payments.length;
        receipt = {
          id: makeId('pay'),
          receiptNo: `YC-REC-${nextNo}`,
          ...payload,
        };
        return {
          ...prev,
          payments: [receipt, ...prev.payments],
        };
      });
      return receipt;
    },
    []
  );

  const deletePayment = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      payments: prev.payments.filter((p) => p.id !== id),
    }));
  }, []);

  // Exams
  const addExamResult = useCallback((payload: Omit<ExamResult, 'id'>) => {
    const newExam: ExamResult = { id: makeId('ex'), ...payload };
    setData((prev) => ({
      ...prev,
      exams: [newExam, ...prev.exams],
    }));
    return newExam;
  }, []);

  const deleteExamResult = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      exams: prev.exams.filter((e) => e.id !== id),
    }));
  }, []);

  // Notices
  const addNotice = useCallback((payload: Omit<Notice, 'id'>) => {
    const newNotice: Notice = { id: makeId('not'), ...payload };
    setData((prev) => ({
      ...prev,
      notices: [newNotice, ...prev.notices],
    }));
    return newNotice;
  }, []);

  const deleteNotice = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notices: prev.notices.filter((n) => n.id !== id),
    }));
  }, []);

  // Settings
  const updateSettings = useCallback((patch: Partial<InstituteSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setData(INITIAL_SEED_DATA);
    setSession(null);
    localStorage.removeItem(DATA_STORAGE_KEY);
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }, []);

  return {
    data,
    session,
    loginStudent,
    loginAdmin,
    logout,
    submitInquiry,
    updateInquiry,
    deleteInquiry,
    addCourse,
    updateCourse,
    deleteCourse,
    addStudent,
    updateStudent,
    toggleStudentModule,
    deleteStudent,
    saveAttendanceBatch,
    addPayment,
    deletePayment,
    addExamResult,
    deleteExamResult,
    addNotice,
    deleteNotice,
    updateSettings,
    resetDemoData,
  };
}
