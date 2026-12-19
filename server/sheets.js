// Pushes one row per lead to a Google Sheet through an Apps Script web app
// (google-apps-script/Code.gs). The script upserts by Razorpay Order ID, so
// sending the same lead again with a newer status simply updates its row.
const { OFFER_NAME = 'New Year 2027 - Franchise', GST_RATE = '', SHEET_TAB = 'New Year Leads' } = process.env
// Accepts the same variable names the Diwali app uses (SHEETS_*) as well as SHEET_*.
const SHEET_WEBHOOK_URL = process.env.SHEET_WEBHOOK_URL || process.env.SHEETS_WEBHOOK_URL
const SHEET_SECRET = process.env.SHEET_SECRET || process.env.SHEETS_WEBHOOK_SECRET

const AMOUNT = Number(process.env.ENTRY_FEE_RUPEES || 1000) // keep in step with server/index.js
// Same labels as the Diwali sheet so filters and colours stay consistent.
const STATUS_LABEL = { created: 'Payment Started', paid: 'Paid', failed: 'Payment Failed', cancelled: 'Cancelled' }

const ist = (iso) => (iso ? new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }) : '')

// GST is optional: set GST_RATE=18 if the Rs 1,000 includes 18% GST, otherwise the column stays blank.
function gstAmount() {
  const rate = Number(GST_RATE)
  return rate > 0 ? Math.round((AMOUNT - AMOUNT / (1 + rate / 100)) * 100) / 100 : ''
}

// Column order MUST match the sheet: A..R.
function toRow(l) {
  return [
    l.fullName, // A Name
    l.email, // B Email
    l.phone, // C Mobile
    l.city, // D City/State
    l.leadId, // E Lead ID
    ist(l.createdAt), // F Registered At (IST)
    OFFER_NAME, // G Offer
    '', // H PIN (not collected by the form)
    AMOUNT, // I Amount
    gstAmount(), // J GST
    STATUS_LABEL[l.status] || l.status, // K Payment Status
    l.orderId, // L Razorpay Order ID
    l.paymentId || '', // M Razorpay Payment ID
    ist(l.paidAt), // N Paid At (IST)
    l.failureReason || '', // O Failure Reason
    l.confirmedVia || '', // P Confirmed Via
    l.source || 'Direct', // Q Traffic Source
    ist(new Date().toISOString()), // R Last Updated (IST)
  ]
}

let warned = false

/** Fire-and-forget: never throws and never delays the customer's payment flow. */
export function syncLead(lead) {
  if (!lead) return
  if (!SHEET_WEBHOOK_URL || !SHEET_SECRET) {
    if (!warned) console.warn('Google Sheet sync disabled (set SHEET_WEBHOOK_URL and SHEET_SECRET in .env).')
    warned = true
    return
  }
  send(lead, 2).catch((err) => console.error(`Sheet sync failed for ${lead.orderId}:`, err.message))
}

async function send(lead, retries) {
  try {
    const res = await fetch(SHEET_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Apps Script reads the raw body
      body: JSON.stringify({ secret: SHEET_SECRET, tab: SHEET_TAB, orderId: lead.orderId, values: toRow(lead) }),
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
    })
    const out = await res.json().catch(() => ({}))
    if (!res.ok || out.ok !== true) throw new Error(out.error || `HTTP ${res.status}`)
  } catch (err) {
    if (retries <= 0) throw err
    await new Promise((r) => setTimeout(r, 2000))
    return send(lead, retries - 1)
  }
}
