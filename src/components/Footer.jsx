import { CONTACT, NAV_LINKS, SOCIALS } from '../data/content'
import Logo from './Logo'

function FooterHeading({ children }) {
  return <h4 className="mb-4 font-display text-sm font-extrabold tracking-[0.14em] text-slate-900 uppercase">{children}</h4>
}

export default function Footer() {
  return (
    <footer className="w-full border-t border-slate-200 bg-white px-4 pt-14 pb-8 text-gray-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <a href="#" className="inline-block" aria-label="Credit Dost home">
              {/* White logo rendered dark so it shows on the white footer */}
              <Logo className="h-9" onLight />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-600 sm:text-base">
              Credit Dost is registered Trademark of Optimystic Auxiliary Services Private Limited.
            </p>
            <a
              href="#register"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-navy-800"
            >
              Claim ₹1,000 Slot →
            </a>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <FooterHeading>Quick Links</FooterHeading>
            <ul className="space-y-3 text-sm sm:text-base">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-gray-600 transition-colors hover:text-[#2563EB]">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <FooterHeading>Contact Us</FooterHeading>
            <div className="space-y-3 text-sm sm:text-base">
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 text-gray-700 transition-colors hover:text-[#2563EB]">
                <i className="fa-regular fa-envelope w-5 text-center text-base text-[#2563EB]" />
                <span>{CONTACT.email}</span>
              </a>
              <a href={CONTACT.phoneHref} className="flex items-center gap-3 text-gray-700 transition-colors hover:text-[#2563EB]">
                <i className="fa-solid fa-phone w-5 text-center text-sm text-[#2563EB]" />
                <span>{CONTACT.phoneDisplay}</span>
              </a>
              <a href={CONTACT.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-gray-700 transition-colors hover:text-[#2563EB]">
                <i className="fa-solid fa-globe w-5 text-center text-sm text-[#2563EB]" />
                <span>{CONTACT.websiteLabel}</span>
              </a>
            </div>
          </div>

          {/* Social */}
          <div className="lg:col-span-3">
            <FooterHeading>Follow Us</FooterHeading>
            <div className="flex flex-wrap items-center gap-3">
              {SOCIALS.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Credit Dost on ${s.label}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-gray-800 transition-colors hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
                >
                  <i className={`fa-brands ${s.icon} text-sm`} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-gray-500 sm:flex-row">
          <span>© 2026 Credit Dost. All rights reserved.</span>
          <a href="#" className="inline-flex items-center gap-2 transition-colors hover:text-[#2563EB]">
            Back to top <i className="fa-solid fa-arrow-up text-xs" />
          </a>
        </div>
      </div>
    </footer>
  )
}
