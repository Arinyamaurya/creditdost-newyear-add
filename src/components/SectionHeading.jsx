export default function SectionHeading({ eyebrow, title, className = 'text-3xl sm:text-4xl' }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <span className="text-xs font-bold tracking-[0.2em] text-gold-400 uppercase">{eyebrow}</span>
      <h2 className={`mt-2 font-display font-extrabold text-white ${className}`}>{title}</h2>
    </div>
  )
}
