import 'dotenv/config'
import crypto from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import express from 'express'
import Razorpay from 'razorpay'
import { allLeads, createLead, findLeadsByPhone, getLead, markPaid, markUnpaid, paidCount, updateDetails } from './store.js'
import { syncLead } from './sheets.js'

const {
  RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET,
  RAZORPAY_WEBHOOK_SECRET,
  PORT = 3101,
  SPOTS_INITIAL = 23, // spots left before the first online payment
} = process.env

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  console.error('Missing RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET. Copy .env.example to .env and fill them in.')
  process.exit(1)
}

// Entry fee is fixed on the server (never taken from the browser). ENTRY_FEE_RUPEES lets you run a cheap
// test (e.g. 10) and set it back to 1000 for launch.
const FEE_RUPEES = Number(process.env.ENTRY_FEE_RUPEES || 1000)
if (!Number.isInteger(FEE_RUPEES) || FEE_RUPEES < 1) {
  console.error('ENTRY_FEE_RUPEES must be a whole number of rupees, 1 or more.')
  process.exit(1)
}
const FEE_PAISE = FEE_RUPEES * 100
const razorpay = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
const spotsLeft = () => Math.max(0, Number(SPOTS_INITIAL) - paidCount())

const safeEqual = (a, b) => {
  const x = Buffer.from(String(a))
  const y = Buffer.from(String(b))
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}
const hmac = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex')

function validate(body = {}) {
  const v = Object.fromEntries(
    ['fullName', 'phone', 'email', 'city'].map((k) => [k, typeof body[k] === 'string' ? body[k].trim() : '']),
  )
  const errors = {}
  if (v.fullName.length < 3 || v.fullName.length > 100) errors.fullName = 'Invalid name'
  if (!/^[6-9]\d{9}$/.test(v.phone)) errors.phone = 'Invalid mobile number'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || v.email.length > 150) errors.email = 'Invalid email'
  if (v.city.length < 2 || v.city.length > 100) errors.city = 'Invalid city'
  return { v, errors }
}

const app = express()

// Webhook needs the raw body for signature verification, so it is mounted before express.json().
// It covers the case where the customer pays but closes the tab before our verify call.
app.post('/api/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  if (!RAZORPAY_WEBHOOK_SECRET) return res.status(503).end()
  const signature = req.get('x-razorpay-signature') || ''
  if (!safeEqual(hmac(RAZORPAY_WEBHOOK_SECRET, req.body), signature)) return res.status(400).end()
  try {
    const event = JSON.parse(req.body.toString('utf8'))
    const payment = event.payload?.payment?.entity
    if (payment && (event.event === 'payment.captured' || event.event === 'order.paid')) {
      if (payment.amount === FEE_PAISE) syncLead(markPaid(payment.order_id, payment.id, 'Webhook'))
    } else if (payment && event.event === 'payment.failed') {
      const reason = payment.error_description || payment.error_reason || 'Payment failed'
      syncLead(markUnpaid(payment.order_id, 'failed', reason, 'Webhook'))
    }
  } catch (err) {
    console.error('webhook parse error', err.message)
  }
  res.json({ ok: true })
})

app.use(express.json({ limit: '10kb' }))

app.get('/api/spots', (_req, res) => res.json({ spotsLeft: spotsLeft(), feeRupees: FEE_RUPEES }))

// If Razorpay already holds a captured payment for this lead's order, record it as paid.
async function settleIfCaptured(lead, via) {
  const { items = [] } = await razorpay.orders.fetchPayments(lead.orderId)
  const captured = items.find((p) => p.status === 'captured' && p.amount === FEE_PAISE)
  if (!captured) return null
  const paid = markPaid(lead.orderId, captured.id, via)
  syncLead(paid)
  return paid
}

const orderResponse = (order) => ({ orderId: order.id, amount: order.amount, currency: order.currency, keyId: RAZORPAY_KEY_ID })

app.post('/api/orders', async (req, res) => {
  const { v, errors } = validate(req.body)
  const source = typeof req.body?.source === 'string' ? req.body.source.trim().slice(0, 100) : ''
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check your details.', errors })

  try {
    // One person = one lead: a mobile number that already paid is told so; one that tried before reuses its open order.
    const mine = findLeadsByPhone(v.phone)
    let paid = mine.find((l) => l.status === 'paid')
    for (const l of mine.filter((x) => x.status !== 'paid').slice(0, 3)) {
      if (paid) break
      paid = await settleIfCaptured(l, 'Razorpay API').catch(() => null) // paid earlier but we never heard back
    }
    if (paid) {
      return res.status(409).json({
        code: 'ALREADY_PAID',
        error: 'This mobile number already has a booked franchise slot.',
        refId: paid.leadId,
      })
    }

    if (spotsLeft() <= 0) return res.status(409).json({ error: 'Sorry, all franchise slots are taken.' })

    const open = mine.find((l) => l.status !== 'paid')
    if (open) {
      try {
        const existing = await razorpay.orders.fetch(open.orderId)
        if (['created', 'attempted'].includes(existing.status) && existing.amount === FEE_PAISE) {
          syncLead(updateDetails(open.orderId, { ...v, source: open.source || source }))
          return res.json(orderResponse(existing))
        }
      } catch (err) {
        console.warn('could not reuse order', open.orderId, err?.error?.description || err.message)
      }
    }

    const order = await razorpay.orders.create({
      amount: FEE_PAISE,
      currency: 'INR',
      receipt: `cd2027_${Date.now()}`,
      notes: { name: v.fullName, phone: v.phone, email: v.email, city: v.city },
    })
    syncLead(createLead(order.id, { ...v, source }))
    res.json(orderResponse(order))
  } catch (err) {
    console.error('create order failed', err?.error || err)
    res.status(502).json({ error: 'Could not start payment. Please try again.' })
  }
})

// Lets the browser confirm a payment after an interrupted verify call, and lets a returning visitor
// see their booked slot. The order id is the only key; only the first name and reference are returned.
app.get('/api/payments/status/:orderId', (req, res) => {
  const lead = getLead(req.params.orderId)
  if (!lead) return res.status(404).json({ error: 'Unknown order.' })
  if (lead.status !== 'paid') return res.json({ status: lead.status })
  res.json({ status: 'paid', refId: lead.leadId, firstName: lead.fullName.split(' ')[0], spotsLeft: spotsLeft() })
})

app.post('/api/payments/verify', (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {}
  if (!orderId || !paymentId || !signature) return res.status(400).json({ error: 'Missing payment details.' })
  if (!getLead(orderId)) return res.status(404).json({ error: 'Unknown order.' })

  if (!safeEqual(hmac(RAZORPAY_KEY_SECRET, `${orderId}|${paymentId}`), signature)) {
    return res.status(400).json({ error: 'Payment verification failed.' })
  }
  const lead = markPaid(orderId, paymentId, 'Checkout')
  syncLead(lead)
  res.json({ refId: lead.leadId, firstName: lead.fullName.split(' ')[0], spotsLeft: spotsLeft() })
})

// The checkout reports a failed attempt or a closed window. The client only sends the order id;
// the failure reason is read from Razorpay so it cannot be spoofed, and a paid lead is never downgraded.
app.post('/api/payments/outcome', async (req, res) => {
  const { orderId, outcome } = req.body || {}
  const lead = typeof orderId === 'string' && getLead(orderId)
  if (!lead || !['failed', 'cancelled'].includes(outcome)) return res.status(400).json({ error: 'Bad request.' })
  if (lead.status === 'paid') return res.json({ ok: true })
  try {
    const { items = [] } = await razorpay.orders.fetchPayments(orderId)
    const captured = items.find((p) => p.status === 'captured')
    if (captured) {
      syncLead(markPaid(orderId, captured.id, 'Razorpay API')) // paid, but the verify call never reached us
      return res.json({ ok: true })
    }
    const lastFailed = items.filter((p) => p.status === 'failed').sort((a, b) => b.created_at - a.created_at)[0]
    const reason = lastFailed ? lastFailed.error_description || lastFailed.error_reason || 'Payment failed' : ''
    // If the window was closed after a failed attempt, keep it as Failed with that reason.
    const status = outcome === 'failed' || lastFailed ? 'failed' : 'cancelled'
    syncLead(markUnpaid(orderId, status, status === 'cancelled' ? 'Closed payment window' : reason))
  } catch (err) {
    console.error('outcome lookup failed', err?.error || err.message)
  }
  res.json({ ok: true })
})

// Serve the built frontend in production (npm run build && npm start).
const dist = path.resolve('dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res, next) => (req.method === 'GET' && !req.path.startsWith('/api') ? res.sendFile(path.join(dist, 'index.html')) : next()))
}

// Safety net: every few minutes ask Razorpay about recent unpaid leads, so a payment whose browser
// callback and webhook were both missed still ends up as Paid in the file and the sheet.
const RECONCILE_EVERY_MS = 5 * 60 * 1000
async function reconcile() {
  const now = Date.now()
  const stale = allLeads().filter((l) => {
    const age = now - new Date(l.createdAt).getTime()
    return l.status !== 'paid' && age > 3 * 60 * 1000 && age < 48 * 60 * 60 * 1000
  })
  for (const lead of stale.slice(0, 50)) {
    try {
      if (await settleIfCaptured(lead, 'Reconcile')) console.log('reconciled paid lead', lead.orderId)
    } catch (err) {
      console.warn('reconcile failed for', lead.orderId, err?.error?.description || err.message)
    }
  }
}
setTimeout(() => {
  reconcile()
  setInterval(reconcile, RECONCILE_EVERY_MS).unref()
}, 30 * 1000).unref()

app.listen(PORT, () => {
  const mode = RAZORPAY_KEY_ID.startsWith('rzp_live_') ? 'LIVE' : 'TEST'
  console.log(`API on http://localhost:${PORT} (Razorpay ${mode} mode, fee Rs ${FEE_RUPEES}, ${spotsLeft()} spots left)`)
})
