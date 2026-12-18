import fs from 'node:fs'
import path from 'node:path'

// Tiny JSON-file store for leads/payments. Fine for a landing page with a few
// hundred registrations; swap for a real DB / CRM push if volume grows.
const DATA_DIR = path.resolve(process.env.DATA_DIR || 'server/data')
const FILE = path.join(DATA_DIR, 'leads.json')

fs.mkdirSync(DATA_DIR, { recursive: true })

let leads = {}
if (fs.existsSync(FILE)) {
  try {
    const raw = fs.readFileSync(FILE, 'utf8')
    // An empty file (e.g. cleared by hand to reset test data) just means "no leads yet".
    leads = raw.trim() ? JSON.parse(raw) : {}
  } catch (err) {
    // Never silently start empty over a corrupt file - that would overwrite real payments.
    throw new Error(`Cannot parse ${FILE}: ${err.message}. Fix or move the file and restart.`)
  }
}

// Leads saved before Lead IDs existed: reuse their old reference or derive one from the order id.
for (const [orderId, l] of Object.entries(leads)) {
  l.leadId ||= l.refId || `CD2027-${orderId.slice(-6).toUpperCase()}`
}

function persist() {
  const tmp = `${FILE}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(leads, null, 2))
  fs.renameSync(tmp, FILE)
}

export function createLead(orderId, lead) {
  leads[orderId] = {
    ...lead,
    orderId,
    leadId: `CD2027-${orderId.slice(-6).toUpperCase()}`,
    status: 'created',
    createdAt: new Date().toISOString(),
  }
  persist()
  return leads[orderId]
}

export function getLead(orderId) {
  return leads[orderId]
}

// status: 'paid' | 'failed' | 'cancelled'. A paid lead is never downgraded by a late failed/cancelled event.
export function markPaid(orderId, paymentId, via = 'Checkout') {
  const lead = leads[orderId]
  if (!lead) return null
  if (lead.status !== 'paid') {
    lead.status = 'paid'
    lead.paymentId = paymentId
    lead.paidAt = new Date().toISOString()
    lead.failureReason = ''
    lead.confirmedVia = via
    persist()
  }
  return lead
}

export function markUnpaid(orderId, status, reason = '', via = 'Checkout') {
  const lead = leads[orderId]
  if (!lead || lead.status === 'paid') return null
  lead.status = status
  lead.failureReason = reason
  lead.confirmedVia = via
  persist()
  return lead
}

export function paidCount() {
  return Object.values(leads).filter((l) => l.status === 'paid').length
}

export function findLeadsByPhone(phone) {
  return Object.values(leads)
    .filter((l) => l.phone === phone)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) // newest first
}

export function allLeads() {
  return Object.values(leads)
}

/** Refresh the contact details on a lead that is retrying with the same open order. */
export function updateDetails(orderId, details) {
  const lead = leads[orderId]
  if (!lead || lead.status === 'paid') return lead
  Object.assign(lead, details)
  persist()
  return lead
}
