import { useEffect, useState } from 'react';
import { ArrowUpRight, ExternalLink, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { ResolvedImage } from './ResolvedImage';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onOpenAdminProjects: () => void;
}

const CATEGORY_LABELS: Record<'all' | ProjectCategory, string> = {
  all: 'All',
  aerospace: 'Aerospace',
  aeromodelling: 'Aeromodelling',
  startup: 'Startup & Enterprise',
  team: 'Team Projects',
  experiment: 'Aerospace',
  innovation: 'Aerospace',
};

const FILTER_ORDER: ('all' | ProjectCategory)[] = [
  'all',
  'aerospace',
  'aeromodelling',
  'startup',
  'team',
];

export function ProjectsSection({ projects, onOpenAdminProjects }: ProjectsSectionProps) {
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!selectedProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const visibleProjects =
    filter === 'all' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-28 bg-[#070d1e]/60 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-sky-400">
              Projects & Experience
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Engineering Exploration & Entrepreneurial Exposure
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              A dedicated showcase for aerospace concepts, aeromodelling builds, startup experiences, and national team engineering competitions.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="mt-10 flex flex-wrap items-center gap-2"
        >
          {FILTER_ORDER.map((cat) => {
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
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        {visibleProjects.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-7">
            {visibleProjects.map((project) => (
              <article
                key={project.id}
                onClick={() => setSelectedProject(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedProject(project);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Inspect ${project.title}`}
                className="group skyverse-glass skyverse-glass-hover rounded-2xl overflow-hidden flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a1328]">
                  <ResolvedImage
                    src={project.imageUrl}
                    fileId={project.imageFileId}
                    alt={project.title}
                    fallbackTitle={project.title}
                    fallbackSubtitle={CATEGORY_LABELS[project.category]}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/85 via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    {/* Clean Unboxed Metadata */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-sky-400">
                      <span>{CATEGORY_LABELS[project.category]}</span>
                      {project.timeframe && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="font-mono tabular-nums text-slate-400">
                            {project.timeframe}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="mt-2.5 font-display text-2xl font-bold text-white group-hover:text-sky-200 transition-colors">
                      {project.title}
                    </h3>

                    {project.role && (
                      <p className="mt-1.5 text-sm font-medium text-slate-300">
                        {project.role}
                      </p>
                    )}

                    <p className="mt-3 text-sm text-slate-300/90 leading-relaxed line-clamp-3">
                      {project.summary}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs font-medium text-sky-300">
                    <span>Read full showcase</span>
                    <ArrowUpRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-10 skyverse-glass rounded-2xl p-10 text-center">
            <h3 className="font-display text-xl font-semibold text-white">
              Space Ready for {CATEGORY_LABELS[filter]}
            </h3>
            <p className="mt-2 text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
              No projects are listed in this category yet.
            </p>
            <button
              type="button"
              onClick={onOpenAdminProjects}
              className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 px-5 py-2.5 text-xs font-semibold text-sky-200 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Project in Owner Studio</span>
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen Editorial Project Lightbox Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060f]/88 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="relative my-auto max-w-3xl w-full overflow-hidden rounded-2xl border border-sky-200/15 bg-[#081022] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project detail"
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#050914]/80 border border-white/15 text-slate-200 hover:text-white hover:bg-[#0b152d] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="aspect-[16/9] w-full bg-[#0a1328] overflow-hidden">
                <ResolvedImage
                  src={selectedProject.imageUrl}
                  fileId={selectedProject.imageFileId}
                  alt={selectedProject.title}
                  fallbackTitle={selectedProject.title}
                  fallbackSubtitle={CATEGORY_LABELS[selectedProject.category]}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-7 sm:p-9 space-y-6">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-sky-400">
                    <span>{CATEGORY_LABELS[selectedProject.category]}</span>
                    {selectedProject.timeframe && (
                      <>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span className="font-mono tabular-nums text-slate-300">
                          {selectedProject.timeframe}
                        </span>
                      </>
                    )}
                  </div>
                  <h3
                    id="project-modal-title"
                    className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white"
                  >
                    {selectedProject.title}
                  </h3>
                  {selectedProject.role && (
                    <p className="mt-1.5 text-sm font-medium text-sky-200">
                      {selectedProject.role}
                    </p>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-medium text-slate-400">Overview</h4>
                  <p className="mt-2 text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
                    {selectedProject.summary}
                  </p>
                </div>

                {selectedProject.outcomes && (
                  <div className="pt-5 border-t border-white/[0.08]">
                    <h4 className="text-xs font-medium text-slate-400">Key Takeaways & Outcomes</h4>
                    <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                      {selectedProject.outcomes}
                    </p>
                  </div>
                )}

                <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08]">
                  {selectedProject.externalUrl ? (
                    <a
                      href={selectedProject.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
                    >
                      <span>View Reference Link</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <div />
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="min-h-[42px] rounded-lg border border-white/15 px-5 py-2 text-xs font-medium text-slate-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
