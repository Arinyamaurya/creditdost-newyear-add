# Credit Dost Franchise – New Year 2027 Landing Page

Built with **React 19 + Vite + Tailwind CSS v4**. Colours, fonts, glass cards, gold gradients,
the fireworks/stars background, the countdown and the form all follow the original HTML design.
The header and footer use the project's white logo (`src/assets/logo-white.png`); in the white
footer it is rendered dark with a CSS filter so it stays visible.

## Run it

Requires Node.js 20.19+ (or 22+).

```bash
npm install
npm run dev       # local dev server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # preview the production build
```

Upload the contents of `dist/` to any static host (Netlify, Vercel, Hostinger, cPanel, etc).

## Where things live

| What | File |
| --- | --- |
| Text, comparison rows, benefits, steps, contact info, offer settings | `src/data/content.js` |
| Colour tokens and custom effects (glass card, gold gradient, pulse) | `src/index.css` |
| Fireworks / stars canvas | `src/components/Fireworks.jsx` |
| Logo | `src/assets/logo-white.png`, `src/components/Logo.jsx` |
| Form submit handler (hook up your backend/CRM here) | `handleRegister` in `src/App.jsx` |

## Razorpay payments

The form collects the details and charges **₹1,000 + 18% GST** through Razorpay Checkout. The amount is
fixed on the server (`server/pricing.js`), never taken from the browser, and every payment is signature-verified.

```bash
cp .env.example .env      # then put your Razorpay keys in it (rzp_test_ keys while testing)
npm run dev:server        # API on :3101
npm run dev               # site on :5173 (proxies /api to :3101)
```

Test payments: use Razorpay's test card/UPI details from their docs. Leads and payments are saved in
`server/data/leads.json` (gitignored). Production: `npm run build && npm start` serves the site and the API together.
For payments completed after the customer closes the tab, add a Razorpay webhook to `/api/webhook`
(events `payment.captured`, `order.paid`) and set `RAZORPAY_WEBHOOK_SECRET`.
