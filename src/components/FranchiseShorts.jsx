import { useEffect, useState } from 'react'
import { SHORTS } from '../data/content'
import SectionHeading from './SectionHeading'

const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
const embed = (id) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`

function ShortCard({ short, onPlay, hidden }) {
  return (
    <button
      type="button"
      onClick={() => onPlay(short)}
      className="shorts-card group"
      aria-label={`Play: ${short.title}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : 0}
    >
      <img src={thumb(short.id)} alt="" loading="lazy" className="shorts-card-img" />
      <span className="shorts-card-shade" />
      <span className="shorts-card-play">
        <i className="fa-solid fa-play" />
      </span>
    </button>
  )
}

function PlayerModal({ short, onClose }) {
  useEffect(() => {
    if (!short) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [short, onClose])

  if (!short) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={short.title}
    >
      <div className="shorts-player">
        <iframe
          src={embed(short.id)}
          title={short.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-3 -right-3 flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 text-navy-900 shadow-xl transition-colors hover:bg-gold-300"
          aria-label="Close video"
        >
          <i className="fa-solid fa-xmark" />
        </button>
      </div>
    </div>
  )
}

export default function FranchiseShorts() {
  const [playing, setPlaying] = useState(null)
  const close = () => setPlaying(null)

  return (
    <section id="shorts" className="w-full scroll-mt-20 border-t border-white/10 py-16 sm:py-24">
      <div className="px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Franchise Shorts"
          title={
            <>
              Watch: <span className="gold-text-gradient">Franchise Insights</span>
            </>
          }
        />
      </div>

      {/* Auto-moving strip (left to right). Pauses on hover; tap a short to watch. */}
      <div className="shorts-marquee">
        <div className={`shorts-track ${playing ? 'is-paused' : ''}`}>
          {[...SHORTS, ...SHORTS].map((s, i) => (
            <ShortCard key={`${s.id}-${i}`} short={s} onPlay={setPlaying} hidden={i >= SHORTS.length} />
          ))}
        </div>
      </div>

      <PlayerModal short={playing} onClose={close} />
    </section>
  )
}
