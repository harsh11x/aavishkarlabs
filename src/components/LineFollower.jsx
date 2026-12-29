import { useEffect, useRef, useState } from 'react'

const ACID = '#2450E6'
const CYAN = '#FFC53D'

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
  const [playing, setPlaying] = useState(true)
  const [kd, setKd] = useState(0.35)
  const [speedMul, setSpeedMul] = useState(1)
  const [resetKey, setResetKey] = useState(0)
  const [tele, setTele] = useState({ err: 0, steer: 0, speed: 0 })

  const cfg = useRef({ playing: true, kd: 0.35, speedMul: 1 })
  useEffect(() => {
    cfg.current = { playing, kd, speedMul }
  }, [playing, kd, speedMul])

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
    let prevErr = 0
    let last = performance.now()
    let teleClock = 0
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
      prevErr = 0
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
      const rawDt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!pts.length) return
      if (!running && painted) return

      const dt = cfg.current.playing ? rawDt : 0

      // --- steering: nearest path point -> look-ahead aim -> PD controller ---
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

      if (dt > 0) {
        const kp = 5.2
        const deriv = dt > 0 ? (diff - prevErr) / dt : 0
        prevErr = diff
        // High D gain damps overshoot. Low D gain lets the bot swing across the line.
        let rate = kp * diff + cfg.current.kd * deriv
        const maxRate = 3.6
        rate = Math.max(-maxRate, Math.min(maxRate, rate))
        bot.a += rate * dt

        const baseSpeed = Math.min(w, h) * 0.34 * cfg.current.speedMul
        const turnPenalty = 1 - Math.min(Math.abs(diff) * 0.35, 0.35)
        const speed = baseSpeed * turnPenalty
        bot.x += Math.cos(bot.a) * speed * dt
        bot.y += Math.sin(bot.a) * speed * dt

        trail.push({ x: bot.x, y: bot.y })
        if (trail.length > 90) trail.shift()

        teleClock += dt
        if (teleClock > 0.1) {
          teleClock = 0
          setTele({
            err: (diff * 180) / Math.PI,
            steer: rate,
            speed: (speed / Math.max(w, h)) * 3.2,
          })
        }
      }

      // --- render ---
      ctx.clearRect(0, 0, w, h)
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.75)
      bg.addColorStop(0, '#EAF6FF')
      bg.addColorStop(1, '#BFE3FF')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      // dot grid
      ctx.fillStyle = 'rgba(36, 80, 230,0.10)'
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
      ctx.strokeStyle = 'rgba(36, 80, 230,0.06)'
      ctx.lineWidth = 40
      ctx.stroke()
      ctx.strokeStyle = 'rgba(36, 80, 230,0.09)'
      ctx.lineWidth = 22
      ctx.stroke()
      ctx.strokeStyle = 'rgba(36, 80, 230,0.13)'
      ctx.lineWidth = 10
      ctx.stroke()
      ctx.save()
      ctx.shadowColor = ACID
      ctx.shadowBlur = 16
      ctx.strokeStyle = ACID
      ctx.lineWidth = 2.2
      ctx.stroke()
      ctx.restore()

      // animated direction ticks on the track
      const tickOffset = (now / 90) % 64
      ctx.save()
      ctx.strokeStyle = 'rgba(36, 80, 230,0.35)'
      ctx.lineWidth = 1.2
      for (let i = Math.floor(tickOffset); i < pts.length; i += 16) {
        const p = pts[i % pts.length]
        const q = pts[(i + 2) % pts.length]
        const ang = Math.atan2(q.y - p.y, q.x - p.x)
        ctx.beginPath()
        ctx.moveTo(p.x + Math.cos(ang) * 3, p.y + Math.sin(ang) * 3)
        ctx.lineTo(p.x - Math.cos(ang) * 3, p.y - Math.sin(ang) * 3)
        ctx.stroke()
      }
      ctx.restore()

      // trail
      for (let i = 1; i < trail.length; i++) {
        const a = i / trail.length
        ctx.beginPath()
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y)
        ctx.lineTo(trail[i].x, trail[i].y)
        ctx.strokeStyle = `rgba(255, 107, 91,${a * 0.55})`
        ctx.lineWidth = 1 + a * 2.6
        ctx.stroke()
      }

      // bot
      ctx.save()
      ctx.translate(bot.x, bot.y)
      ctx.rotate(bot.a)

      ctx.save()
      ctx.shadowColor = CYAN
      ctx.shadowBlur = 28
      ctx.fillStyle = 'rgba(255, 197, 61,0.35)'
      ctx.beginPath()
      ctx.ellipse(0, 0, 23, 17, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // chassis
      const bw = 32
      const bh = 21
      ctx.fillStyle = '#FFC53D'
      ctx.beginPath()
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 5)
      ctx.fill()
      ctx.fillStyle = '#1F2544'
      ctx.beginPath()
      ctx.roundRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 6, 3)
      ctx.fill()

      // wheels
      ctx.fillStyle = '#1F2544'
      ctx.fillRect(-bw / 2 + 4, -bh / 2 - 3, 8, 4)
      ctx.fillRect(-bw / 2 + 4, bh / 2 - 1, 8, 4)
      ctx.fillRect(bw / 2 - 12, -bh / 2 - 3, 8, 4)
      ctx.fillRect(bw / 2 - 12, bh / 2 - 1, 8, 4)

      // sensor array: 5 IR channels, outer ones off in normal tracking
      for (let i = -2; i <= 2; i++) {
        const on = Math.abs(i) < 2
        ctx.fillStyle = on ? '#1F2544' : 'rgba(31, 37, 68,0.3)'
        ctx.beginPath()
        ctx.arc(bw / 2 - 2, i * 4, 1.9, 0, Math.PI * 2)
        ctx.fill()
      }

      // headlight beam
      const grad = ctx.createLinearGradient(bw / 2, 0, bw / 2 + 48, 0)
      grad.addColorStop(0, 'rgba(255, 197, 61,0.5)')
      grad.addColorStop(1, 'rgba(255, 197, 61,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(bw / 2, -6)
      ctx.lineTo(bw / 2 + 48, -16)
      ctx.lineTo(bw / 2 + 48, 16)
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
  }, [resetKey])

  return (
    <div className="sim__body">
      <div className="sim__canvaswrap">
        <canvas ref={canvasRef} className="sim-canvas" />
        <div className="sim__hud">
          <span>ERR {tele.err.toFixed(1)}°</span>
          <span>STEER {tele.steer.toFixed(2)} rad/s</span>
          <span>{tele.speed.toFixed(2)} m/s</span>
        </div>
      </div>
      <div className="sim__controls">
        <button className="simbtn simbtn--primary" onClick={() => setPlaying((p) => !p)}>
          {playing ? '❚❚ Pause' : '▶ Run'}
        </button>
        <button className="simbtn" onClick={() => setResetKey((k) => k + 1)}>
          ↺ Restart
        </button>
        <label className="simctl">
          <span>D gain</span>
          <input
            type="range"
            min="0"
            max="0.6"
            step="0.01"
            value={kd}
            onChange={(e) => setKd(parseFloat(e.target.value))}
          />
          <em>{kd.toFixed(2)}</em>
        </label>
        <label className="simctl">
          <span>Speed</span>
          <input
            type="range"
            min="0.5"
            max="1.6"
            step="0.05"
            value={speedMul}
            onChange={(e) => setSpeedMul(parseFloat(e.target.value))}
          />
          <em>{speedMul.toFixed(2)}×</em>
        </label>
      </div>
    </div>
  )
}
