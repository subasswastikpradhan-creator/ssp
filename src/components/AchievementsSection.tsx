import { useEffect, useState } from 'react';
import { Award, Download, ExternalLink, FileText, Image as ImageIcon, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { fetchUploadedFile } from '../lib/portfolioService';
import type { CertificateCategory, CertificateItem, UploadedFileRecord } from '../types/portfolio';
import { ResolvedImage } from './ResolvedImage';

interface AchievementsSectionProps {
  certificates: CertificateItem[];
  onOpenAdminCertificates: () => void;
}

const CERT_CATEGORIES: Record<'all' | CertificateCategory, string> = {
  all: 'All',
  certificate: 'Certificates',
  academic: 'Academic',
  competition: 'Competitions',
  workshop: 'Workshops',
  technical: 'Technical Events',
  leadership: 'Leadership',
};

const GALLERY_PILLARS: { category: CertificateCategory; title: string; summary: string }[] = [
  {
    category: 'certificate',
    title: 'Certificates',
    summary: 'Verified technical courses, aviation seminars, and specialization credentials.',
  },
  {
    category: 'academic',
    title: 'Academic Achievements',
    summary: 'University recognitions, departmental honors, and scholarly milestones.',
  },
  {
    category: 'competition',
    title: 'Competition Participation',
    summary: 'Aeromodelling, engineering design, and inter-university challenge records.',
  },
  {
    category: 'workshop',
    title: 'Workshops',
    summary: 'Hands-on training sessions, CAD/aerospace labs, and practical bootcamps.',
  },
  {
    category: 'technical',
    title: 'Technical Events',
    summary: 'Symposiums, innovation expos, hackathons, and aviation forums.',
  },
  {
    category: 'leadership',
    title: 'Leadership Experiences',
    summary: 'Team coordination, student organization roles, and community initiatives.',
  },
];

export function AchievementsSection({
  certificates,
  onOpenAdminCertificates,
}: AchievementsSectionProps) {
  const [filter, setFilter] = useState<'all' | CertificateCategory>('all');
  const [activeCert, setActiveCert] = useState<CertificateItem | null>(null);
  const [activeFile, setActiveFile] = useState<UploadedFileRecord | null>(null);
  const [loadingFile, setLoadingFile] = useState(false);

  useEffect(() => {
    if (!activeCert) {
      setActiveFile(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null);
    };
    window.addEventListener('keydown', onKeyDown);

    let mounted = true;
    if (activeCert.fileId) {
      setLoadingFile(true);
      fetchUploadedFile(activeCert.fileId)
        .then((rec) => {
          if (mounted) setActiveFile(rec);
        })
        .catch(() => {
          if (mounted) setActiveFile(null);
        })
        .finally(() => {
          if (mounted) setLoadingFile(false);
        });
    } else {
      setActiveFile(null);
    }

    return () => {
      mounted = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeCert]);

  const filtered =
    filter === 'all' ? certificates : certificates.filter((c) => c.category === filter);

  return (
    <section id="achievements" className="relative py-24 sm:py-28 border-t border-white/[0.06]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-sky-400">
              Achievements & Certifications
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Credentials, Competitions & Leadership Gallery
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              A verified archive for certificates, competition credentials, workshops, technical events, and leadership milestones — supporting direct image and PDF uploads.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAdminCertificates}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-200 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Upload Certificate or PDF</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter achievements"
          className="mt-10 flex flex-wrap items-center gap-2"
        >
          {(Object.keys(CERT_CATEGORIES) as ('all' | CertificateCategory)[]).map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(cat)}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'border border-white/10 bg-[#0b142a]/80 text-slate-300 hover:text-white hover:border-sky-400/30'
                }`}
              >
                {CERT_CATEGORIES[cat]}
              </button>
            );
          })}
        </div>

        {/* Uploaded Certificates Grid OR Curated Category Showcase (Zero Fabricated Claims) */}
        {filtered.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cert) => (
              <article
                key={cert.id}
                onClick={() => setActiveCert(cert)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveCert(cert);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View ${cert.title}`}
                className="group skyverse-glass skyverse-glass-hover rounded-2xl overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <div className="relative aspect-[16/10] w-full bg-[#091227] overflow-hidden border-b border-white/[0.06]">
                  {cert.fileType === 'image' && cert.fileId ? (
                    <ResolvedImage
                      fileId={cert.fileId}
                      alt={cert.title}
                      fallbackTitle={cert.title}
                      fallbackSubtitle={cert.issuer}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0c1836] via-[#091227] to-[#060b19]">
                      {cert.fileType === 'pdf' ? (
                        <FileText className="h-9 w-9 text-sky-400" aria-hidden="true" />
                      ) : (
                        <Award className="h-9 w-9 text-sky-400" aria-hidden="true" />
                      )}
                      <p className="mt-3 text-xs font-medium text-sky-300">
                        {cert.fileType === 'pdf' ? 'PDF Document Attached' : CERT_CATEGORIES[cert.category]}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-sky-400">
                      <span>{CERT_CATEGORIES[cert.category]}</span>
                      {cert.dateLabel && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="font-mono tabular-nums text-slate-400">
                            {cert.dateLabel}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-white group-hover:text-sky-200 transition-colors">
                      {cert.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">{cert.issuer}</p>
                    {cert.description && (
                      <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
                        {cert.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs text-sky-300">
                    <span>
                      {cert.fileType === 'pdf'
                        ? 'Open PDF Credential'
                        : cert.fileType === 'image'
                          ? 'Inspect Certificate'
                          : 'View Details'}
                    </span>
                    {cert.fileType === 'pdf' ? (
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {GALLERY_PILLARS.filter((p) => filter === 'all' || p.category === filter).map(
                (pillar, idx) => (
                  <div
                    key={pillar.category}
                    className="skyverse-glass rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono text-xs tabular-nums text-sky-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-2.5 font-display text-lg font-semibold text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-300/90 leading-relaxed">
                        {pillar.summary}
                      </p>
                    </div>
                    <p className="mt-5 text-xs text-slate-400">
                      Ready for authentic uploads via Owner Studio
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* Certificate / PDF Preview Modal */}
      <AnimatePresence>
        {activeCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCert(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060f]/90 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="cert-modal-title"
              className="relative my-auto max-w-3xl w-full overflow-hidden rounded-2xl border border-sky-200/15 bg-[#081022] shadow-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-sky-400">
                    <span>{CERT_CATEGORIES[activeCert.category]}</span>
                    {activeCert.dateLabel && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {activeCert.dateLabel}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 id="cert-modal-title" className="mt-2 font-display text-2xl font-bold text-white">
                    {activeCert.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">{activeCert.issuer}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  aria-label="Close certificate preview"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-slate-200 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {loadingFile && (
                <div className="rounded-xl border border-white/10 bg-[#050914] p-10 text-center text-sm text-slate-300">
                  Loading attached document...
                </div>
              )}

              {!loadingFile && activeFile && activeCert.fileType === 'image' && (
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050914]">
                  <img
                    src={activeFile.dataUrl}
                    alt={activeCert.title}
                    referrerPolicy="no-referrer"
                    className="max-h-[460px] w-full object-contain"
                  />
                </div>
              )}

              {!loadingFile && activeFile && activeCert.fileType === 'pdf' && (
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050914]">
                  <iframe
                    src={activeFile.dataUrl}
                    title={activeCert.title}
                    className="h-[440px] w-full"
                  />
                </div>
              )}

              {activeCert.description && (
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeCert.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-3">
                  {activeFile && (
                    <a
                      href={activeFile.dataUrl}
                      download={activeFile.fileName || `${activeCert.title}.pdf`}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white transition-colors"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download Attachment</span>
                    </a>
                  )}
                  {activeCert.credentialUrl && (
                    <a
                      href={activeCert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-200 transition-colors"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCert(null)}
                  className="min-h-[42px] rounded-lg border border-white/15 px-5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.06] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
