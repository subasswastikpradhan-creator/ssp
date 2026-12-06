import { Download, ExternalLink, FileText, Lock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProfileContent, UploadedFileRecord } from '../types/portfolio';

interface CvModalProps {
  open: boolean;
  loading: boolean;
  profile: ProfileContent;
  cvFile: UploadedFileRecord | null;
  onClose: () => void;
  onOpenAdmin: () => void;
}

export function CvModal({
  open,
  loading,
  profile,
  cvFile,
  onClose,
  onOpenAdmin,
}: CvModalProps) {
  const hasUploadedCv = Boolean(cvFile?.dataUrl);
  const hasExternalCv = Boolean(profile.cvUrl);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060f]/88 backdrop-blur-md p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cv-modal-title"
            className="w-full max-w-2xl rounded-2xl border border-sky-200/15 bg-[#081022] p-7 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="cv-modal-title" className="font-display text-xl font-bold text-white">
                    Curriculum Vitae
                  </h3>
                  <p className="text-xs text-slate-400">{profile.fullName}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close CV dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loading ? (
              <div className="rounded-xl border border-white/10 bg-[#050914] p-10 text-center text-sm text-slate-300">
                Retrieving CV document...
              </div>
            ) : hasUploadedCv && cvFile ? (
              <div className="space-y-4">
                {cvFile.mimeType === 'application/pdf' && (
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050914]">
                    <iframe
                      src={cvFile.dataUrl}
                      title={`${profile.fullName} CV`}
                      className="h-[380px] w-full"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-slate-400">{cvFile.fileName}</p>
                  <a
                    href={cvFile.dataUrl}
                    download={cvFile.fileName || 'Swastik_Subas_Pradhan_CV.pdf'}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            ) : hasExternalCv ? (
              <div className="space-y-5">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Swastik&apos;s latest Curriculum Vitae is hosted externally and ready to view or download.
                </p>
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  <span>Open CV Document</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="text-sm text-slate-300 leading-relaxed">
                  Swastik has not attached a public CV PDF yet. You can reach out directly via the Digital Connect section to request his latest resume, or upload a CV anytime through Owner Studio.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#connect"
                    onClick={onClose}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    Request via Contact
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin();
                    }}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] px-4 py-2 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                  >
                    <Lock className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    <span>Upload CV in Owner Studio</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
