import { useEffect, useState } from 'react'
import { NAV_LINKS } from '../data/content'
import Logo from './Logo'

export default function Header() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-navy-900/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#" className="flex shrink-0 flex-col items-start gap-1" aria-label="Credit Dost home">
          <Logo className="h-6 sm:h-7" />
          <span className="text-[9px] font-bold tracking-[0.22em] text-slate-400 uppercase sm:text-[10px]">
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

        <div className="flex items-center gap-2">
          <a
            href="#register"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gold-400 px-4 py-2.5 text-xs font-extrabold text-navy-900 shadow-lg shadow-amber-500/20 transition-colors hover:bg-gold-300 sm:px-5 sm:text-sm"
          >
            <span className="sm:hidden">Claim ₹1,000</span>
            <span className="hidden sm:inline">Claim ₹1,000 Slot →</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" className="border-t border-white/10 bg-navy-900/95 px-4 pb-4 md:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-white/5 py-3.5 text-base font-medium text-slate-200 active:text-gold-400"
            >
              {link.label}
              <i className="fa-solid fa-chevron-right text-xs text-slate-500" />
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
