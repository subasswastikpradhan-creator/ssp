import { ASSET_PATHS, INTERESTS_LIST } from '../data/defaultPortfolio';

export function InterestsSection() {
  return (
    <section
      id="interests"
      className="relative py-24 sm:py-28 border-t border-white/[0.06]"
    >
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Atmospheric Aviation Horizon Feature Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-sky-200/15 bg-[#081024] mb-12">
          <div className="relative h-64 sm:h-72 w-full">
            <img
              src={ASSET_PATHS.aviationHorizon}
              alt="Swept aircraft wing flying above twilight clouds into the stratosphere"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050914]/95 via-[#050914]/70 to-[#050914]/25" />
            <div className="absolute inset-0 flex flex-col justify-end p-7 sm:p-10 max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-sky-400">My Interests</p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
                Worlds That Fuel My Curiosity
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-200 leading-relaxed">
                From the physics of flight and aircraft systems to entrepreneurship, leadership, and continuous personal growth.
              </p>
            </div>
          </div>
        </div>

        {/* 8 Interactive Interest Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {INTERESTS_LIST.map((interest, idx) => (
            <article
              key={interest.id}
              className="skyverse-glass skyverse-glass-hover rounded-2xl p-6 flex flex-col justify-between min-h-[184px]"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-sky-400 font-medium">{interest.focus}</span>
                  <span className="font-mono tabular-nums text-slate-500">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  {interest.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-300/90 leading-relaxed">
                  {interest.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
