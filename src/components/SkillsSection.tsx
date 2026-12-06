import { useState } from 'react';
import { motion } from 'motion/react';
import type { SkillEntry, SkillsContent } from '../types/portfolio';

interface SkillsSectionProps {
  skills: SkillsContent;
}

type SkillTab = 'personal' | 'technical' | 'professional';

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [activeTab, setActiveTab] = useState<SkillTab>('personal');

  const tabs: { id: SkillTab; label: string; count: number; items: SkillEntry[]; subtitle: string }[] = [
    {
      id: 'personal',
      label: 'Personal Strengths',
      count: skills.personalStrengths.length,
      items: skills.personalStrengths,
      subtitle: 'Core human strengths shaping how I communicate, lead, collaborate, and grow.',
    },
    {
      id: 'technical',
      label: 'Technical Foundations',
      count: skills.technicalSkills.length,
      items: skills.technicalSkills,
      subtitle: 'Engineering disciplines and aerospace technology domains I am actively studying and exploring.',
    },
    {
      id: 'professional',
      label: 'Professional Capabilities',
      count: skills.professionalSkills.length,
      items: skills.professionalSkills,
      subtitle: 'Cross-functional skills bridging engineering curiosity with entrepreneurship and leadership.',
    },
  ];

  const currentTab = tabs.find((t) => t.id === activeTab) ?? tabs[0];

  return (
    <section id="skills" className="relative py-24 sm:py-28 border-t border-white/[0.06]">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-sky-400">Skills & Strengths</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Capabilities Grounded in Authenticity
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              {currentTab.subtitle}
            </p>
          </div>

          {/* Interactive Filter Segmented Control */}
          <div
            role="tablist"
            aria-label="Skill categories"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#081024] p-1.5 self-start lg:self-auto"
          >
            {tabs.map((tab) => {
              const isSelected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Skill Cards Grid — Zero Fake Percentages */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          {currentTab.items.map((skill, idx) => (
            <div
              key={skill.id || `${skill.name}-${idx}`}
              className="skyverse-glass skyverse-glass-hover rounded-2xl p-6 flex flex-col justify-between min-h-[168px]"
            >
              <div>
                <span className="font-mono text-xs tabular-nums text-sky-400/90">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-white">
                  {skill.name}
                </h3>
                <p className="mt-2.5 text-sm text-slate-300/90 leading-relaxed">
                  {skill.summary}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
