import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowRight, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ASSET_PATHS } from '../data/defaultPortfolio';
import type { EducationContent, ProfileContent } from '../types/portfolio';
import { AerospaceCanvas } from './AerospaceCanvas';
import { ResolvedImage } from './ResolvedImage';

interface HeroSectionProps {
  profile: ProfileContent;
  education: EducationContent;
}

export function HeroSection({ profile, education }: HeroSectionProps) {
  const roles =
    profile.rotatingRoles.length > 0
      ? profile.rotatingRoles
      : ['Aeronautical Engineering Student'];
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    if (roles.length <= 1) return;
    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, [roles.length]);

  const currentRole = roles[roleIndex % roles.length];

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* Full-bleed stratospheric backdrop + measured dark contrast scrim */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img
          src={ASSET_PATHS.heroBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050914] via-[#050914]/85 to-[#050914]/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050914]/70 via-transparent to-[#050914]" />
        <AerospaceCanvas />
      </div>

      <div className="mx-auto w-full max-w-[1200px] px-6">
        {/* Split 2-column Hero (items-stretch for crisp visual balance) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Typographic Anchor */}
          <div className="lg:col-span-7 flex flex-col justify-center py-2">
            <p className="text-sm font-medium text-sky-400 tracking-wide">
              {profile.greeting}
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.5rem,4.6vw,4.1rem)] font-bold leading-[1.06] tracking-tight text-white text-balance">
              {profile.fullName}
            </h1>

            {/* Animated Rotating Role Headline */}
            <div className="mt-4 h-9 sm:h-10 overflow-hidden flex items-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentRole}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display text-lg sm:text-2xl font-semibold bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent"
                >
                  {currentRole}
                </motion.p>
              </AnimatePresence>
            </div>

            <p className="mt-5 font-display text-lg sm:text-xl font-medium text-slate-100 max-w-2xl leading-snug text-balance">
              &ldquo;{profile.heroHeadline}&rdquo;
            </p>

            <p className="mt-4 text-base text-slate-300/95 leading-[1.7] max-w-[62ch] tracking-[0.005em]">
              {profile.heroIntro}
            </p>

            {/* Primary & Secondary Action Row */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#story"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-6 py-3 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span>Explore My Journey</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#projects"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-sky-300/25 bg-[#0b152d]/80 hover:bg-[#112042] hover:border-sky-300/45 px-6 py-3 text-sm font-semibold text-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <span>View My Projects</span>
                <ArrowDownRight className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </a>

              <a
                href="#connect"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-sky-300 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Contact Me</span>
              </a>
            </div>
          </div>

          {/* Right Editorial Portrait Frame */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 min-h-[380px] sm:min-h-[440px] lg:min-h-[480px] overflow-hidden rounded-2xl border border-sky-200/15 bg-[#091227] shadow-2xl shadow-blue-950/40">
              <ResolvedImage
                src={
                  !profile.profileImageUrl ||
                  profile.profileImageUrl.includes('swastik_portrait_1796576901319.jpg')
                    ? ASSET_PATHS.portrait
                    : profile.profileImageUrl
                }
                fileId={profile.profileImageFileId}
                alt={`Portrait of ${profile.fullName}`}
                fallbackTitle={profile.fullName}
                fallbackSubtitle={education.field}
                className="h-full w-full object-cover object-[50%_55%]"
              />
              {/* Measured bottom caption scrim */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050914]/92 via-[#050914]/55 to-transparent p-6 pt-16">
                <p className="font-display text-base font-semibold text-white">
                  {profile.tagline}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300">
                  <span>{education.field}</span>
                  <span aria-hidden="true" className="text-sky-400">·</span>
                  <span>{education.institution}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Authentic Identity Ribbon below Hero Split */}
        <div className="mt-12 sm:mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-white/[0.08] pt-8">
          <div>
            <p className="text-xs text-slate-400">Academic Discipline</p>
            <p className="mt-1 font-display text-sm sm:text-base font-semibold text-white">
              {education.field}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Institution</p>
            <p className="mt-1 font-display text-sm sm:text-base font-semibold text-white">
              {education.institution}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Base</p>
            <p className="mt-1 font-display text-sm sm:text-base font-semibold text-white">
              {education.location}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Guiding Ethos</p>
            <p className="mt-1 font-display text-sm sm:text-base font-semibold text-sky-300">
              {profile.tagline}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
