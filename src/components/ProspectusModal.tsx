import { useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  FileText,
  Printer,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Course } from '../types';
import {
  downloadProspectusPdf,
  getProspectusFilename,
  getProspectusPreviewUrl,
} from '../utils/prospectus';

interface ProspectusModalProps {
  course: Course;
  onClose: () => void;
  onInquire?: (courseId: string) => void;
}

export function ProspectusModal({ course, onClose, onInquire }: ProspectusModalProps) {
  const [zoom, setZoom] = useState(100);
  const [imgFailed, setImgFailed] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  if (!course.pdfUrl) return null;

  const previewUrl = getProspectusPreviewUrl(course.pdfUrl);
  const filename = getProspectusFilename(course.code, course.title);
  const useImagePreview = Boolean(previewUrl) && !imgFailed;

  const handleDownload = async () => {
    if (!course.pdfUrl || downloadState === 'loading') return;
    setDownloadState('loading');
    const result = await downloadProspectusPdf(course.pdfUrl, filename);
    if (result.ok) {
      setDownloadState('done');
      window.setTimeout(() => setDownloadState('idle'), 2500);
    } else {
      setDownloadState('error');
      window.setTimeout(() => setDownloadState('idle'), 4000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-2 backdrop-blur-xs sm:p-5">
      <div className="flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm font-semibold text-slate-900 sm:text-base">
                {course.title}
              </h3>
              <p className="text-xs text-slate-500">
                <span className="font-mono tabular-nums">{course.code}</span>
                <span aria-hidden="true"> · </span>
                <span>Official Course Prospectus</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {useImagePreview && (
              <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 md:inline-flex">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(60, z - 20))}
                  aria-label="Zoom out"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[44px] text-center font-mono text-[11px] font-medium text-slate-700 tabular-nums">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(200, z + 20))}
                  aria-label="Zoom in"
                  className="rounded-md p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                {zoom !== 100 && (
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    aria-label="Reset zoom"
                    className="rounded-md p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloadState === 'loading'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                downloadState === 'done'
                  ? 'bg-emerald-700 hover:bg-emerald-800'
                  : downloadState === 'error'
                  ? 'bg-red-700 hover:bg-red-800'
                  : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
              }`}
            >
              {downloadState === 'done' ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Downloaded
                </>
              ) : downloadState === 'loading' ? (
                <>
                  <Download className="h-3.5 w-3.5 animate-pulse" />
                  Preparing...
                </>
              ) : downloadState === 'error' ? (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Retry Download
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </>
              )}
            </button>

            {useImagePreview && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print / Save PDF</span>
              </button>
            )}

            <a
              href={course.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open PDF</span>
            </a>

            {onInquire && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInquire(course.id);
                }}
                className="hidden rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 lg:inline-flex cursor-pointer"
              >
                Inquire
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close prospectus viewer"
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Rendered Prospectus Viewport */}
        <div className="relative flex-1 overflow-auto bg-slate-200/80 p-3 sm:p-6">
          {useImagePreview ? (
            <div className="printable-area mx-auto flex justify-center">
              <img
                src={previewUrl!}
                alt={`${course.title} official prospectus`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{ width: `${zoom}%`, maxWidth: zoom > 100 ? 'none' : '820px' }}
                className="h-auto rounded-lg border border-slate-300 bg-white shadow-md transition-all duration-150"
              />
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-6 text-center">
              <iframe
                src={course.pdfUrl}
                title={`${course.title} Prospectus`}
                className="h-full w-full rounded-lg border border-slate-200"
              />
              <p className="mt-3 text-xs text-slate-500">
                If this PDF preview does not load inside your browser frame, click{' '}
                <button
                  type="button"
                  onClick={handleDownload}
                  className="font-medium text-[#1D4ED8] underline cursor-pointer"
                >
                  Download PDF
                </button>{' '}
                or{' '}
                <a
                  href={course.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#1D4ED8] underline"
                >
                  Open PDF in a new tab
                </a>
                .
              </p>
            </div>
          )}
        </div>

        {/* Footer Strip */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-600 sm:px-6">
          <p className="truncate">
            Use <span className="font-medium text-slate-900">Download PDF</span> for the original PDF file, or <span className="font-medium text-slate-900">Print / Save PDF</span> if your browser restricts direct downloads.
          </p>
          <span className="font-mono text-[11px] text-slate-500 whitespace-nowrap">
            {course.duration}
          </span>
        </div>
      </div>
    </div>
  );
}
