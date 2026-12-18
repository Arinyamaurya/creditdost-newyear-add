import { CONTACT } from '../data/content'

/** Shown instead of the form once this visitor has paid. */
export default function BookedPanel({ booking }) {
  return (
    <section id="register" className="w-full scroll-mt-20 border-t border-white/10 bg-navy-800/40 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="glass-card relative overflow-hidden rounded-3xl p-6 text-center sm:p-10">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-emerald-brand" />
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-brand bg-emerald-brand/30 text-3xl text-emerald-300">
            <i className="fa-solid fa-check" />
          </div>
          <h2 className="mb-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Your slot is booked{booking.firstName ? `, ` : '!'}
            {booking.firstName && <span className="text-gold-400">{booking.firstName}!</span>}
          </h2>
          <p className="mb-6 text-sm leading-relaxed text-slate-300 sm:text-base">
            Your <strong className="text-white">₹1,000 Credit Dost franchise</strong> payment is confirmed. Our team will
            contact you shortly to complete your onboarding.
          </p>
          <div className="mx-auto mb-7 inline-block rounded-xl border border-white/10 bg-navy-900 px-5 py-3 text-sm text-slate-300">
            Reference ID: <strong className="ml-1 font-mono text-gold-400">{booking.refId}</strong>
          </div>
          <div className="flex flex-col items-center justify-center gap-3 text-sm text-slate-400 sm:flex-row">
            <span>Questions? Reach us:</span>
            <div className="flex gap-3">
              <a
                href={CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/50 px-4 py-2 font-semibold text-[#25D366] transition-colors hover:bg-[#25D366] hover:text-white"
              >
                <i className="fa-brands fa-whatsapp" /> WhatsApp
              </a>
              <a
                href={CONTACT.phoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-semibold text-slate-200 transition-colors hover:border-gold-400 hover:text-gold-400"
              >
                <i className="fa-solid fa-phone text-xs" /> Call Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
