import { OFFER } from '../data/content'
import Countdown from './Countdown'

export default function Hero({ spotsLeft }) {
  const claimedPct = Math.min(100, Math.max(0, ((OFFER.totalSpots - spotsLeft) / OFFER.totalSpots) * 100))

  return (
    <section className="w-full px-4 pt-12 pb-16 sm:px-6 sm:pt-20 sm:pb-24 lg:px-8">
      <div className="mx-auto max-w-5xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-navy-800 px-4 py-1.5 shadow-md">
          <span className="text-xs font-bold tracking-wide text-gold-400 sm:text-sm">
            🎉 2026 → 2027 New Year Special Offer
          </span>
        </div>

        <h1 className="mb-5 font-display text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
          End 2026 Strong. Step Into 2027 as a
          <span className="gold-text-gradient mt-1 block">Credit Dost Franchise Partner.</span>
        </h1>

        <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          As we wrap up 2026 and step into 2027, one more opportunity knocks at the door again. Launch your own
          credit advisory franchise with pan-India digital tools.
        </p>

        <div className="glass-card mx-auto max-w-2xl rounded-3xl p-6 sm:p-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/15 px-3.5 py-1 text-xs font-bold tracking-wider text-red-300 uppercase">
            <i className="fa-solid fa-fire-flame-curved" />
            <span>First 100 Partners Only</span>
          </div>

          <h2 className="mb-6 font-display text-2xl font-extrabold text-white sm:text-4xl">
            Credit Dost Franchise at <span className="gold-text-gradient">₹1,000/-</span>
          </h2>

          <div className="mb-6 rounded-2xl border border-white/10 bg-navy-900/85 p-4 sm:p-5">
            <div className="mb-2.5 flex items-center justify-between text-sm font-semibold">
              <span className="flex items-center gap-2 text-slate-300">
                <i className="fa-solid fa-users text-gold-400" />
                <span className="sm:hidden">Slots Claimed</span>
                <span className="hidden sm:inline">Partner Slots Claimed</span>
              </span>
              <span className="text-gold-400">
                <span className="text-base font-extrabold text-white">{spotsLeft}</span> / {OFFER.totalSpots} Left
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full border border-white/10 bg-navy-800 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-500 transition-all duration-700"
                style={{ width: `${claimedPct}%` }}
              />
            </div>
          </div>

          <Countdown target={OFFER.countdownTarget} />

          <a
            href="#register"
            className="animate-pulse-gold inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gold-400 px-8 py-4 font-display text-base font-extrabold text-navy-900 transition-all hover:bg-gold-300 sm:w-auto sm:text-lg"
          >
            <span>Reserve Your ₹1,000/- Slot</span>
            <i className="fa-solid fa-arrow-right" />
          </a>
        </div>
      </div>
    </section>
  )
}
