import { useEffect, useState } from 'react'

const pad = (n) => String(n).padStart(2, '0')

function timeLeft(target) {
  const diff = Math.max(0, target - Date.now())
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
}

export default function Countdown({ target }) {
  const targetMs = new Date(target).getTime()
  const [left, setLeft] = useState(() => timeLeft(targetMs))

  useEffect(() => {
    const id = setInterval(() => setLeft(timeLeft(targetMs)), 1000)
    return () => clearInterval(id)
  }, [targetMs])

  const units = [
    { key: 'days', label: 'Days' },
    { key: 'hours', label: 'Hours' },
    { key: 'minutes', label: 'Minutes' },
    { key: 'seconds', label: 'Seconds', accent: true },
  ]

  return (
    <div className="mb-7 grid grid-cols-4 gap-2 sm:gap-4" aria-label="Countdown to January 1, 2027">
      {units.map((u) => (
        <div key={u.key} className="rounded-xl border border-white/10 bg-navy-800 px-1 py-3">
          <div
            className={`font-display text-xl font-extrabold tabular-nums sm:text-2xl ${u.accent ? 'text-gold-400' : 'text-white'}`}
          >
            {pad(left[u.key])}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">{u.label}</div>
        </div>
      ))}
    </div>
  )
}
