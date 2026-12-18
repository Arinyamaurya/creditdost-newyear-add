import { CONTACT, NAV_LINKS, SOCIALS } from '../data/content'
import Logo from './Logo'

function FooterHeading({ children }) {
  return <h4 className="mb-4 font-display text-sm font-extrabold tracking-[0.14em] text-slate-900 uppercase">{children}</h4>
}

const CONTACT_TILES = [
  { label: 'Call us', value: CONTACT.phoneDisplay, href: CONTACT.phoneHref, icon: 'fa-solid fa-phone', tone: 'bg-[#2563EB]/10 text-[#2563EB]' },
  { label: 'WhatsApp', value: 'Chat now', href: CONTACT.whatsappHref, icon: 'fa-brands fa-whatsapp', tone: 'bg-[#25D366]/15 text-[#1da851]', external: true },
  { label: 'Email us', value: CONTACT.email, href: `mailto:${CONTACT.email}`, icon: 'fa-regular fa-envelope', tone: 'bg-amber-100 text-amber-600' },
  { label: 'Website', value: CONTACT.websiteLabel.replace('www.', ''), href: CONTACT.website, icon: 'fa-solid fa-globe', tone: 'bg-indigo-100 text-indigo-600', external: true },
]

/** Phone / tablet footer: brand, contact tiles, link chips, social row. */
function MobileFooter() {
  return (
    <div className="lg:hidden">
      <div className="text-center">
        <a href="#" className="inline-block" aria-label="Credit Dost home">
          <Logo className="h-9" onLight />
        </a>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-gray-500">
          Credit Dost is registered Trademark of Optimystic Auxiliary Services Private Limited.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3">
        {CONTACT_TILES.map((t) => (
          <a
            key={t.label}
            href={t.href}
            {...(t.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="flex min-w-0 flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 px-3 py-4 text-center transition-colors active:bg-slate-100"
          >
            <span className={`mb-2 flex h-11 w-11 items-center justify-center rounded-full text-lg ${t.tone}`}>
              <i className={t.icon} />
            </span>
            <span className="text-sm font-bold text-slate-900">{t.label}</span>
            <span className="mt-0.5 w-full truncate text-xs text-gray-500">{t.value}</span>
          </a>
        ))}
      </div>

      <div className="mt-8">
        <h4 className="mb-3 text-center font-display text-xs font-extrabold tracking-[0.16em] text-slate-500 uppercase">Quick Links</h4>
        <div className="flex flex-wrap justify-center gap-2">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors active:border-[#2563EB] active:text-[#2563EB]"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h4 className="mb-3 text-center font-display text-xs font-extrabold tracking-[0.16em] text-slate-500 uppercase">Follow Us</h4>
        <div className="flex justify-center gap-3">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Credit Dost on ${s.label}`}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-navy-900 text-white transition-colors active:bg-[#2563EB]"
            >
              <i className={`fa-brands ${s.icon}`} />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-200 bg-white px-5 pt-12 pb-28 text-gray-800 sm:px-6 sm:pt-14 md:pb-8 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <MobileFooter />

        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 text-center lg:col-span-4 lg:text-left">
            <a href="#" className="inline-block" aria-label="Credit Dost home">
              {/* White logo rendered dark so it shows on the white footer */}
              <Logo className="h-9" onLight />
            </a>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-gray-600 sm:text-base lg:mx-0">
              Credit Dost is registered Trademark of Optimystic Auxiliary Services Private Limited.
            </p>
            <a
              href="#register"
              className="mt-6 hidden items-center gap-2 rounded-full bg-navy-900 px-6 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-navy-800 md:inline-flex"
            >
              Claim ₹1,000 Slot →
            </a>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <FooterHeading>Quick Links</FooterHeading>
            <ul className="space-y-1 text-sm sm:text-base">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="inline-block py-1 text-gray-600 transition-colors hover:text-[#2563EB]">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Social (sits beside Quick Links on phones) */}
          <div className="lg:order-last lg:col-span-3">
            <FooterHeading>Follow Us</FooterHeading>
            <div className="grid w-max grid-cols-3 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Credit Dost on ${s.label}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 text-gray-800 transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white sm:h-10 sm:w-10"
                >
                  <i className={`fa-brands ${s.icon} text-sm`} />
                </a>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="col-span-2 lg:col-span-3">
            <FooterHeading>Contact Us</FooterHeading>
            <div className="grid grid-cols-1 gap-2.5 text-sm sm:text-base">
              <a href={CONTACT.phoneHref} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-gray-700 transition-colors hover:text-[#2563EB] lg:bg-transparent lg:p-0">
                <i className="fa-solid fa-phone w-5 text-center text-sm text-[#2563EB]" />
                <span>{CONTACT.phoneDisplay}</span>
              </a>
              <a href={CONTACT.whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-gray-700 transition-colors hover:text-[#25D366] lg:bg-transparent lg:p-0">
                <i className="fa-brands fa-whatsapp w-5 text-center text-base text-[#25D366]" />
                <span>WhatsApp us</span>
              </a>
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-gray-700 transition-colors hover:text-[#2563EB] lg:bg-transparent lg:p-0">
                <i className="fa-regular fa-envelope w-5 text-center text-base text-[#2563EB]" />
                <span>{CONTACT.email}</span>
              </a>
              <a href={CONTACT.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-gray-700 transition-colors hover:text-[#2563EB] lg:bg-transparent lg:p-0">
                <i className="fa-solid fa-globe w-5 text-center text-sm text-[#2563EB]" />
                <span>{CONTACT.websiteLabel}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-gray-500 sm:mt-12 sm:flex-row">
          <span>© 2026 Credit Dost. All rights reserved.</span>
          <a href="#" className="inline-flex items-center gap-2 py-1 transition-colors hover:text-[#2563EB]">
            Back to top <i className="fa-solid fa-arrow-up text-xs" />
          </a>
        </div>
      </div>
    </footer>
  )
}
