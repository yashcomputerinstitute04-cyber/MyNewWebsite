import { Printer, X } from 'lucide-react';
import { Course, FeePayment, InstituteSettings, Student } from '../types';
import { formatDate, formatINR } from '../store/useInstituteStore';
import { IMG_LOGO } from '../data/seedData';

interface ReceiptModalProps {
  payment: FeePayment;
  student: Student;
  course?: Course;
  settings: InstituteSettings;
  totalPaid: number;
  onClose: () => void;
}

export function ReceiptModal({
  payment,
  student,
  course,
  settings,
  totalPaid,
  onClose,
}: ReceiptModalProps) {
  const balanceDue = Math.max(0, student.totalFee - totalPaid);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-900">Fee Payment Receipt</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="printable-area p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3.5">
              <img
                src={IMG_LOGO}
                alt={`${settings.name} logo`}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-lg object-contain bg-white border border-slate-100 shrink-0"
              />
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                  {settings.name}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{settings.address}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {settings.phone} <span aria-hidden="true">·</span> {settings.email}
                </p>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-medium text-slate-500">Official Receipt</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {payment.receiptNo}
              </p>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                Issued {formatDate(payment.date)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">Received From</p>
              <p className="text-base font-semibold text-slate-900">{student.name}</p>
              <p className="font-mono text-xs text-slate-600 tabular-nums">
                Roll No: {student.rollNo}
              </p>
              <p className="text-xs text-slate-600">{student.phone}</p>
            </div>
            <div className="space-y-1 sm:text-right">
              <p className="text-xs font-medium text-slate-500">Program & Batch</p>
              <p className="text-sm font-semibold text-slate-900">
                {course?.title || 'Enrolled Course'}
              </p>
              <p className="text-xs text-slate-600">{student.batch}</p>
            </div>
          </div>

          <div className="mt-8 border-t border-b border-slate-200 py-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Description</span>
              <span>Amount</span>
            </div>
            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Tuition Fee Payment ({payment.mode})
                </p>
                {payment.remarks && (
                  <p className="mt-0.5 text-xs text-slate-500">{payment.remarks}</p>
                )}
              </div>
              <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                {formatINR(payment.amount)}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4 rounded-lg bg-slate-50 p-4 text-xs">
            <div>
              <p className="text-slate-500">Total Course Fee</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatINR(student.totalFee)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Total Paid to Date</p>
              <p className="mt-1 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                {formatINR(totalPaid)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Balance Remaining</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatINR(balanceDue)}
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-end justify-between border-t border-slate-200 pt-6 text-xs text-slate-500">
            <p>Computer-generated receipt. Thank you for learning with {settings.name}.</p>
            <div className="text-right">
              <div className="mb-1 h-px w-36 bg-slate-300" />
              <p className="font-medium text-slate-700">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface IdCardModalProps {
  student: Student;
  course?: Course;
  settings: InstituteSettings;
  onClose: () => void;
}

export function IdCardModal({ student, course, settings, onClose }: IdCardModalProps) {
  const initials = student.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">Student Identity Card</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Card
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ID card"
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="printable-area p-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-3.5 bg-[#0F172A] px-6 py-4 text-white">
              <img
                src={IMG_LOGO}
                alt={`${settings.name} logo`}
                referrerPolicy="no-referrer"
                className="h-12 w-12 rounded-lg bg-white p-0.5 object-contain shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-lg font-bold tracking-tight">{settings.name}</p>
                <p className="mt-0.5 text-xs text-slate-300">Student Identity Card · Academic Year 2026–27</p>
              </div>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-display text-xl font-bold text-slate-800 border border-slate-200">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-bold text-slate-900">
                    {student.name}
                  </p>
                  <p className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                    {student.rollNo}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">Status: {student.status}</p>
                </div>
              </div>

              <dl className="mt-6 space-y-3 border-t border-slate-100 pt-4 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Course</dt>
                  <dd className="text-right font-medium text-slate-900">{course?.title || '—'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Batch</dt>
                  <dd className="text-right font-medium text-slate-900">{student.batch}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Admission Date</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">{formatDate(student.admissionDate)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Phone</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">{student.phone}</dd>
                </div>
              </dl>

              <div className="mt-6 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                {settings.address} · {settings.phone}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
