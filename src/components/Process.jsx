import { STEPS } from '../data/content'
import SectionHeading from './SectionHeading'

export default function Process() {
  return (
    <section id="process" className="w-full scroll-mt-20 border-t border-white/10 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="How it works" title="3-Step Onboarding Process" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div key={s.title} className="glass-card rounded-2xl p-7 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-gold-400 font-display text-xl font-extrabold text-navy-900 shadow-lg shadow-amber-500/20">
                {i + 1}
              </div>
              <h3 className="mb-2 font-display text-xl font-bold text-white">{s.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
