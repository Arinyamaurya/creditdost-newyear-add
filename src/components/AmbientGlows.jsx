export default function AmbientGlows() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="absolute top-1/3 -right-32 h-[420px] w-[420px] rounded-full bg-gold-400/10 blur-[110px]" />
      <div className="absolute bottom-0 left-1/3 h-[520px] w-[520px] rounded-full bg-purple-700/15 blur-[130px]" />
    </div>
  )
}
