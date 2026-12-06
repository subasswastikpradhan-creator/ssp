import type { StoryContent } from '../types/portfolio';

interface StorySectionProps {
  story: StoryContent;
}

export function StorySection({ story }: StorySectionProps) {
  const chapters = [
    { index: '01', title: 'Who I Am', content: story.whoIAm },
    { index: '02', title: 'Educational Background', content: story.educationalBackground },
    { index: '03', title: 'Interests & Passions', content: story.passions },
    { index: '04', title: 'Personality & Mindset', content: story.mindset },
    { index: '05', title: 'Ambitions', content: story.ambitions },
    { index: '06', title: 'Vision for the Future', content: story.vision },
  ];

  return (
    <section id="story" className="relative py-24 sm:py-28 border-t border-white/[0.06]">
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider text-sky-400">My Story</p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
            Driven by Curiosity, Built for Higher Horizons
          </h2>
          <p className="mt-4 text-base text-slate-300 leading-relaxed">
            An authentic look at who I am, the engineering path I am charting, and the mindset guiding every step forward.
          </p>
        </div>

        {/* 6 Narrative Chapters in Clean Editorial 2-Column Rhythm */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {chapters.map((chapter) => (
            <article
              key={chapter.index}
              className="skyverse-glass skyverse-glass-hover rounded-2xl p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs tabular-nums text-sky-400">
                    {chapter.index}.
                  </span>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {chapter.title}
                  </h3>
                </div>
                <p className="mt-4 text-[15px] text-slate-300 leading-[1.72] tracking-[0.005em]">
                  {chapter.content}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Journey Timeline */}
        {story.timeline.length > 0 && (
          <div className="mt-20 pt-16 border-t border-white/[0.07]">
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-wider text-sky-400">Flight Path</p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Journey Timeline
              </h3>
            </div>

            <ol className="mt-10 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {story.timeline.map((milestone, idx) => (
                <li
                  key={milestone.id || `${milestone.title}-${idx}`}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 py-7 transition-colors hover:bg-white/[0.015] px-2 sm:px-4"
                >
                  <div className="md:col-span-3 flex items-baseline gap-3">
                    <span className="font-mono text-xs tabular-nums text-sky-400">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-medium text-slate-300">
                      {milestone.period}
                    </span>
                  </div>
                  <div className="md:col-span-9">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                      <h4 className="font-display text-lg font-semibold text-white">
                        {milestone.title}
                      </h4>
                      {milestone.subtitle && (
                        <>
                          <span aria-hidden="true" className="text-slate-600">·</span>
                          <span className="text-xs text-sky-300/90">{milestone.subtitle}</span>
                        </>
                      )}
                    </div>
                    <p className="mt-2 text-sm sm:text-[15px] text-slate-300/90 leading-relaxed max-w-3xl">
                      {milestone.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
