import { BENEFITS } from '../data/content'
import SectionHeading from './SectionHeading'

export default function Benefits() {
  return (
    <section id="benefits" className="w-full scroll-mt-20 border-t border-white/10 bg-navy-800/40 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Partner Benefits" title="Built for Growth in 2027" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {BENEFITS.map((b) => (
            <div key={b.title} className="glass-card flex gap-4 rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1 sm:block sm:p-6">
              <div className={`flex h-12 w-12 shrink-0 items-center sm:mb-5 justify-center rounded-xl border text-xl ${b.iconBox}`}>
                <i className={`fa-solid ${b.icon}`} />
              </div>
              <div>
                <h3 className="mb-1.5 font-display text-base font-bold text-white sm:mb-2 sm:text-lg">{b.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
