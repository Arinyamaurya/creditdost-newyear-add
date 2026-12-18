import { useEffect, useState } from 'react'
import { CONTACT } from '../data/content'

/**
 * Sticky bottom bar on phones: Call, WhatsApp and Register always one tap away.
 * Appears after the hero, hides while the registration form is on screen.
 */
export default function MobileActionBar() {
  const [scrolled, setScrolled] = useState(false)
  const [formVisible, setFormVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 450)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const form = document.getElementById('register')
    let observer
    if (form && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), { threshold: 0.15 })
      observer.observe(form)
    }
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer?.disconnect()
    }
  }, [])

  const show = scrolled && !formVisible

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-navy-900/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-300 md:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-2">
        <a
          href={CONTACT.phoneHref}
          tabIndex={show ? 0 : -1}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 text-white"
          aria-label="Call Credit Dost"
        >
          <i className="fa-solid fa-phone" />
        </a>
        <a
          href={CONTACT.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={show ? 0 : -1}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-xl text-white"
          aria-label="Chat on WhatsApp"
        >
          <i className="fa-brands fa-whatsapp" />
        </a>
        <a
          href="#register"
          tabIndex={show ? 0 : -1}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gold-400 font-display text-sm font-extrabold text-navy-900"
        >
          Reserve ₹1,000 Slot <i className="fa-solid fa-arrow-right text-xs" />
        </a>
      </div>
    </div>
  )
}
