import { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  CheckSquare,
  CreditCard,
  Download,
  FileText,
  Globe,
  IdCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Printer,
  Square,
  X,
} from 'lucide-react';
import { FeePayment, InstituteData, Student } from '../types';
import { formatDate, formatINR } from '../store/useInstituteStore';
import { IdCardModal, ReceiptModal } from './PrintModals';
import { ProspectusModal } from './ProspectusModal';
import { IMG_LOGO } from '../data/seedData';
import { downloadProspectusPdf, getProspectusFilename } from '../utils/prospectus';

interface StudentPortalProps {
  student: Student;
  data: InstituteData;
  onToggleModule: (studentId: string, moduleName: string) => void;
  onLogout: () => void;
  onGoToWebsite: () => void;
}

type StudentTab = 'overview' | 'course' | 'attendance' | 'fees' | 'exams' | 'notices';

const NAV_ITEMS: { id: StudentTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'course', label: 'Course & Syllabus', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'fees', label: 'Fee Ledger', icon: CreditCard },
  { id: 'exams', label: 'Exam Marks', icon: Award },
  { id: 'notices', label: 'Notices', icon: Bell },
];

export function StudentPortal({
  student,
  data,
  onToggleModule,
  onLogout,
  onGoToWebsite,
}: StudentPortalProps) {
  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState<FeePayment | null>(null);
  const [showIdCard, setShowIdCard] = useState(false);
  const [showProspectus, setShowProspectus] = useState(false);

  const course = useMemo(
    () => data.courses.find((c) => c.id === student.courseId),
    [data.courses, student.courseId]
  );

  const myAttendance = useMemo(
    () =>
      data.attendance
        .filter((a) => a.studentId === student.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.attendance, student.id]
  );

  const attendanceStats = useMemo(() => {
    const total = myAttendance.length;
    const present = myAttendance.filter((a) => a.status === 'Present').length;
    const absent = myAttendance.filter((a) => a.status === 'Absent').length;
    const leave = myAttendance.filter((a) => a.status === 'Leave').length;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, leave, pct };
  }, [myAttendance]);

  const myPayments = useMemo(
    () =>
      data.payments
        .filter((p) => p.studentId === student.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.payments, student.id]
  );

  const totalPaid = useMemo(
    () => myPayments.reduce((sum, p) => sum + p.amount, 0),
    [myPayments]
  );
  const balanceDue = Math.max(0, student.totalFee - totalPaid);

  const myExams = useMemo(
    () =>
      data.exams
        .filter((e) => e.studentId === student.id)
        .sort((a, b) => b.examDate.localeCompare(a.examDate)),
    [data.exams, student.id]
  );

  const myNotices = useMemo(
    () =>
      data.notices
        .filter((n) => n.audience === 'All Students' || n.audience === student.courseId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.notices, student.courseId]
  );

  const completedModules = student.completedModules || [];
  const totalModules = course?.syllabus.length || 0;
  const completedCount = course
    ? course.syllabus.filter((m) => completedModules.includes(m)).length
    : 0;
  const progressPct = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  const activeLabel = NAV_ITEMS.find((i) => i.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Mobile overlay */}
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
          <p className="text-xs text-slate-500">Student Portal</p>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{student.name}</p>
          <p className="font-mono text-xs text-slate-500 tabular-nums">{student.rollNo}</p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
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
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-[#1D4ED8]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={() => setShowIdCard(true)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <IdCard className="h-4 w-4 shrink-0" />
            View ID Card
          </button>
          <button
            type="button"
            onClick={onGoToWebsite}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <Globe className="h-4 w-4 shrink-0" />
            Institute Website
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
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
              <span className="hidden text-slate-500 sm:inline">Student Portal</span>
              <span className="hidden text-slate-300 sm:inline">/</span>
              <h1 className="truncate font-display text-base font-semibold text-slate-900">
                {activeLabel}
              </h1>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowIdCard(true)}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            My ID Card
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-6 lg:p-8">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  Welcome back, {student.name.split(' ')[0]}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {course?.title || 'Enrolled Program'} <span aria-hidden="true">·</span> {student.batch}
                </p>
              </div>

              {/* 4 KPI Strip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Attendance Rate</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {attendanceStats.pct}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {attendanceStats.present} of {attendanceStats.total} sessions present
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Syllabus Progress</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {progressPct}%
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    {completedCount} of {totalModules} modules checked
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Fee Paid</p>
                  <p className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                    {formatINR(totalPaid)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    of {formatINR(student.totalFee)} total fee
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Balance Due</p>
                  <p
                    className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
                      balanceDue > 0 ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    {formatINR(balanceDue)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {balanceDue === 0 ? 'All fees cleared' : 'Payable at front desk'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Recent Announcements
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('notices')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-slate-100">
                    {myNotices.slice(0, 3).map((n) => (
                      <article key={n.id} className="py-4 first:pt-0 last:pb-0">
                        <p className="text-xs text-slate-500 tabular-nums">
                          {formatDate(n.date)}
                          {n.priority === 'Important' && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-medium text-amber-700">Important</span>
                            </>
                          )}
                        </p>
                        <h4 className="mt-1 text-sm font-semibold text-slate-900">{n.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{n.body}</p>
                      </article>
                    ))}
                    {myNotices.length === 0 && (
                      <p className="py-6 text-xs text-slate-500">No announcements for your batch yet.</p>
                    )}
                  </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Recent Fee Receipts
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('fees')}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Full ledger
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-slate-100">
                    {myPayments.slice(0, 4).map((p) => (
                      <div key={p.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                        <div>
                          <p className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                            {p.receiptNo}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {formatDate(p.date)} · {p.mode}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                            {formatINR(p.amount)}
                          </span>
                          <button
                            type="button"
                            onClick={() => setReceiptPayment(p)}
                            aria-label={`View receipt ${p.receiptNo}`}
                            className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {myPayments.length === 0 && (
                      <p className="py-6 text-xs text-slate-500">No payments recorded yet.</p>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {activeTab === 'course' && (
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono">{course?.code}</span> · {course?.category} · {course?.duration}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                      {course?.title || 'Enrolled Course'}
                    </h2>
                  </div>
                  {course?.pdfUrl && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowProspectus(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1E40AF] whitespace-nowrap cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Prospectus PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (course.pdfUrl) {
                            void downloadProspectusPdf(
                              course.pdfUrl,
                              getProspectusFilename(course.code, course.title)
                            );
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                    </div>
                  )}
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                  {course?.description}
                </p>

                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">Self-Tracked Module Progress</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {completedCount} / {totalModules} ({progressPct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#1D4ED8] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-6 py-4">
                  <h3 className="text-sm font-semibold text-slate-900">Syllabus Modules</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Check off modules as you finish practical assignments in class.
                  </p>
                </div>
                <div className="divide-y divide-slate-100">
                  {(course?.syllabus || []).map((mod, idx) => {
                    const done = completedModules.includes(mod);
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => onToggleModule(student.id, mod)}
                        className="flex w-full items-center gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                      >
                        {done ? (
                          <CheckSquare className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
                        ) : (
                          <Square className="h-5 w-5 shrink-0 text-slate-300" />
                        )}
                        <span className="font-mono text-xs text-slate-400 tabular-nums w-6">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={`text-sm font-medium ${
                            done ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {mod}
                        </span>
                        <span className="ml-auto text-xs text-slate-500 whitespace-nowrap">
                          {done ? 'Completed' : 'In Progress'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Total Sessions</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {attendanceStats.total}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Present</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                    {attendanceStats.present}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Absent</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-red-700 tabular-nums">
                    {attendanceStats.absent}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Leave</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
                    {attendanceStats.leave}
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Course</th>
                      <th className="px-6 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myAttendance.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3 font-mono text-xs text-slate-900 tabular-nums">
                          {formatDate(a.date)}
                        </td>
                        <td className="px-6 py-3 text-xs text-slate-600">
                          {course?.title || 'Enrolled Course'}
                        </td>
                        <td
                          className={`px-6 py-3 text-right text-xs font-medium ${
                            a.status === 'Present'
                              ? 'text-emerald-700'
                              : a.status === 'Absent'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {a.status}
                        </td>
                      </tr>
                    ))}
                    {myAttendance.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-6 py-10 text-center text-xs text-slate-500">
                          No attendance sessions have been recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Total Tuition Fee</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(student.totalFee)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Amount Paid</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                    {formatINR(totalPaid)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">Balance Remaining</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-amber-700 tabular-nums">
                    {formatINR(balanceDue)}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Receipt No.</th>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Mode</th>
                      <th className="px-6 py-3">Remarks</th>
                      <th className="px-6 py-3 text-right">Amount</th>
                      <th className="px-6 py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5 font-mono text-xs font-medium text-slate-900 tabular-nums">
                          {p.receiptNo}
                        </td>
                        <td className="px-6 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                          {formatDate(p.date)}
                        </td>
                        <td className="px-6 py-3.5 text-xs text-slate-600">{p.mode}</td>
                        <td className="px-6 py-3.5 text-xs text-slate-600">{p.remarks || '—'}</td>
                        <td className="px-6 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {formatINR(p.amount)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setReceiptPayment(p)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap cursor-pointer"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            Print
                          </button>
                        </td>
                      </tr>
                    ))}
                    {myPayments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-xs text-slate-500">
                          No fee payments recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'exams' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Assessment / Module</th>
                    <th className="px-6 py-3">Exam Date</th>
                    <th className="px-6 py-3 text-right">Score</th>
                    <th className="px-6 py-3 text-right">Percentage</th>
                    <th className="px-6 py-3 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myExams.map((ex) => {
                    const pct = ex.maxMarks > 0 ? Math.round((ex.obtainedMarks / ex.maxMarks) * 100) : 0;
                    const grade =
                      pct >= 85 ? 'A+' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : pct >= 45 ? 'C' : 'Needs Review';
                    return (
                      <tr key={ex.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3.5 text-sm font-medium text-slate-900">
                          {ex.subject}
                        </td>
                        <td className="px-6 py-3.5 font-mono text-xs text-slate-600 tabular-nums">
                          {formatDate(ex.examDate)}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-xs text-slate-900 tabular-nums">
                          {ex.obtainedMarks} / {ex.maxMarks}
                        </td>
                        <td className="px-6 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {pct}%
                        </td>
                        <td className="px-6 py-3.5 text-right text-xs font-semibold text-emerald-700">
                          {grade}
                        </td>
                      </tr>
                    );
                  })}
                  {myExams.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-xs text-slate-500">
                        No exam results published yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'notices' && (
            <div className="space-y-4">
              {myNotices.map((n) => (
                <article
                  key={n.id}
                  className="rounded-xl border border-slate-200 bg-white p-6"
                >
                  <p className="text-xs text-slate-500 tabular-nums">
                    Published {formatDate(n.date)}
                    <span aria-hidden="true"> · </span>
                    {n.audience === 'All Students' ? 'All Students' : course?.title || 'Your Batch'}
                    {n.priority === 'Important' && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-semibold text-amber-700">Important</span>
                      </>
                    )}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                    {n.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{n.body}</p>
                </article>
              ))}
              {myNotices.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-xs text-slate-500">
                  No notices posted for your batch.
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {receiptPayment && (
        <ReceiptModal
          payment={receiptPayment}
          student={student}
          course={course}
          settings={data.settings}
          totalPaid={totalPaid}
          onClose={() => setReceiptPayment(null)}
        />
      )}

      {showIdCard && (
        <IdCardModal
          student={student}
          course={course}
          settings={data.settings}
          onClose={() => setShowIdCard(false)}
        />
      )}

      {showProspectus && course?.pdfUrl && (
        <ProspectusModal
          course={course}
          onClose={() => setShowProspectus(false)}
        />
      )}
    </div>
  );
}
