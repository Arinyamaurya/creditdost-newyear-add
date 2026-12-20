// Single source of truth for the franchise slot price. The slot cost is fixed on the
// server (never taken from the browser) and GST is added on top of it.
const BASE_RUPEES = Number(process.env.ENTRY_FEE_RUPEES || 1000)
const GST_RATE = Number(process.env.GST_RATE || 18)

if (!Number.isInteger(BASE_RUPEES) || BASE_RUPEES < 1) {
  console.error('ENTRY_FEE_RUPEES must be a whole number of rupees, 1 or more.')
  process.exit(1)
}
if (!Number.isFinite(GST_RATE) || GST_RATE < 0) {
  console.error('GST_RATE must be a number, 0 or more.')
  process.exit(1)
}

const BASE_PAISE = BASE_RUPEES * 100
const GST_PAISE = Math.round((BASE_PAISE * GST_RATE) / 100)
const FEE_PAISE = BASE_PAISE + GST_PAISE
const FEE_RUPEES = FEE_PAISE / 100

export { BASE_RUPEES, GST_RATE, FEE_PAISE, FEE_RUPEES }
