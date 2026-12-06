import { Lock } from 'lucide-react';
import type { ConnectContent, ProfileContent } from '../types/portfolio';

interface FooterProps {
  profile: ProfileContent;
  connect: ConnectContent;
  onDownloadCv: () => void;
  onOpenAdmin: () => void;
}

export function Footer({ profile, connect, onDownloadCv, onOpenAdmin }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.08] bg-[#040712] py-14">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/[0.07]">
          <div className="md:col-span-5">
            <a
              href="#home"
              className="font-display text-lg font-bold tracking-tight text-white hover:text-sky-300 transition-colors"
            >
              {profile.brandName}
            </a>
            <p className="mt-2.5 text-sm text-slate-300 max-w-sm leading-relaxed">
              {profile.tagline}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              {profile.fullName} · GIET University, Gunupur, Odisha, India
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-medium text-slate-400">Explore</p>
            <div className="mt-3 grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-300">
              <a href="#story" className="hover:text-white transition-colors">My Story</a>
              <a href="#education" className="hover:text-white transition-colors">Education</a>
              <a href="#skills" className="hover:text-white transition-colors">Skills</a>
              <a href="#projects" className="hover:text-white transition-colors">Projects</a>
              <a href="#interests" className="hover:text-white transition-colors">Interests</a>
              <a href="#connect" className="hover:text-white transition-colors">Digital Connect</a>
              <button
                type="button"
                onClick={onDownloadCv}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Download CV
              </button>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-medium text-slate-400">Connect</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-slate-300">
              {connect.linkedinUrl && (
                <a
                  href={connect.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {connect.instagramUrl && (
                <a
                  href={connect.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              )}
              {connect.twitterUrl && (
                <a
                  href={connect.twitterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  X (Twitter)
                </a>
              )}
              {connect.threadsUrl && (
                <a
                  href={connect.threadsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Threads
                </a>
              )}
              {connect.personalProfileUrl && (
                <a
                  href={connect.personalProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Personal Profile
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {year} {profile.fullName}. {profile.brandName}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <Lock className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
            <span>Owner Studio</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
