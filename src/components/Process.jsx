import { STEPS } from '../data/content'
import SectionHeading from './SectionHeading'

export default function Process() {
  return (
    <section id="process" className="w-full scroll-mt-20 border-t border-white/10 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="How it works" title="3-Step Onboarding Process" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <div key={s.title} className="glass-card flex items-start gap-4 rounded-2xl p-5 text-left md:block md:p-7 md:text-center">
              <div className="flex h-11 w-11 shrink-0 items-center text-lg md:mx-auto md:mb-5 md:h-14 md:w-14 md:text-xl justify-center rounded-full bg-gold-400 font-display font-extrabold text-navy-900 shadow-lg shadow-amber-500/20">
                {i + 1}
              </div>
              <div>
                <h3 className="mb-1.5 font-display text-lg font-bold text-white md:mb-2 md:text-xl">{s.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
