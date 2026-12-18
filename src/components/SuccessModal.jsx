import { useEffect } from 'react'

export default function SuccessModal({ data, onClose }) {
  useEffect(() => {
    if (!data) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [data, onClose])

  if (!data) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-title"
    >
      <div className="glass-card w-full max-w-md rounded-3xl border border-gold-400/50 p-7 text-center sm:p-8">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-brand bg-emerald-brand/30 text-3xl text-emerald-300">
          <i className="fa-solid fa-check" />
        </div>
        <span className="mb-2 inline-block rounded-full bg-gold-400/20 px-3 py-1 text-[11px] font-bold tracking-widest text-gold-400 uppercase">
          Congratulations!
        </span>
        <h3 id="success-title" className="mb-2 font-display text-2xl font-extrabold text-white">
          Slot Reserved, <span className="text-gold-400">{data.firstName}</span>!
        </h3>
        <p className="mb-5 text-sm leading-relaxed text-slate-300">
          Your application for the <strong className="text-white">Credit Dost Franchise at ₹1,000/-</strong> has been
          received and your ₹1,000 payment is confirmed. Our team will contact you shortly.
        </p>
        <div className="mb-6 rounded-xl border border-white/10 bg-navy-900 p-3.5 text-xs text-slate-300">
          Reference ID: <strong className="ml-1 font-mono text-gold-400">{data.refId}</strong>
        </div>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="w-full rounded-xl bg-gold-400 py-3.5 font-extrabold text-navy-900 transition-colors hover:bg-gold-300"
        >
          Done
        </button>
      </div>
    </div>
  )
}
