import { useEffect, useRef } from 'react'

const ACID = '#c6ff3d'
const CYAN = '#4de1ff'

const COLS = 19
const ROWS = 13

function makeMaze(seed) {
  let s = seed
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  const g = Array.from({ length: ROWS }, () => Array(COLS).fill(1))
  const stack = [[1, 1]]
  g[1][1] = 0
  while (stack.length) {
    const [x, y] = stack[stack.length - 1]
    const dirs = [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ]
    for (let i = dirs.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[dirs[i], dirs[j]] = [dirs[j], dirs[i]]
    }
    let moved = false
    for (const [dx, dy] of dirs) {
      const nx = x + dx
      const ny = y + dy
      if (nx > 0 && ny > 0 && nx < COLS - 1 && ny < ROWS - 1 && g[ny][nx] === 1) {
        g[ny][nx] = 0
        g[y + dy / 2][x + dx / 2] = 0
        stack.push([nx, ny])
        moved = true
        break
      }
    }
    if (!moved) stack.pop()
  }
  return g
}

function solve(g) {
  const start = [1, 1]
  const goal = [COLS - 2, ROWS - 2]
  const key = (x, y) => y * COLS + x
  const prev = new Map()
  const seen = new Set([key(1, 1)])
  const order = [start]
  const queue = [start]
  while (queue.length) {
    const [x, y] = queue.shift()
    if (x === goal[0] && y === goal[1]) break
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue
      if (g[ny][nx] === 1) continue
      const k = key(nx, ny)
      if (seen.has(k)) continue
      seen.add(k)
      prev.set(k, [x, y])
      order.push([nx, ny])
      queue.push([nx, ny])
    }
  }
  const path = []
  let cur = goal
  while (cur) {
    path.push(cur)
    const p = prev.get(key(cur[0], cur[1]))
    if (!p) break
    cur = p
  }
  path.reverse()
  return { order, path, goal }
}

export default function MazeSolver() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let raf = 0
    let running = true
    let painted = false
    let w = 0
    let h = 0
    let last = performance.now()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let maze = []
    let order = []
    let path = []
    let goal = [0, 0]
    let phase = 'explore'
    let progress = 0
    let phaseTime = 0
    let seed = 7

    const reset = () => {
      seed = (seed * 48271 + 11) % 2147483647
      maze = makeMaze(seed)
      const res = solve(maze)
      order = res.order
      path = res.path
      goal = res.goal
      phase = 'explore'
      progress = 0
      phaseTime = 0
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    reset()

    const io = new IntersectionObserver((entries) => {
      running = entries[0].isIntersecting
      last = performance.now()
    })
    io.observe(canvas)

    const draw = (now) => {
      raf = requestAnimationFrame(draw)
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      if (!maze.length) return
      if (!running && painted) return

      phaseTime += dt

      if (phase === 'explore') {
        progress += dt * 46
        if (progress >= order.length) {
          progress = order.length
          phase = 'solve'
          phaseTime = 0
        }
      } else if (phase === 'solve') {
        progress += dt * 34
        if (progress >= path.length) {
          progress = path.length
          phase = 'run'
          phaseTime = 0
        }
      } else if (phase === 'run') {
        progress += dt * 9
        if (progress >= path.length + 6) {
          phase = 'hold'
          phaseTime = 0
        }
      } else if (phase === 'hold' && phaseTime > 1.5) {
        reset()
      }

      const pad = 10
      const cell = Math.min((w - pad * 2) / COLS, (h - pad * 2) / ROWS)
      const ox = (w - cell * COLS) / 2
      const oy = (h - cell * ROWS) / 2
      const cx = (x) => ox + x * cell + cell / 2
      const cy = (y) => oy + y * cell + cell / 2

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#06090b'
      ctx.fillRect(0, 0, w, h)

      // walls
      for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (maze[y][x] !== 1) continue
          ctx.fillStyle = 'rgba(255,255,255,0.085)'
          ctx.beginPath()
          ctx.roundRect(ox + x * cell + 0.6, oy + y * cell + 0.6, cell - 1.2, cell - 1.2, 1.6)
          ctx.fill()
        }
      }

      // explored cells
      const shown = Math.floor(progress)
      for (let i = 0; i < Math.min(shown, order.length); i++) {
        const [x, y] = order[i]
        const a = 0.05 + (i / order.length) * 0.1
        ctx.fillStyle = `rgba(77,225,255,${a})`
        ctx.fillRect(ox + x * cell + 1, oy + y * cell + 1, cell - 2, cell - 2)
      }

      // frontier pulse
      if (phase === 'explore' && shown > 0 && shown < order.length) {
        const [fx, fy] = order[shown - 1]
        ctx.save()
        ctx.shadowColor = CYAN
        ctx.shadowBlur = 16
        ctx.fillStyle = CYAN
        ctx.beginPath()
        ctx.arc(cx(fx), cy(fy), cell * 0.22, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // solution path
      if (phase !== 'explore' && path.length > 1) {
        const count = Math.min(Math.floor(progress), path.length)
        ctx.save()
        ctx.shadowColor = ACID
        ctx.shadowBlur = 12
        ctx.strokeStyle = ACID
        ctx.lineWidth = Math.max(2, cell * 0.16)
        ctx.lineJoin = 'round'
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(cx(path[0][0]), cy(path[0][1]))
        for (let i = 1; i < count; i++) ctx.lineTo(cx(path[i][0]), cy(path[i][1]))
        ctx.stroke()
        ctx.restore()
      }

      // start marker
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 1.4
      ctx.strokeRect(cx(1) - cell * 0.3, cy(1) - cell * 0.3, cell * 0.6, cell * 0.6)

      // goal marker
      const pulse = 0.5 + Math.sin(now / 320) * 0.5
      ctx.save()
      ctx.shadowColor = ACID
      ctx.shadowBlur = 10 + pulse * 14
      ctx.strokeStyle = ACID
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(cx(goal[0]), cy(goal[1]), cell * (0.26 + pulse * 0.08), 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // bot
      let bx = path[0][0]
      let by = path[0][1]
      if (phase === 'run' || phase === 'hold') {
        const idx = Math.min(Math.floor(progress), path.length - 1)
        bx = path[idx][0]
        by = path[idx][1]
      } else if (phase === 'solve') {
        const idx = Math.max(0, Math.min(Math.floor(progress) - 1, path.length - 1))
        bx = path[idx][0]
        by = path[idx][1]
      }
      ctx.save()
      ctx.shadowColor = ACID
      ctx.shadowBlur = 20
      ctx.fillStyle = '#eaffb0'
      ctx.beginPath()
      ctx.arc(cx(bx), cy(by), cell * 0.24, 0, Math.PI * 2)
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
