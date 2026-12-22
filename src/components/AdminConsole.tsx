import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  CreditCard,
  Download,
  FileText,
  Globe,
  IdCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  AttendanceStatus,
  Course,
  CourseCategory,
  ExamResult,
  FeePayment,
  Inquiry,
  InquiryStatus,
  InstituteData,
  InstituteSettings,
  PaymentMode,
  Student,
  StudentStatus,
} from '../types';
import {
  BATCH_OPTIONS,
  COURSE_IMAGE_OPTIONS,
  IMG_ACCOUNTING,
  IMG_DESIGN,
  IMG_LOGO,
  IMG_PROGRAMMING,
} from '../data/seedData';
import { formatDate, formatINR } from '../store/useInstituteStore';
import { IdCardModal, ReceiptModal } from './PrintModals';
import { ProspectusModal } from './ProspectusModal';

interface AdminConsoleProps {
  data: InstituteData;
  onAddCourse: (course: Omit<Course, 'id'>) => Course;
  onUpdateCourse: (id: string, patch: Partial<Course>) => void;
  onDeleteCourse: (id: string) => void;
  onAddStudent: (
    payload: Omit<Student, 'id' | 'rollNo'> & { rollNo?: string },
    convertInquiryId?: string
  ) => Student;
  onUpdateStudent: (id: string, patch: Partial<Student>) => void;
  onDeleteStudent: (id: string) => void;
  onUpdateInquiry: (id: string, patch: { status?: InquiryStatus; counselorNote?: string }) => void;
  onDeleteInquiry: (id: string) => void;
  onSaveAttendanceBatch: (
    date: string,
    courseId: string,
    entries: { studentId: string; status: AttendanceStatus }[]
  ) => void;
  onAddPayment: (payload: {
    studentId: string;
    amount: number;
    date: string;
    mode: PaymentMode;
    remarks: string;
  }) => FeePayment;
  onDeletePayment: (id: string) => void;
  onAddExamResult: (payload: Omit<ExamResult, 'id'>) => ExamResult;
  onDeleteExamResult: (id: string) => void;
  onAddNotice: (payload: Omit<InstituteData['notices'][number], 'id'>) => void;
  onDeleteNotice: (id: string) => void;
  onUpdateSettings: (patch: Partial<InstituteSettings>) => void;
  onResetDemoData: () => void;
  onLogout: () => void;
  onGoToWebsite: () => void;
  onNotify: (message: string) => void;
}

type AdminTab =
  | 'overview'
  | 'students'
  | 'courses'
  | 'inquiries'
  | 'attendance'
  | 'fees'
  | 'exams'
  | 'notices'
  | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'courses', label: 'Courses & Batches', icon: BookOpen },
  { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'fees', label: 'Fees & Receipts', icon: CreditCard },
  { id: 'exams', label: 'Exams & Marks', icon: Award },
  { id: 'notices', label: 'Notices', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function categoryImage(cat: CourseCategory): string {
  if (cat === 'Programming & Data') return IMG_PROGRAMMING;
  if (cat === 'Design & CAD') return IMG_DESIGN;
  return IMG_ACCOUNTING;
}

export function AdminConsole(props: AdminConsoleProps) {
  const { data, onNotify } = props;
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Student filters & modal
  const [studentSearch, setStudentSearch] = useState('');
  const [studentCourseFilter, setStudentCourseFilter] = useState('All');
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [convertingInquiry, setConvertingInquiry] = useState<Inquiry | null>(null);
  const [idCardStudent, setIdCardStudent] = useState<Student | null>(null);

  // Course modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [prospectusCourse, setProspectusCourse] = useState<Course | null>(null);

  // Inquiry filter & note editing
  const [inquiryFilter, setInquiryFilter] = useState<'All' | InquiryStatus>('All');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Attendance state
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attCourseId, setAttCourseId] = useState(data.courses[0]?.id || '');
  const [attDraft, setAttDraft] = useState<Record<string, AttendanceStatus>>({});

  // Fees state
  const [feeModalOpen, setFeeModalOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState<FeePayment | null>(null);
  const [feeSearch, setFeeSearch] = useState('');

  // Exam form state
  const [examStudentId, setExamStudentId] = useState(data.students[0]?.id || '');
  const [examSubject, setExamSubject] = useState('');
  const [examMax, setExamMax] = useState('100');
  const [examObtained, setExamObtained] = useState('');
  const [examDate, setExamDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Notice form state
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [noticeAudience, setNoticeAudience] = useState('All Students');
  const [noticePriority, setNoticePriority] = useState<'Normal' | 'Important'>('Normal');

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<InstituteSettings>(data.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  // Helpers
  const paidByStudent = useMemo(() => {
    const map: Record<string, number> = {};
    data.payments.forEach((p) => {
      map[p.studentId] = (map[p.studentId] || 0) + p.amount;
    });
    return map;
  }, [data.payments]);

  const metrics = useMemo(() => {
    const totalStudents = data.students.length;
    const activeStudents = data.students.filter((s) => s.status === 'Active').length;
    const pendingInquiries = data.inquiries.filter((i) => i.status === 'New').length;
    const totalCollected = data.payments.reduce((s, p) => s + p.amount, 0);
    const totalExpected = data.students.reduce((s, st) => s + st.totalFee, 0);
    const totalPending = Math.max(0, totalExpected - totalCollected);
    const presentCount = data.attendance.filter((a) => a.status === 'Present').length;
    const avgAttendance =
      data.attendance.length > 0
        ? Math.round((presentCount / data.attendance.length) * 100)
        : 0;
    return {
      totalStudents,
      activeStudents,
      pendingInquiries,
      totalCollected,
      totalExpected,
      totalPending,
      avgAttendance,
    };
  }, [data]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return data.students.filter((s) => {
      const matchCourse = studentCourseFilter === 'All' || s.courseId === studentCourseFilter;
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.phone.includes(q) ||
        s.email.toLowerCase().includes(q);
      return matchCourse && matchSearch;
    });
  }, [data.students, studentSearch, studentCourseFilter]);

  const filteredInquiries = useMemo(
    () =>
      data.inquiries
        .filter((inq) => inquiryFilter === 'All' || inq.status === inquiryFilter)
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [data.inquiries, inquiryFilter]
  );

  const attendanceRoster = useMemo(
    () => data.students.filter((s) => s.courseId === attCourseId && s.status === 'Active'),
    [data.students, attCourseId]
  );

  const getAttendanceStatusForDraft = (studentId: string): AttendanceStatus => {
    if (attDraft[studentId]) return attDraft[studentId];
    const existing = data.attendance.find(
      (a) => a.studentId === studentId && a.courseId === attCourseId && a.date === attDate
    );
    return existing?.status || 'Present';
  };

  const handleSaveAttendance = () => {
    const entries = attendanceRoster.map((s) => ({
      studentId: s.id,
      status: getAttendanceStatusForDraft(s.id),
    }));
    props.onSaveAttendanceBatch(attDate, attCourseId, entries);
    setAttDraft({});
    onNotify(`Attendance saved for ${entries.length} student(s) on ${formatDate(attDate)}.`);
  };

  const handleMarkAllPresent = () => {
    const draft: Record<string, AttendanceStatus> = {};
    attendanceRoster.forEach((s) => {
      draft[s.id] = 'Present';
    });
    setAttDraft(draft);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yash-computers-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup exported as JSON.');
  };

  const openAddStudentModal = (fromInquiry?: Inquiry) => {
    setEditingStudent(null);
    setConvertingInquiry(fromInquiry || null);
    setStudentModalOpen(true);
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    const stu = data.students.find((s) => s.id === examStudentId);
    const maxVal = Number(examMax);
    const obtVal = Number(examObtained);
    if (!stu || !examSubject.trim() || Number.isNaN(maxVal) || maxVal <= 0 || Number.isNaN(obtVal) || obtVal < 0 || obtVal > maxVal) {
      onNotify('Enter valid subject and marks (obtained must be between 0 and max marks).');
      return;
    }
    props.onAddExamResult({
      studentId: stu.id,
      courseId: stu.courseId,
      subject: examSubject.trim(),
      maxMarks: maxVal,
      obtainedMarks: obtVal,
      examDate,
    });
    setExamSubject('');
    setExamObtained('');
    onNotify(`Marks recorded for ${stu.name}.`);
  };

  const handleAddNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeBody.trim()) return;
    props.onAddNotice({
      title: noticeTitle.trim(),
      body: noticeBody.trim(),
      audience: noticeAudience,
      priority: noticePriority,
      date: new Date().toISOString().slice(0, 10),
    });
    setNoticeTitle('');
    setNoticeBody('');
    onNotify('Notice published to student portal.');
  };

  const filteredPayments = useMemo(() => {
    const q = feeSearch.trim().toLowerCase();
    return [...data.payments]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((p) => {
        if (!q) return true;
        const st = data.students.find((s) => s.id === p.studentId);
        return (
          p.receiptNo.toLowerCase().includes(q) ||
          st?.name.toLowerCase().includes(q) ||
          st?.rollNo.toLowerCase().includes(q)
        );
      });
  }, [data.payments, data.students, feeSearch]);

  const activeLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={IMG_LOGO}
              alt={`${data.settings.name} logo`}
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-md object-contain bg-white shrink-0"
            />
            <span className="truncate font-display text-base font-bold tracking-tight text-slate-900">
              {data.settings.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-6 py-4">
          <p className="text-xs text-slate-500">Institute Management</p>
          <p className="mt-0.5 text-sm font-semibold text-slate-900">Admin Console</p>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-[#1D4ED8]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'inquiries' && metrics.pendingInquiries > 0 && (
                  <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">
                    {metrics.pendingInquiries}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={props.onGoToWebsite}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <Globe className="h-4 w-4 shrink-0" />
            View Public Website
          </button>
          <button
            type="button"
            onClick={props.onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden text-slate-500 sm:inline">Management</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <h1 className="truncate font-display text-base font-semibold text-slate-900">
                {activeLabel}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFeeModalOpen(true)}
              className="hidden rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Record Fee
            </button>
            <button
              type="button"
              onClick={() => openAddStudentModal()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add Student
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-6 lg:p-8">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Enrolled Students</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {metrics.totalStudents}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {metrics.activeStudents} currently active
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">New Inquiries</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-[#1D4ED8] tabular-nums">
                    {metrics.pendingInquiries}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {data.inquiries.length} total inquiries logged
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Fees Collected</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                    {formatINR(metrics.totalCollected)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {formatINR(metrics.totalPending)} pending dues
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Average Attendance</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {metrics.avgAttendance}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    Across {data.attendance.length} logged records
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="rounded-xl border border-slate-200 bg-white lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Recent Admission Inquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Manage all
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {data.inquiries.slice(0, 5).map((inq) => {
                      const courseTitle =
                        data.courses.find((c) => c.id === inq.courseId)?.title || '—';
                      return (
                        <div
                          key={inq.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900">{inq.name}</p>
                            <p className="text-xs text-slate-500">
                              {courseTitle} · {inq.phone} · {formatDate(inq.submittedAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`text-xs font-medium ${
                                inq.status === 'New'
                                  ? 'text-amber-700'
                                  : inq.status === 'Converted'
                                  ? 'text-emerald-700'
                                  : 'text-slate-600'
                              }`}
                            >
                              {inq.status}
                            </span>
                            {inq.status !== 'Converted' && (
                              <button
                                type="button"
                                onClick={() => openAddStudentModal(inq)}
                                className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                Enroll
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Enrollment by Course
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('courses')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Edit courses
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100 px-6 py-2">
                    {data.courses.map((c) => {
                      const count = data.students.filter((s) => s.courseId === c.id).length;
                      const pct = Math.min(100, Math.round((count / c.seatsTotal) * 100));
                      return (
                        <div key={c.id} className="py-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate font-medium text-slate-900 pr-2">{c.title}</span>
                            <span className="font-mono text-slate-500 tabular-nums shrink-0">
                              {count} / {c.seatsTotal}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#1D4ED8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* STUDENTS */}
          {activeTab === 'students' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex flex-1 flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[200px] max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      placeholder="Search name, roll no, phone..."
                      className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-[#1D4ED8] focus:outline-none"
                    />
                  </div>
                  <select
                    value={studentCourseFilter}
                    onChange={(e) => setStudentCourseFilter(e.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="All">All Courses</option>
                    {data.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => openAddStudentModal()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Enroll Student
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Roll No.</th>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Course & Batch</th>
                      <th className="px-5 py-3 text-right">Fee Balance</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((s) => {
                      const courseTitle = data.courses.find((c) => c.id === s.courseId)?.title || '—';
                      const paid = paidByStudent[s.id] || 0;
                      const bal = Math.max(0, s.totalFee - paid);
                      return (
                        <tr key={s.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs font-medium text-slate-900 tabular-nums whitespace-nowrap">
                            {s.rollNo}
                          </td>
                          <td className="px-5 py-3">
                            <p className="text-sm font-medium text-slate-900">{s.name}</p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {s.phone} · {s.email}
                            </p>
                          </td>
                          <td className="px-5 py-3">
                            <p className="text-xs font-medium text-slate-900">{courseTitle}</p>
                            <p className="text-xs text-slate-500">{s.batch}</p>
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">
                            {bal === 0 ? (
                              <span className="text-emerald-700 font-medium">Paid</span>
                            ) : (
                              <span className="text-amber-700 font-medium">{formatINR(bal)} due</span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-xs font-medium text-slate-700">
                            {s.status}
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setIdCardStudent(s)}
                                title="View ID Card"
                                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                              >
                                <IdCard className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStudent(s);
                                  setConvertingInquiry(null);
                                  setStudentModalOpen(true);
                                }}
                                title="Edit Student"
                                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  props.onDeleteStudent(s.id);
                                  onNotify(`Removed ${s.name} from directory.`);
                                }}
                                title="Delete Student"
                                className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredStudents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-xs text-slate-500">
                          No students match your current filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COURSES */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-slate-600">
                  Changes to running courses automatically update the public Yash Computers website.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCourse(null);
                    setCourseModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Course
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Code</th>
                      <th className="px-5 py-3">Course Title</th>
                      <th className="px-5 py-3">Duration</th>
                      <th className="px-5 py-3 text-right">Fee</th>
                      <th className="px-5 py-3 text-right">Enrolled</th>
                      <th className="px-5 py-3">Visibility</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.courses.map((c) => {
                      const enrolled = data.students.filter((s) => s.courseId === c.id).length;
                      return (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                            {c.code}
                          </td>
                          <td className="px-5 py-3">
                            <p className="text-sm font-medium text-slate-900">{c.title}</p>
                            <p className="text-xs text-slate-500">{c.category} · Starts {formatDate(c.nextStartDate)}</p>
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-600 whitespace-nowrap">
                            {c.duration}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {formatINR(c.fee)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                            {enrolled} / {c.seatsTotal}
                          </td>
                          <td className="px-5 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                const next = c.status === 'Running' ? 'Paused' : 'Running';
                                props.onUpdateCourse(c.id, { status: next });
                                onNotify(`${c.title} marked as ${next}.`);
                              }}
                              className={`text-xs font-medium hover:underline cursor-pointer ${
                                c.status === 'Running' ? 'text-emerald-700' : 'text-slate-500'
                              }`}
                            >
                              {c.status}
                            </button>
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              {c.pdfUrl && (
                                <button
                                  type="button"
                                  onClick={() => setProspectusCourse(c)}
                                  title="Preview Prospectus PDF"
                                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#1D4ED8] hover:bg-blue-50 cursor-pointer"
                                >
                                  <FileText className="h-3.5 w-3.5" />
                                  PDF
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCourse(c);
                                  setCourseModalOpen(true);
                                }}
                                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  props.onDeleteCourse(c.id);
                                  onNotify(`Deleted course ${c.title}.`);
                                }}
                                className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
                {(['All', 'New', 'Contacted', 'Converted', 'Closed'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setInquiryFilter(st)}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      inquiryFilter === st
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                {filteredInquiries.map((inq) => {
                  const courseTitle =
                    data.courses.find((c) => c.id === inq.courseId)?.title || '—';
                  const draftNote = noteDrafts[inq.id] ?? inq.counselorNote;
                  return (
                    <article
                      key={inq.id}
                      className="rounded-xl border border-slate-200 bg-white p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-slate-500 tabular-nums">
                            <span className="font-mono font-medium text-slate-700">{inq.refCode}</span>
                            <span aria-hidden="true"> · </span>
                            Submitted {formatDate(inq.submittedAt)}
                            <span aria-hidden="true"> · </span>
                            <span
                              className={`font-semibold ${
                                inq.status === 'New'
                                  ? 'text-amber-700'
                                  : inq.status === 'Converted'
                                  ? 'text-emerald-700'
                                  : 'text-slate-700'
                              }`}
                            >
                              {inq.status}
                            </span>
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                            {inq.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                            {inq.phone} · {inq.email}
                          </p>
                          <p className="mt-2 text-xs text-slate-700">
                            <span className="font-medium">Course:</span> {courseTitle} ({inq.preferredBatch})
                          </p>
                          {inq.message && (
                            <p className="mt-2 text-sm text-slate-600">“{inq.message}”</p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={inq.status}
                            onChange={(e) => {
                              props.onUpdateInquiry(inq.id, {
                                status: e.target.value as InquiryStatus,
                              });
                              onNotify(`Inquiry ${inq.refCode} updated to ${e.target.value}.`);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                          >
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Converted">Converted</option>
                            <option value="Closed">Closed</option>
                          </select>
                          {inq.status !== 'Converted' && (
                            <button
                              type="button"
                              onClick={() => openAddStudentModal(inq)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Convert to Student
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              props.onDeleteInquiry(inq.id);
                              onNotify(`Deleted inquiry ${inq.refCode}.`);
                            }}
                            aria-label="Delete inquiry"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                        <input
                          type="text"
                          value={draftNote}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({ ...prev, [inq.id]: e.target.value }))
                          }
                          placeholder="Add counselor follow-up note..."
                          className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-[#1D4ED8] focus:bg-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            props.onUpdateInquiry(inq.id, { counselorNote: draftNote });
                            onNotify('Counselor note saved.');
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                        >
                          Save Note
                        </button>
                      </div>
                    </article>
                  );
                })}
                {filteredInquiries.length === 0 && (
                  <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-xs text-slate-500">
                    No inquiries found for this status.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-end gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Date</label>
                    <input
                      type="date"
                      value={attDate}
                      onChange={(e) => {
                        setAttDate(e.target.value);
                        setAttDraft({});
                      }}
                      className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Course Batch</label>
                    <select
                      value={attCourseId}
                      onChange={(e) => {
                        setAttCourseId(e.target.value);
                        setAttDraft({});
                      }}
                      className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                    >
                      {data.courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleMarkAllPresent}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  >
                    Mark All Present
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    disabled={attendanceRoster.length === 0}
                    className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                  >
                    Save Attendance
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Roll No.</th>
                      <th className="px-6 py-3">Student Name</th>
                      <th className="px-6 py-3">Batch</th>
                      <th className="px-6 py-3 text-right">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendanceRoster.map((s) => {
                      const current = getAttendanceStatusForDraft(s.id);
                      return (
                        <tr key={s.id}>
                          <td className="px-6 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                            {s.rollNo}
                          </td>
                          <td className="px-6 py-3.5 text-sm font-medium text-slate-900">
                            {s.name}
                          </td>
                          <td className="px-6 py-3.5 text-xs text-slate-500">{s.batch}</td>
                          <td className="px-6 py-3.5 text-right">
                            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
                              {(['Present', 'Absent', 'Leave'] as AttendanceStatus[]).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() =>
                                    setAttDraft((prev) => ({ ...prev, [s.id]: st }))
                                  }
                                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                                    current === st
                                      ? st === 'Present'
                                        ? 'bg-emerald-700 text-white'
                                        : st === 'Absent'
                                        ? 'bg-red-700 text-white'
                                        : 'bg-amber-600 text-white'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {attendanceRoster.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-10 text-center text-xs text-slate-500">
                          No active students enrolled in this course yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FEES */}
          {activeTab === 'fees' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Total Tuition Billed</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(metrics.totalExpected)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Collected to Date</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                    {formatINR(metrics.totalCollected)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Pending Dues</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
                    {formatINR(metrics.totalPending)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={feeSearch}
                    onChange={(e) => setFeeSearch(e.target.value)}
                    placeholder="Search receipt, student, roll no..."
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFeeModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Record Payment
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Receipt No.</th>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Mode</th>
                      <th className="px-5 py-3 text-right">Amount</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredPayments.map((p) => {
                      const st = data.students.find((s) => s.id === p.studentId);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 font-mono text-xs font-medium text-slate-900 tabular-nums">
                            {p.receiptNo}
                          </td>
                          <td className="px-5 py-3">
                            <p className="text-xs font-medium text-slate-900">{st?.name || 'Removed Student'}</p>
                            <p className="font-mono text-[11px] text-slate-500 tabular-nums">{st?.rollNo}</p>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-slate-600 tabular-nums">
                            {formatDate(p.date)}
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-600">{p.mode}</td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {formatINR(p.amount)}
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {st && (
                                <button
                                  type="button"
                                  onClick={() => setReceiptPayment(p)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                                >
                                  <Printer className="h-3.5 w-3.5" />
                                  Receipt
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  props.onDeletePayment(p.id);
                                  onNotify(`Deleted receipt ${p.receiptNo}.`);
                                }}
                                className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* EXAMS */}
          {activeTab === 'exams' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddExam}
                className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-6"
              >
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">Student</label>
                  <select
                    value={examStudentId}
                    onChange={(e) => setExamStudentId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    {data.students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.rollNo})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-xs font-medium text-slate-600">Assessment / Module</label>
                  <input
                    type="text"
                    required
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    placeholder="e.g. GST Practical Lab"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Marks (Obt / Max)</label>
                  <div className="mt-1 flex gap-1.5">
                    <input
                      type="number"
                      required
                      min="0"
                      value={examObtained}
                      onChange={(e) => setExamObtained(e.target.value)}
                      placeholder="85"
                      className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-2 text-xs tabular-nums"
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      value={examMax}
                      onChange={(e) => setExamMax(e.target.value)}
                      placeholder="100"
                      className="w-1/2 rounded-lg border border-slate-300 px-2.5 py-2 text-xs tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex flex-col justify-end">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                  >
                    Save Marks
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Student</th>
                      <th className="px-5 py-3">Assessment</th>
                      <th className="px-5 py-3">Exam Date</th>
                      <th className="px-5 py-3 text-right">Score</th>
                      <th className="px-5 py-3 text-right">Percent</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.exams.map((ex) => {
                      const st = data.students.find((s) => s.id === ex.studentId);
                      const pct = ex.maxMarks > 0 ? Math.round((ex.obtainedMarks / ex.maxMarks) * 100) : 0;
                      return (
                        <tr key={ex.id} className="hover:bg-slate-50">
                          <td className="px-5 py-3 text-xs font-medium text-slate-900">
                            {st?.name || '—'}
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-700">{ex.subject}</td>
                          <td className="px-5 py-3 font-mono text-xs text-slate-500 tabular-nums">
                            {formatDate(ex.examDate)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs text-slate-900 tabular-nums">
                            {ex.obtainedMarks} / {ex.maxMarks}
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                            {pct}%
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => props.onDeleteExamResult(ex.id)}
                              className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* NOTICES */}
          {activeTab === 'notices' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddNotice}
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 h-fit"
              >
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Publish New Notice
                </h2>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Title</label>
                  <input
                    type="text"
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="e.g. Lab Holiday on Republic Day"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Audience</label>
                  <select
                    value={noticeAudience}
                    onChange={(e) => setNoticeAudience(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="All Students">All Students</option>
                    {data.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Priority</label>
                  <select
                    value={noticePriority}
                    onChange={(e) => setNoticePriority(e.target.value as 'Normal' | 'Important')}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Message</label>
                  <textarea
                    required
                    rows={4}
                    value={noticeBody}
                    onChange={(e) => setNoticeBody(e.target.value)}
                    placeholder="Write notice details visible inside student portals..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#1D4ED8] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                >
                  Publish Notice
                </button>
              </form>

              <div className="space-y-4 lg:col-span-7">
                {data.notices.map((n) => (
                  <article key={n.id} className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatDate(n.date)} ·{' '}
                          {n.audience === 'All Students'
                            ? 'All Students'
                            : data.courses.find((c) => c.id === n.audience)?.title || 'Batch'}
                          {n.priority === 'Important' && (
                            <span className="ml-2 font-semibold text-amber-700">Important</span>
                          )}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                          {n.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{n.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => props.onDeleteNotice(n.id)}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  props.onUpdateSettings(settingsForm);
                  onNotify('Institute details updated.');
                }}
                className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
              >
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Institute Details & Contact Information
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Institute Name</label>
                    <input
                      type="text"
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Phone</label>
                    <input
                      type="text"
                      value={settingsForm.phone}
                      onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Email</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Campus Address</label>
                  <input
                    type="text"
                    value={settingsForm.address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Operating Hours</label>
                  <input
                    type="text"
                    value={settingsForm.hours}
                    onChange={(e) => setSettingsForm({ ...settingsForm, hours: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-slate-900">Social & Business Links</p>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">WhatsApp Number</label>
                      <input
                        type="text"
                        value={settingsForm.whatsappNumber || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })}
                        placeholder="9922740860"
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Instagram URL</label>
                      <input
                        type="url"
                        value={settingsForm.instagramUrl || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">YouTube URL</label>
                      <input
                        type="url"
                        value={settingsForm.youtubeUrl || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Facebook URL</label>
                      <input
                        type="url"
                        value={settingsForm.facebookUrl || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Google Business Profile URL</label>
                      <input
                        type="url"
                        value={settingsForm.googleBusinessUrl || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, googleBusinessUrl: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Google Review URL</label>
                      <input
                        type="url"
                        value={settingsForm.googleReviewUrl || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, googleReviewUrl: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer"
                >
                  Save Changes
                </button>
              </form>

              <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Local Data & Backups
                </h2>
                <p className="text-xs leading-relaxed text-slate-600">
                  All institute records are persisted locally in this browser. Export a JSON snapshot anytime for safekeeping, or reset back to sample data.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export JSON Backup
                  </button>

                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700 hover:bg-red-100 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Demo Data
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-red-700">Confirm full reset?</span>
                      <button
                        type="button"
                        onClick={() => {
                          props.onResetDemoData();
                          setConfirmReset(false);
                        }}
                        className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 cursor-pointer"
                      >
                        Yes, Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {studentModalOpen && (
        <StudentFormModal
          courses={data.courses}
          editing={editingStudent}
          fromInquiry={convertingInquiry}
          onClose={() => {
            setStudentModalOpen(false);
            setEditingStudent(null);
            setConvertingInquiry(null);
          }}
          onSave={(payload) => {
            if (editingStudent) {
              props.onUpdateStudent(editingStudent.id, payload);
              onNotify(`Updated ${payload.name}.`);
            } else {
              const created = props.onAddStudent(payload, convertingInquiry?.id);
              onNotify(`Enrolled ${created.name} (${created.rollNo}).`);
            }
            setStudentModalOpen(false);
            setEditingStudent(null);
            setConvertingInquiry(null);
          }}
        />
      )}

      {courseModalOpen && (
        <CourseFormModal
          editing={editingCourse}
          onClose={() => {
            setCourseModalOpen(false);
            setEditingCourse(null);
          }}
          onSave={(payload) => {
            if (editingCourse) {
              props.onUpdateCourse(editingCourse.id, payload);
              onNotify(`Updated course ${payload.title}.`);
            } else {
              props.onAddCourse(payload);
              onNotify(`Added new course ${payload.title}.`);
            }
            setCourseModalOpen(false);
            setEditingCourse(null);
          }}
        />
      )}

      {feeModalOpen && (
        <RecordFeeModal
          students={data.students}
          paidByStudent={paidByStudent}
          onClose={() => setFeeModalOpen(false)}
          onSave={(payload) => {
            const r = props.onAddPayment(payload);
            setFeeModalOpen(false);
            setReceiptPayment(r);
            onNotify(`Recorded payment ${r.receiptNo}.`);
          }}
        />
      )}

      {receiptPayment && (() => {
        const st = data.students.find((s) => s.id === receiptPayment.studentId);
        if (!st) return null;
        return (
          <ReceiptModal
            payment={receiptPayment}
            student={st}
            course={data.courses.find((c) => c.id === st.courseId)}
            settings={data.settings}
            totalPaid={paidByStudent[st.id] || 0}
            onClose={() => setReceiptPayment(null)}
          />
        );
      })()}

      {idCardStudent && (
        <IdCardModal
          student={idCardStudent}
          course={data.courses.find((c) => c.id === idCardStudent.courseId)}
          settings={data.settings}
          onClose={() => setIdCardStudent(null)}
        />
      )}

      {prospectusCourse && (
        <ProspectusModal
          course={prospectusCourse}
          onClose={() => setProspectusCourse(null)}
        />
      )}
    </div>
  );
}

function StudentFormModal({
  courses,
  editing,
  fromInquiry,
  onClose,
  onSave,
}: {
  courses: Course[];
  editing: Student | null;
  fromInquiry: Inquiry | null;
  onClose: () => void;
  onSave: (payload: Omit<Student, 'id' | 'rollNo'>) => void;
}) {
  const defaultCourseId = editing?.courseId || fromInquiry?.courseId || courses[0]?.id || '';
  const defaultCourse = courses.find((c) => c.id === defaultCourseId);

  const [name, setName] = useState(editing?.name || fromInquiry?.name || '');
  const [email, setEmail] = useState(editing?.email || fromInquiry?.email || '');
  const [phone, setPhone] = useState(editing?.phone || fromInquiry?.phone || '');
  const [password, setPassword] = useState(editing?.password || 'student123');
  const [courseId, setCourseId] = useState(defaultCourseId);
  const [batch, setBatch] = useState(
    editing?.batch || fromInquiry?.preferredBatch || BATCH_OPTIONS[0]
  );
  const [admissionDate, setAdmissionDate] = useState(
    editing?.admissionDate || new Date().toISOString().slice(0, 10)
  );
  const [totalFee, setTotalFee] = useState(String(editing?.totalFee ?? defaultCourse?.fee ?? 0));
  const [status, setStatus] = useState<StudentStatus>(editing?.status || 'Active');
  const [address, setAddress] = useState(editing?.address || '');

  const handleCourseChange = (nextId: string) => {
    setCourseId(nextId);
    if (!editing) {
      const c = courses.find((x) => x.id === nextId);
      if (c) setTotalFee(String(c.fee));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
            courseId,
            batch,
            admissionDate,
            totalFee: Math.max(0, Number(totalFee) || 0),
            status,
            address: address.trim(),
            completedModules: editing?.completedModules || [],
          });
        }}
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            {editing
              ? `Edit Student · ${editing.rollNo}`
              : fromInquiry
              ? `Enroll Inquiry · ${fromInquiry.refCode}`
              : 'Enroll New Student'}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid max-h-[70vh] grid-cols-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-600">Full Name *</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Phone *</label>
            <input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Email *</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Portal Password *</label>
            <input type="text" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Course *</label>
            <select value={courseId} onChange={(e) => handleCourseChange(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Batch</label>
            <select value={batch} onChange={(e) => setBatch(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              {BATCH_OPTIONS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Total Tuition Fee (INR)</label>
            <input type="number" required min="0" value={totalFee} onChange={(e) => setTotalFee(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as StudentStatus)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Admission Date</label>
            <input type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Address / Area</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 rounded-b-2xl">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer">
            {editing ? 'Save Changes' : 'Enroll Student'}
          </button>
        </div>
      </form>
    </div>
  );
}

function CourseFormModal({
  editing,
  onClose,
  onSave,
}: {
  editing: Course | null;
  onClose: () => void;
  onSave: (payload: Omit<Course, 'id'>) => void;
}) {
  const [code, setCode] = useState(editing?.code || 'YC-NEW-14');
  const [title, setTitle] = useState(editing?.title || '');
  const [category, setCategory] = useState<CourseCategory>(editing?.category || 'Programming & Data');
  const [duration, setDuration] = useState(editing?.duration || '3 Months');
  const [fee, setFee] = useState(String(editing?.fee ?? 10000));
  const [feeLabel, setFeeLabel] = useState(editing?.feeLabel || '');
  const [seatsTotal, setSeatsTotal] = useState(String(editing?.seatsTotal ?? 20));
  const [batchTimings, setBatchTimings] = useState(editing?.batchTimings || 'Morning · 7:30 AM / Evening · 5:30 PM');
  const [nextStartDate, setNextStartDate] = useState(editing?.nextStartDate || '2027-01-18');
  const [description, setDescription] = useState(editing?.description || '');
  const [syllabusText, setSyllabusText] = useState((editing?.syllabus || []).join('\n'));
  const [pdfUrl, setPdfUrl] = useState(editing?.pdfUrl || '');
  const [imageUrl, setImageUrl] = useState(
    editing?.imageUrl || categoryImage(editing?.category || 'Programming & Data')
  );
  const [eligibility, setEligibility] = useState(editing?.eligibility || '');
  const [certification, setCertification] = useState(editing?.certification || '');
  const [status, setStatus] = useState<'Running' | 'Paused'>(editing?.status || 'Running');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const modules = syllabusText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean);
          onSave({
            code: code.trim(),
            title: title.trim(),
            category,
            duration: duration.trim(),
            fee: Math.max(0, Number(fee) || 0),
            feeLabel: feeLabel.trim() || undefined,
            seatsTotal: Math.max(1, Number(seatsTotal) || 20),
            batchTimings: batchTimings.trim(),
            nextStartDate,
            description: description.trim(),
            syllabus: modules.length ? modules : ['Fundamentals & Lab Practice'],
            imageUrl: imageUrl || categoryImage(category),
            pdfUrl: pdfUrl.trim() || undefined,
            eligibility: eligibility.trim() || undefined,
            certification: certification.trim() || undefined,
            documentsRequired: editing?.documentsRequired,
            status,
          });
        }}
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-semibold text-slate-900">
            {editing ? `Edit Course · ${editing.code}` : 'Add Running Course'}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid max-h-[70vh] grid-cols-1 gap-4 overflow-y-auto px-6 py-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-600">Course Code</label>
            <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as CourseCategory)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              <option value="Office & Accounting">Office & Accounting</option>
              <option value="Programming & Data">Programming & Data</option>
              <option value="Design & CAD">Design & CAD</option>
              <option value="Skills & Career">Skills & Career</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Course Title *</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. SQL & Power BI Reporting" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Duration</label>
            <input type="text" required value={duration} onChange={(e) => setDuration(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Standard Fee (INR)</label>
            <input type="number" required min="0" value={fee} onChange={(e) => setFee(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Display Fee Label (Optional)</label>
            <input type="text" value={feeLabel} onChange={(e) => setFeeLabel(e.target.value)} placeholder="e.g. Fee on Inquiry or ₹4,000/level" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Seats Total</label>
            <input type="number" required min="1" value={seatsTotal} onChange={(e) => setSeatsTotal(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono tabular-nums" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Next Start Date</label>
            <input type="date" value={nextStartDate} onChange={(e) => setNextStartDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Certification</label>
            <input type="text" value={certification} onChange={(e) => setCertification(e.target.value)} placeholder="e.g. MKCL & MSBTE Recognized" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Eligibility</label>
            <input type="text" value={eligibility} onChange={(e) => setEligibility(e.target.value)} placeholder="e.g. Min. 10th Pass" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Batch Timings</label>
            <input type="text" value={batchTimings} onChange={(e) => setBatchTimings(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Course Photo</label>
            <div className="mt-1 flex items-center gap-3">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                <img
                  src={imageUrl}
                  alt="Selected course preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <select
                value={
                  COURSE_IMAGE_OPTIONS.some((opt) => opt.url === imageUrl) ? imageUrl : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setImageUrl(e.target.value);
                  }
                }}
                className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700"
              >
                {!COURSE_IMAGE_OPTIONS.some((opt) => opt.url === imageUrl) && (
                  <option value="__custom__">Current custom image</option>
                )}
                {COURSE_IMAGE_OPTIONS.map((opt) => (
                  <option key={opt.url} value={opt.url}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Prospectus PDF URL (Optional)</label>
            <input type="text" value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} placeholder="/assets/aistudio/..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Short Description</label>
            <textarea rows={2} required value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600">Syllabus Modules (one per line)</label>
            <textarea rows={4} value={syllabusText} onChange={(e) => setSyllabusText(e.target.value)} placeholder="Module 1&#10;Module 2&#10;Module 3" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'Running' | 'Paused')} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              <option value="Running">Running (visible on website)</option>
              <option value="Paused">Paused (hidden from website)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 rounded-b-2xl">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer">
            {editing ? 'Update Course' : 'Publish Course'}
          </button>
        </div>
      </form>
    </div>
  );
}

function RecordFeeModal({
  students,
  paidByStudent,
  onClose,
  onSave,
}: {
  students: Student[];
  paidByStudent: Record<string, number>;
  onClose: () => void;
  onSave: (payload: {
    studentId: string;
    amount: number;
    date: string;
    mode: PaymentMode;
    remarks: string;
  }) => void;
}) {
  const [studentId, setStudentId] = useState(students[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [remarks, setRemarks] = useState('');

  const selected = students.find((s) => s.id === studentId);
  const bal = selected ? Math.max(0, selected.totalFee - (paidByStudent[selected.id] || 0)) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const num = Number(amount);
          if (!studentId || Number.isNaN(num) || num <= 0) return;
          onSave({ studentId, amount: num, date, mode, remarks: remarks.trim() });
        }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-semibold text-slate-900">Record Fee Payment</h3>
          <button type="button" onClick={onClose} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="block text-xs font-medium text-slate-600">Select Student</label>
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.rollNo})</option>
              ))}
            </select>
            {selected && (
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Current balance due: <span className="font-mono font-medium text-slate-900">{formatINR(bal)}</span>
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600">Amount (INR) *</label>
              <input type="number" required min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={String(bal || 5000)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">Date</label>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Payment Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs">
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600">Remarks (Optional)</label>
            <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="e.g. Installment 2" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 rounded-b-2xl">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 cursor-pointer">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-[#1D4ED8] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] cursor-pointer">
            Save & Generate Receipt
          </button>
        </div>
      </form>
    </div>
  );
}
