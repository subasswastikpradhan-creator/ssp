import { GraduationCap, MapPin } from 'lucide-react';
import type { EducationContent } from '../types/portfolio';

interface EducationSectionProps {
  education: EducationContent;
}

export function EducationSection({ education }: EducationSectionProps) {
  return (
    <section
      id="education"
      className="relative py-24 sm:py-28 bg-[#070d1e]/60 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Header Column */}
          <div className="lg:col-span-4">
            <p className="text-xs font-medium tracking-wider text-sky-400">Education</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Academic Foundation in Flight & Engineering
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
              Building core aeronautical engineering discipline through rigorous study, flight fundamentals, and continuous exploration.
            </p>
          </div>

          {/* Right Primary Education Card (Single-Elevation Depth) */}
          <div className="lg:col-span-8">
            <div className="skyverse-glass rounded-2xl p-8 sm:p-10">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-7 border-b border-white/[0.08]">
                <div>
                  <div className="flex items-center gap-2.5 text-sky-400">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                    <span className="text-sm font-medium">{education.field}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">
                    {education.institution}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
                    <MapPin className="h-4 w-4 text-sky-400/80" aria-hidden="true" />
                    <span>{education.location}</span>
                  </div>
                </div>

                {education.academicYear && (
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-slate-400">Academic Timeline</p>
                    <p className="mt-1 font-mono text-sm tabular-nums text-sky-300">
                      {education.academicYear}
                    </p>
                  </div>
                )}
              </div>

              {/* Clean Structured Details Grid (No Nested Cards) */}
              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <p className="text-xs font-medium text-slate-400">Program</p>
                  <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-100">
                    {education.degree || education.field}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">Academic Standing / Grades</p>
                  <p className="mt-1.5 text-sm sm:text-base text-slate-200">
                    {education.grades || 'Available upon request'}
                  </p>
                </div>
              </div>

              {education.coursework && (
                <div className="mt-8 pt-7 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-slate-400">Key Focus & Coursework</p>
                  <p className="mt-2 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                    {education.coursework}
                  </p>
                </div>
              )}

              {education.highlights && (
                <div className="mt-7 pt-7 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-slate-400">Engagement & Growth</p>
                  <p className="mt-2 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                    {education.highlights}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
