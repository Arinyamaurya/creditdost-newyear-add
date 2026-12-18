const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'

let scriptPromise
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = CHECKOUT_SRC
    s.onload = resolve
    s.onerror = () => {
      scriptPromise = undefined
      reject(new Error('Could not load the payment window. Check your connection and try again.'))
    }
    document.body.appendChild(s)
  })
  return scriptPromise
}

async function api(path, options) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options?.body && JSON.stringify(options.body),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw Object.assign(new Error(data.error || 'Something went wrong. Please try again.'), {
      status: res.status,
      code: data.code,
      refId: data.refId,
    })
  }
  return data
}

// Where the visitor came from: ?utm_source=... first, then the referring site, else Direct.
function trafficSource() {
  const utm = new URLSearchParams(window.location.search).get('utm_source')
  if (utm) return utm
  try {
    return document.referrer ? new URL(document.referrer).hostname : 'Direct'
  } catch {
    return 'Direct'
  }
}

const BOOKING_KEY = 'cd2027_booking'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Form details are kept on this device only while the payment is unfinished, so a failed or abandoned
// attempt does not mean retyping. They are removed as soon as the payment succeeds.
const DRAFT_KEY = 'cd2027_draft'
const DRAFT_FIELDS = ['fullName', 'phone', 'email', 'city']

export function saveDraft(values) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(DRAFT_FIELDS.map((k) => [k, values[k] || '']))))
  } catch {
    /* storage unavailable: the user just retypes */
  }
}

export function loadDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null')
    if (!d || typeof d !== 'object') return null
    return Object.fromEntries(DRAFT_FIELDS.map((k) => [k, typeof d[k] === 'string' ? d[k].slice(0, 150) : '']))
  } catch {
    return null
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY)
  } catch {
    /* ignore */
  }
}

export const hasStoredBooking = () => {
  try {
    return Boolean(localStorage.getItem(BOOKING_KEY))
  } catch {
    return false
  }
}

function rememberBooking(orderId) {
  clearDraft()
  try {
    localStorage.setItem(BOOKING_KEY, orderId)
  } catch {
    /* private mode: the server still knows */
  }
}

/** For a returning visitor: asks the server whether the remembered order was paid. Resolves null if not. */
export async function checkStoredBooking() {
  let orderId
  try {
    orderId = localStorage.getItem(BOOKING_KEY)
  } catch {
    return null
  }
  if (!orderId) return null
  try {
    const d = await api(`/api/payments/status/${encodeURIComponent(orderId)}`)
    if (d.status === 'paid') {
      clearDraft()
      return { firstName: d.firstName, refId: d.refId }
    }
    localStorage.removeItem(BOOKING_KEY)
  } catch (err) {
    if (err.status === 404) localStorage.removeItem(BOOKING_KEY)
    // network error: keep the key and fall back to the form this time
  }
  return null
}

// After a dropped verify call the payment may still have gone through; ask the server for ~30 seconds.
async function waitForPaid(orderId) {
  for (let i = 0; i < 10; i++) {
    try {
      const d = await api(`/api/payments/status/${encodeURIComponent(orderId)}`)
      if (d.status === 'paid') return d
    } catch {
      /* keep trying */
    }
    await sleep(3000)
  }
  return null
}

export const fetchSpotsLeft = () => api('/api/spots').then((d) => d.spotsLeft)

/**
 * Creates the order on the server, opens Razorpay Checkout and verifies the result.
 * Resolves with { firstName, refId, spotsLeft }; rejects with an Error (err.cancelled = true if the user closed the window).
 */
export async function payForFranchise(values) {
  const [order] = await Promise.all([api('/api/orders', { method: 'POST', body: { ...values, source: trafficSource() } }), loadCheckout()])

  const report = (outcome) =>
    api('/api/payments/outcome', { method: 'POST', body: { orderId: order.orderId, outcome } }).catch(() => {})

  return new Promise((resolve, reject) => {
    let lastFailure = ''
    const rzp = new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: order.amount,
      currency: order.currency,
      name: 'Credit Dost',
      description: 'Franchise registration - New Year 2027 offer',
      prefill: { name: values.fullName, email: values.email, contact: values.phone },
      theme: { color: '#fbbf24' },
      handler: async (response) => {
        const done = (d) => {
          rememberBooking(order.orderId)
          resolve(d)
        }
        try {
          done(await api('/api/payments/verify', { method: 'POST', body: response }))
        } catch (err) {
          // A definite rejection (bad signature, unknown order) is final; anything else may be a hiccup after payment.
          if (err.status && err.status < 500) return reject(err)
          const d = await waitForPaid(order.orderId)
          if (d) return done(d)
          reject(new Error('We could not confirm your payment yet. If money was debited, it will update automatically - please do not pay again, and contact us if you do not hear from us.'))
        }
      },
      modal: {
        ondismiss: () => {
          // Reaching here without a success means the window was closed unpaid.
          report('cancelled')
          reject(
            lastFailure
              ? new Error(lastFailure)
              : Object.assign(new Error('Payment cancelled.'), { cancelled: true }),
          )
        },
      },
    })
    // Checkout stays open after a failed attempt so the customer can retry; record it, don't end the flow.
    rzp.on('payment.failed', (r) => {
      lastFailure = r.error?.description || 'Payment failed. Please try again.'
      report('failed')
    })
    rzp.open()
  })
}
