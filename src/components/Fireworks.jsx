import { useEffect, useRef } from 'react'

const FIREWORK_COLORS = [
  '244, 196, 78', // Gold
  '251, 191, 36', // Amber
  '52, 211, 153', // Emerald
  '34, 211, 238', // Cyan
  '251, 113, 133', // Rose
  '255, 255, 255', // White
]

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

/** Full-screen twinkling stars + bursting fireworks canvas, fixed behind the page. */
export default function Fireworks() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let stars = []
    let rockets = []
    let particles = []
    let frameId

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const initStars = () => {
      stars = []
      const count = Math.min(85, Math.floor(window.innerWidth / 16))
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.7 + 0.5,
          a: Math.random() * 0.7 + 0.2,
          da: (Math.random() - 0.5) * 0.018,
          isGold: Math.random() > 0.45,
        })
      }
    }

    const launchRocket = () => {
      rockets.push({
        x: Math.random() * (canvas.width * 0.8) + canvas.width * 0.1,
        y: canvas.height + 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(Math.random() * 3.5 + 6.5),
        targetY: Math.random() * (canvas.height * 0.42) + canvas.height * 0.12,
        color: pick(FIREWORK_COLORS),
        trail: [],
      })
    }

    const createBurst = (x, y, baseColor) => {
      const count = Math.floor(Math.random() * 22) + 34
      const secondary = pick(FIREWORK_COLORS)
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18
        const speed = Math.random() * 3.4 + 1.2
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.012 + 0.009,
          size: Math.random() * 2 + 1.1,
          color: i % 3 === 0 ? secondary : baseColor,
          trail: [],
        })
      }
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (const s of stars) {
        s.a += s.da
        if (s.a <= 0.15 || s.a >= 0.95) s.da *= -1
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = s.isGold ? `rgba(244, 196, 78, ${s.a})` : `rgba(255, 255, 255, ${s.a})`
        ctx.fill()
      }

      if (Math.random() < 0.032 && rockets.length < 3) launchRocket()

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.trail.push({ x: r.x, y: r.y })
        if (r.trail.length > 8) r.trail.shift()

        r.trail.forEach((pt, t) => {
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${r.color}, ${(t / r.trail.length) * 0.55})`
          ctx.fill()
        })

        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
        ctx.fill()

        r.x += r.vx
        r.y += r.vy
        r.vy += 0.04

        if (r.y <= r.targetY || r.vy >= -0.8) {
          createBurst(r.x, r.y, r.color)
          rockets.splice(i, 1)
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.trail.push({ x: p.x, y: p.y })
        if (p.trail.length > 5) p.trail.shift()

        if (p.trail.length > 1) {
          ctx.beginPath()
          ctx.moveTo(p.trail[0].x, p.trail[0].y)
          for (let t = 1; t < p.trail.length; t++) ctx.lineTo(p.trail[t].x, p.trail[t].y)
          ctx.strokeStyle = `rgba(${p.color}, ${p.alpha * 0.5})`
          ctx.lineWidth = p.size * 0.85
          ctx.lineCap = 'round'
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`
        ctx.fill()

        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.975
        p.vy = p.vy * 0.975 + 0.045
        p.alpha -= p.decay

        if (p.alpha <= 0) particles.splice(i, 1)
      }

      frameId = requestAnimationFrame(draw)
    }

    const onResize = () => {
      resize()
      initStars()
    }

    resize()
    initStars()
    window.addEventListener('resize', onResize)

    if (reduceMotion) {
      // Static starfield only
      for (const s of stars) {
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fillStyle = s.isGold ? `rgba(244, 196, 78, ${s.a})` : `rgba(255, 255, 255, ${s.a})`
        ctx.fill()
      }
    } else {
      launchRocket()
      draw()
    }

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas id="sparkle-canvas" ref={canvasRef} aria-hidden="true" />
}
