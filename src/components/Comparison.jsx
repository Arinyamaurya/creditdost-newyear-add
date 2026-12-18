import { COMPARISON_ROWS, COMPETITORS, CONTACT } from '../data/content'
import SectionHeading from './SectionHeading'

function ComparisonRow({ row, index }) {
  const even = index % 2 === 0
  return (
    <div className="grid grid-cols-1 items-stretch md:grid-cols-2">
      <div className={`flex items-center justify-between gap-4 px-5 py-4 sm:px-7 ${even ? 'bg-white' : 'bg-slate-50'}`}>
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-brand text-sm text-white">
            <i className="fa-solid fa-check" />
          </span>
          <div>
            <h4 className="font-display text-sm leading-snug font-bold text-slate-900 sm:text-base">{row.title}</h4>
            <p className="mt-0.5 text-xs font-medium text-emerald-brand sm:text-sm">{row.note}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-red-700 md:hidden">
              <i className="fa-solid fa-circle-xmark" /> Others: {row.otherNote}
            </p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-extrabold tracking-wide ${row.badge.className}`}>
          {row.badge.text}
        </span>
      </div>
      <div
        className={`hidden items-center gap-3.5 border-slate-300/80 px-5 py-4 sm:px-7 md:flex md:border-l ${even ? 'bg-[#e5e7eb]' : 'bg-[#dde1e6]'}`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-700 text-xs text-white">
          <i className="fa-solid fa-xmark" />
        </span>
        <div>
          <h4 className="font-display text-sm leading-snug font-semibold text-slate-800">{row.other}</h4>
          <p className="text-xs font-bold text-red-700 sm:text-sm">{row.otherNote}</p>
        </div>
      </div>
    </div>
  )
}

export default function Comparison() {
  return (
    <section id="comparison" className="w-full scroll-mt-20 border-t border-white/10 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <SectionHeading
          eyebrow="Comparison Chart"
          title="See what you get with Credit Dost, and what you don't get elsewhere."
          className="text-2xl sm:text-4xl"
        />

        <div className="overflow-hidden rounded-3xl border-2 border-gold-400 bg-white shadow-2xl shadow-amber-500/15">
          <div className="relative grid grid-cols-1 items-stretch md:grid-cols-2">
            <div className="flex flex-col justify-center bg-emerald-brand px-6 py-5 text-white sm:px-8 md:py-6">
              <span className="mb-1 block text-xs font-bold tracking-[0.18em] text-emerald-100 uppercase">
                What you get with
              </span>
              <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Credit Dost</h3>
            </div>

            <div className="absolute top-1/2 left-1/2 z-20 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-gold-400 bg-navy-900 shadow-xl md:flex">
              <span className="font-display text-sm font-extrabold text-gold-400">VS</span>
            </div>

            <div className="flex flex-col justify-center border-t border-white/15 bg-[#4b5563] px-6 py-4 text-white sm:px-8 md:border-t-0 md:border-l md:py-6">
              <span className="mb-1.5 block text-xs font-bold tracking-[0.18em] text-slate-300 uppercase">
                <span className="md:hidden">Compared with: </span>
                <span className="hidden md:inline">Other companies</span>
              </span>
              <p className="font-display text-xs leading-snug font-bold text-white sm:text-base">
                {COMPETITORS.join(' • ')}
                <span className="mt-1 block text-xs font-medium text-slate-200 italic sm:text-sm">
                  and all other companies
                </span>
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-200">
            {COMPARISON_ROWS.map((row, i) => (
              <ComparisonRow key={row.title} row={row} index={i} />
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-6 rounded-2xl bg-gold-400 p-6 text-navy-900 shadow-2xl shadow-amber-500/20 sm:p-8 md:flex-row">
          <div className="text-center md:text-left">
            <h3 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Become a Credit Dost Partner Today
            </h3>
            <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-bold sm:text-base md:justify-start">
              <span>
                Call / WhatsApp:{' '}
                <a href={CONTACT.phoneHref} className="underline hover:opacity-80">
                  {CONTACT.phoneShort}
                </a>
              </span>
              <span className="hidden opacity-50 sm:inline">|</span>
              <a href={CONTACT.website} target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">
                {CONTACT.websiteLabel}
              </a>
            </p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
          <a
            href={CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 font-display text-base font-bold text-white shadow-xl transition-opacity hover:opacity-90 md:hidden"
          >
            <i className="fa-brands fa-whatsapp text-lg" /> WhatsApp Us
          </a>
          <a
            href="#register"
            className="inline-flex justify-center shrink-0 items-center gap-2 rounded-full bg-navy-900 px-8 py-4 font-display text-base font-bold text-white shadow-xl transition-colors hover:bg-navy-800"
          >
            Join Now →
          </a>
          </div>
        </div>
      </div>
    </section>
  )
}
