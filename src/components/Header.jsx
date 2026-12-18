import { NAV_LINKS } from '../data/content'
import Logo from './Logo'

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-navy-900/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#" className="flex shrink-0 flex-col items-start gap-1" aria-label="Credit Dost home">
          <Logo className="h-6 sm:h-7" />
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
            Franchise Network
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-gold-400">
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#register"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold-400 px-4 py-2.5 text-xs font-extrabold text-navy-900 shadow-lg shadow-amber-500/20 transition-colors hover:bg-gold-300 sm:px-5 sm:text-sm"
        >
          Claim ₹1,000 Slot →
        </a>
      </div>
    </header>
  )
}
