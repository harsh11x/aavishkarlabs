import { useEffect, useRef } from 'react'

const ACID = '#c6ff3d'
const CYAN = '#4de1ff'

function catmull(p0, p1, p2, p3, t) {
  const t2 = t * t
  const t3 = t2 * t
  return (
    0.5 *
    (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  )
}

const CONTROL = [
  [0.16, 0.74],
  [0.3, 0.3],
  [0.5, 0.58],
  [0.68, 0.24],
  [0.86, 0.62],
  [0.66, 0.86],
  [0.36, 0.84],
]

export default function LineFollower() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf = 0
    let running = true
    let painted = false
    let w = 0
    let h = 0
    let pts = []
    let bot = { x: 0, y: 0, a: 0 }
    let trail = []
    let last = performance.now()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const build = () => {
      const pad = Math.min(w, h) * 0.14
      const sx = w - pad * 2
      const sy = h - pad * 2
      const n = CONTROL.length
      const raw = []
      for (let i = 0; i < n; i++) {
        const p0 = CONTROL[(i - 1 + n) % n]
        const p1 = CONTROL[i]
        const p2 = CONTROL[(i + 1) % n]
        const p3 = CONTROL[(i + 2) % n]
        for (let s = 0; s < 40; s++) {
          const t = s / 40
          raw.push({
            x: pad + catmull(p0[0], p1[0], p2[0], p3[0], t) * sx,
            y: pad + catmull(p0[1], p1[1], p2[1], p3[1], t) * sy,
          })
        }
      }
      pts = raw
      bot = { x: pts[0].x, y: pts[0].y, a: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x) }
      trail = []
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      build()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    const io = new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting
      last = performance.now()
    })
    io.observe(canvas)

    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!pts.length) return
      if (!running && painted) return

      // --- steering: find nearest path point, aim at a look-ahead point ---
      let best = 0
      let bd = Infinity
      for (let i = 0; i < pts.length; i++) {
        const dx = pts[i].x - bot.x
        const dy = pts[i].y - bot.y
        const d = dx * dx + dy * dy
        if (d < bd) {
          bd = d
          best = i
        }
      }
      const look = 26
      const target = pts[(best + look) % pts.length]
      const desired = Math.atan2(target.y - bot.y, target.x - bot.x)
      let diff = desired - bot.a
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      const maxTurn = 3.4 * dt
      bot.a += Math.max(-maxTurn, Math.min(maxTurn, diff))

      const speed = Math.min(w, h) * 0.34
      bot.x += Math.cos(bot.a) * speed * dt
      bot.y += Math.sin(bot.a) * speed * dt

      trail.push({ x: bot.x, y: bot.y })
      if (trail.length > 70) trail.shift()

      // --- render ---
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#06090b'
      ctx.fillRect(0, 0, w, h)

      // dot grid
      ctx.fillStyle = 'rgba(255,255,255,0.055)'
      const gap = 26
      for (let x = gap / 2; x < w; x += gap) {
        for (let y = gap / 2; y < h; y += gap) {
          ctx.fillRect(x, y, 1.2, 1.2)
        }
      }

      // track
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(pts[0].x, pts[0].y)
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y)
      ctx.closePath()
      ctx.strokeStyle = 'rgba(255,255,255,0.05)'
      ctx.lineWidth = 34
      ctx.stroke()
      ctx.strokeStyle = 'rgba(198,255,61,0.16)'
      ctx.lineWidth = 12
      ctx.stroke()
      ctx.save()
      ctx.shadowColor = ACID
      ctx.shadowBlur = 14
      ctx.strokeStyle = ACID
      ctx.lineWidth = 2.2
      ctx.stroke()
      ctx.restore()

      // trail
      for (let i = 1; i < trail.length; i++) {
        const a = i / trail.length
        ctx.beginPath()
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y)
        ctx.lineTo(trail[i].x, trail[i].y)
        ctx.strokeStyle = `rgba(77,225,255,${a * 0.5})`
        ctx.lineWidth = 1 + a * 2.4
        ctx.stroke()
      }

      // bot
      ctx.save()
      ctx.translate(bot.x, bot.y)
      ctx.rotate(bot.a)

      ctx.save()
      ctx.shadowColor = CYAN
      ctx.shadowBlur = 26
      ctx.fillStyle = 'rgba(77,225,255,0.35)'
      ctx.beginPath()
      ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // chassis
      const bw = 30
      const bh = 20
      ctx.fillStyle = '#e9f2f4'
      ctx.beginPath()
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 5)
      ctx.fill()
      ctx.fillStyle = '#0a0e11'
      ctx.beginPath()
      ctx.roundRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 6, 3)
      ctx.fill()

      // wheels
      ctx.fillStyle = '#1b2429'
      ctx.fillRect(-bw / 2 + 4, -bh / 2 - 3, 8, 4)
      ctx.fillRect(-bw / 2 + 4, bh / 2 - 1, 8, 4)
      ctx.fillRect(bw / 2 - 12, -bh / 2 - 3, 8, 4)
      ctx.fillRect(bw / 2 - 12, bh / 2 - 1, 8, 4)

      // sensor array
      for (let i = -2; i <= 2; i++) {
        const on = Math.abs(i) < 2
        ctx.fillStyle = on ? ACID : 'rgba(198,255,61,0.22)'
        ctx.beginPath()
        ctx.arc(bw / 2 - 2, i * 4, 1.9, 0, Math.PI * 2)
        ctx.fill()
      }

      // headlight beam
      const grad = ctx.createLinearGradient(bw / 2, 0, bw / 2 + 46, 0)
      grad.addColorStop(0, 'rgba(198,255,61,0.22)')
      grad.addColorStop(1, 'rgba(198,255,61,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(bw / 2, -6)
      ctx.lineTo(bw / 2 + 46, -16)
      ctx.lineTo(bw / 2 + 46, 16)
      ctx.lineTo(bw / 2, 6)
      ctx.closePath()
      ctx.fill()

      ctx.restore()
      painted = true
    }

    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} className="sim-canvas" />
}
