import { useState } from 'react'
import { CONTACT } from '../data/content'
import { clearDraft, loadDraft, saveDraft } from '../lib/payment'

const FIELDS = [
  { id: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g., Rahul Sharma', autoComplete: 'name' },
  { id: 'phone', label: 'Mobile Number', type: 'tel', placeholder: '10-digit Indian mobile number', maxLength: 10, autoComplete: 'tel-national', inputMode: 'numeric' },
  { id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email', inputMode: 'email' },
  { id: 'city', label: 'City / State', type: 'text', placeholder: 'e.g., Faridabad, Haryana', autoComplete: 'address-level2' },
]

const EMPTY = { fullName: '', phone: '', email: '', city: '' }

function validate(values) {
  const errors = {}
  if (values.fullName.trim().length < 3) errors.fullName = 'Please enter your full name.'
  if (!/^[6-9]\d{9}$/.test(values.phone.trim())) errors.phone = 'Please enter a valid 10-digit Indian mobile number.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Please enter a valid email address.'
  if (values.city.trim().length < 2) errors.city = 'Please enter your city and state.'
  return errors
}

/**
 * Registration form. `onSubmit(values)` is called with trimmed values once valid.
 * Hook it up to your backend / CRM inside App.jsx.
 */
export default function RegisterForm({ onSubmit, fee = 1000 }) {
  // Details saved from an earlier attempt that was not paid (see lib/payment.js).
  const [draft] = useState(loadDraft)
  const [values, setValues] = useState(draft ?? EMPTY)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [payError, setPayError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: name === 'phone' ? value.replace(/\D/g, '') : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    const errs = validate(values)
    setErrors(errs)
    setPayError('')
    if (Object.keys(errs).length) return
    const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]))
    saveDraft(trimmed) // kept until the payment succeeds
    setSubmitting(true)
    try {
      await onSubmit(trimmed)
      clearDraft()
      setValues(EMPTY)
    } catch (err) {
      // Keep the entered details so the user can simply retry.
      setPayError(err.cancelled ? 'Payment was cancelled. Your details are saved - tap the button to try again.' : err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="register" className="w-full scroll-mt-20 border-t border-white/10 bg-navy-800/40 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="absolute top-0 right-0 left-0 h-1.5 bg-gold-400" />

          <div className="mb-8 text-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/15 px-3 py-1 text-xs font-bold tracking-wider text-gold-400 uppercase">
              <i className="fa-solid fa-lock" /> Limited-Time Offer
            </span>
            <h2 className="mb-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              Register for ₹1,000/- Franchise
            </h2>
            <p className="text-sm text-slate-400 sm:text-base">
              Fill out the form below to reserve your founding partner spot for 2027.
            </p>
          </div>

          {draft && draft.phone && (
            <p className="mb-5 rounded-xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-center text-sm text-gold-300">
              <i className="fa-solid fa-circle-info mr-1.5" /> Welcome back - we kept your details. Check them and tap the
              button to complete your payment.
            </p>
          )}

          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {FIELDS.map(({ id, label, ...rest }) => (
                <div key={id}>
                  <label htmlFor={id} className="mb-2 block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                    {label} <span className="text-gold-400">*</span>
                  </label>
                  <input
                    id={id}
                    name={id}
                    required
                    value={values[id]}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors[id])}
                    aria-describedby={errors[id] ? `err-${id}` : undefined}
                    className={`w-full rounded-xl border bg-navy-900 px-4 py-3.5 text-white placeholder-slate-500 transition-all focus:border-gold-400 focus:ring-2 focus:ring-gold-400/20 focus:outline-none ${errors[id] ? 'border-red-400' : 'border-white/15'}`}
                    {...rest}
                  />
                  {errors[id] && (
                    <p id={`err-${id}`} className="mt-1.5 text-xs text-red-400">
                      {errors[id]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {payError && (
              <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {payError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full disabled:cursor-not-allowed disabled:opacity-60 items-center justify-center gap-2.5 rounded-2xl bg-gold-400 px-6 py-4 font-display text-base font-extrabold text-navy-900 shadow-xl shadow-amber-500/20 transition-all hover:bg-gold-300 sm:text-lg"
            >
              {submitting ? 'Opening secure payment…' : `Pay ₹${fee.toLocaleString('en-IN')} & Reserve My Slot →`}
            </button>
            <p className="-mt-2 text-center text-xs text-slate-500">
              <i className="fa-solid fa-shield-halved mr-1" /> Secure payment via Razorpay (UPI, cards, net banking)
            </p>

            <div className="flex flex-col items-center justify-center gap-3 pt-1 text-sm text-slate-400 sm:flex-row">
              <span>Prefer to talk first?</span>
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
          </form>
        </div>
      </div>
    </section>
  )
}
