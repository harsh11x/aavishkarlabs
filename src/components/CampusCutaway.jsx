import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/* ---------- bright sky / pastel / sunshine palette; rooms stay inside the same family ---------- */

const PAPER = '#D9EEFF'
const PAPER_BRIGHT = '#FFFFFF'
const PAPER_DIM = '#C7E4FF'
const INK = '#FFFFFF'
const GRAPHITE = '#2C3666'
const STEEL = '#C9D4FF'
const OUTLINE = '#C9D4FF'
const SCREEN_BLUE = '#FFD35C'

const ROOM_W = 4.15
const ROOM_D = 3.45
const ROOM_CENTERS = {
  '01': [-2.2, 0, -1.85],
  '02': [2.2, 0, -1.85],
  '03': [-2.2, 0, 1.85],
  '04': [2.2, 0, 1.85],
}
const ROOM_META = {
  '01': { title: 'Robot Kinematics', kind: 'Classroom' },
  '02': { title: 'Build Bay', kind: 'Lab' },
  '03': { title: 'Neural Networks', kind: 'Classroom' },
  '04': { title: 'Drive Arena', kind: 'Lab' },
}

const SHIRTS = ['#2F6BFF', '#5FA0FF', '#FFC53D', '#FF7A59', '#2450E6', '#7FD9C8', '#FFFFFF', '#6C54E8', '#3FBF7F', '#FF9EBB', '#3F7BFF', '#FFD35C']
const HAIRS = ['#17120f', '#2b1c14', '#4a2e1d', '#6d4b2a', '#b48a4e', '#8a5a36', '#8f8f8f', '#d4bf94']
const SKINS = ['#f4d4b8', '#e7b48b', '#c98f63', '#a86d43', '#7b4f31', '#f0c9a6', '#d59b70', '#5f3c24']
const PANTS = ['#2B3A8F', '#33407A', '#2450E6', '#3F4E9A', '#2B4BC8', '#27305A', '#5160B8']
const CHAIR_COLORS = ['#FFC53D', '#FF7A59', '#5FA0FF', '#5FD3C0', '#B9A8FF', '#FF9EBB']

const ROOM_STYLE = {
  '01': { floor: 'wood', back: '#FFD35C', side: '#FFC53D', low: '#F5A623', trim: '#FFFFFF' },
  '02': { floor: 'lab', back: '#8FE3D3', side: '#72D6C3', low: '#4FC3B0', trim: '#FFFFFF' },
  '03': { floor: 'classroomTile', back: '#C7BEFF', side: '#B2A6FF', low: '#9689F5', trim: '#FFFFFF' },
  '04': { floor: 'arenaFloor', back: '#FFC1B3', side: '#FFA791', low: '#FF8D76', trim: '#FFFFFF' },
}

/* ---------- generated textures ---------- */

const TEXTURES = new Map()

function makeTexture(key, w, h, draw) {
  if (TEXTURES.has(key)) return TEXTURES.get(key)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  draw(ctx, w, h)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  TEXTURES.set(key, tex)
  return tex
}

function mono(ctx, size, weight = 500) {
  ctx.font = `${weight} ${size}px "IBM Plex Mono", ui-monospace, monospace`
}

function heading(ctx, size, weight = 800) {
  ctx.font = `${weight} ${size}px "Inter", "Arial Narrow", sans-serif`
}

function frame(ctx, w, h, bg, fg) {
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = fg
  ctx.lineWidth = 3
  ctx.strokeRect(10, 10, w - 20, h - 20)
}

function getBoardTexture(kind) {
  // These boards draw ivory on a deep maroon panel, or deep burgundy on an ivory card.
  const PAPER = '#FFFFFF'
  const INK = '#27305A'
  const STEEL = '#C9D4FF'
  return makeTexture(`board:${kind}`, 720, 320, (ctx, w, h) => {
    if (kind === 'arm') {
      frame(ctx, w, h, '#2B3A8F', PAPER)
      ctx.strokeStyle = 'rgba(244, 237, 224,.09)'
      ctx.lineWidth = 1
      for (let x = 36; x < w - 20; x += 36) {
        ctx.beginPath()
        ctx.moveTo(x, 96)
        ctx.lineTo(x, 268)
        ctx.stroke()
      }
      for (let y = 96; y < 270; y += 36) {
        ctx.beginPath()
        ctx.moveTo(32, y)
        ctx.lineTo(w - 32, y)
        ctx.stroke()
      }
      ctx.fillStyle = PAPER
      mono(ctx, 19, 600)
      ctx.fillText('ROOM 01 / ROBOT KINEMATICS', 36, 50)
      ctx.fillStyle = STEEL
      mono(ctx, 14, 500)
      ctx.fillText('FRAMES / JOINTS / INVERSE KINEMATICS', 36, 76)

      // two-link arm drawing
      ctx.lineCap = 'round'
      ctx.strokeStyle = PAPER
      ctx.lineWidth = 11
      ctx.beginPath()
      ctx.moveTo(180, 242)
      ctx.lineTo(276, 140)
      ctx.lineTo(430, 186)
      ctx.stroke()
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.moveTo(430, 186)
      ctx.lineTo(505, 134)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(505, 134)
      ctx.lineTo(532, 120)
      ctx.moveTo(505, 134)
      ctx.lineTo(526, 152)
      ctx.stroke()

      const joints = [
        [180, 242, 15],
        [276, 140, 12],
        [430, 186, 11],
        [505, 134, 7],
      ]
      joints.forEach(([x, y, r]) => {
        ctx.fillStyle = '#2B3A8F'
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = PAPER
        ctx.lineWidth = 4
        ctx.stroke()
        ctx.fillStyle = PAPER
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.setLineDash([5, 6])
      ctx.strokeStyle = STEEL
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(180, 242, 68, -1.55, -0.55)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(276, 140, 52, 0.28, 0.92)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = PAPER
      mono(ctx, 17, 500)
      ctx.fillText('θ₁', 196, 190)
      ctx.fillText('θ₂', 322, 160)
      ctx.fillText('x = L₁ cos θ₁ + L₂ cos(θ₁ + θ₂)', 36, 298)

      ctx.fillStyle = STEEL
      mono(ctx, 14, 500)
      ctx.fillText('EE / TARGET 04', 536, 58)
      ctx.strokeStyle = STEEL
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(604, 98)
      ctx.lineTo(604, 122)
      ctx.moveTo(592, 110)
      ctx.lineTo(616, 110)
      ctx.stroke()
      return
    }

    if (kind === 'neural') {
      frame(ctx, w, h, '#2B3A8F', PAPER)
      ctx.fillStyle = PAPER
      mono(ctx, 19, 600)
      ctx.fillText('ROOM 03 / NEURAL NETWORKS', 36, 50)
      ctx.fillStyle = STEEL
      mono(ctx, 14, 500)
      ctx.fillText('LAYERS / ACTIVATION / BACKPROP', 36, 76)

      const layers = [3, 5, 4, 2]
      const xs = [112, 276, 438, 590]
      const midY = 166
      const pts = layers.map((count, li) => {
        const gap = 42
        const startY = midY - ((count - 1) * gap) / 2
        return Array.from({ length: count }, (_, ni) => [xs[li], startY + ni * gap])
      })

      // connections
      for (let l = 0; l < pts.length - 1; l++) {
        pts[l].forEach(([x1, y1], a) => {
          pts[l + 1].forEach(([x2, y2], b) => {
            const strong = (l === 0 && a === 1 && b === 2) || (l === 1 && a === 2 && b === 1) || (l === 2 && a === 1 && b === 0)
            ctx.strokeStyle = strong ? 'rgba(244, 237, 224,.9)' : 'rgba(244, 237, 224,.22)'
            ctx.lineWidth = strong ? 3 : 1.4
            ctx.beginPath()
            ctx.moveTo(x1, y1)
            ctx.lineTo(x2, y2)
            ctx.stroke()
          })
        })
      }

      pts.forEach((layer, l) => {
        layer.forEach(([x, y], n) => {
          const lit = (l === 0 && n === 1) || (l === 1 && n === 2) || (l === 2 && n === 1) || (l === 3 && n === 0)
          ctx.fillStyle = lit ? PAPER : '#2B3A8F'
          ctx.strokeStyle = PAPER
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.arc(x, y, 11, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        })
      })

      ctx.fillStyle = STEEL
      mono(ctx, 13, 500)
      ;['INPUT', 'HIDDEN', 'HIDDEN', 'OUTPUT'].forEach((label, i) => {
        ctx.fillText(label, xs[i] - 22, 268)
      })
      ctx.fillStyle = PAPER
      mono(ctx, 18, 500)
      ctx.fillText('a = f(Wx + b)', 36, 298)
      ctx.fillStyle = STEEL
      mono(ctx, 14, 500)
      ctx.fillText('LOSS ↓ 0.041', 548, 298)
      return
    }

    if (kind === 'tools') {
      frame(ctx, w, h, '#FFFFFF', INK)
      ctx.fillStyle = INK
      mono(ctx, 19, 600)
      ctx.fillText('ROOM 02 / BUILD BAY', 36, 50)
      ctx.fillStyle = STEEL
      mono(ctx, 14, 500)
      ctx.fillText('CIRCUIT / SOLDER / TEST', 36, 76)

      // rover chassis
      ctx.strokeStyle = INK
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.roundRect(64, 122, 252, 112, 12)
      ctx.stroke()
      ctx.fillStyle = 'rgba(8, 13, 20,.06)'
      ctx.fill()

      // wheels
      ;[98, 282].forEach((x) => {
        ;[116, 240].forEach((y) => {
          ctx.fillStyle = INK
          ctx.beginPath()
          ctx.arc(x, y, 16, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = PAPER
          ctx.beginPath()
          ctx.arc(x, y, 6, 0, Math.PI * 2)
          ctx.fill()
        })
      })

      // sensor bar
      ctx.fillStyle = INK
      ctx.beginPath()
      ctx.roundRect(162, 190, 56, 20, 4)
      ctx.fill()
      ctx.fillStyle = PAPER
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.arc(172 + i * 9, 200, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }

      // controller board
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.roundRect(420, 110, 190, 138, 6)
      ctx.stroke()
      ctx.fillStyle = INK
      ctx.fillRect(486, 150, 58, 58)
      ctx.fillStyle = PAPER
      mono(ctx, 11, 600)
      ctx.fillText('MCU', 498, 183)
      ctx.strokeStyle = INK
      ctx.lineWidth = 2
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.moveTo(432, 126 + i * 22)
        ctx.lineTo(422, 126 + i * 22)
        ctx.stroke()
      }
      ctx.fillStyle = INK
      mono(ctx, 12, 500)
      ctx.fillText('5V', 398, 130)
      ctx.fillText('GND', 388, 152)
      ctx.fillText('PWM', 386, 174)
      ctx.fillText('AIN', 388, 196)

      // wires
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ;[
        [316, 146, 420, 138],
        [316, 166, 420, 162],
        [316, 190, 420, 204],
      ].forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.bezierCurveTo(x1 + 34, y1, x2 - 34, y2, x2, y2)
        ctx.stroke()
      })

      ctx.fillStyle = INK
      mono(ctx, 14, 600)
      ctx.fillText('BUILD LOG', 64, 278)
      ctx.fillStyle = STEEL
      mono(ctx, 13, 500)
      ctx.fillText('□ FLASH    □ CALIBRATE    ■ PASS', 64, 300)
      return
    }

    // slam board
    frame(ctx, w, h, '#FFFFFF', INK)
    ctx.fillStyle = INK
    mono(ctx, 19, 600)
    ctx.fillText('ROOM 04 / DRIVE ARENA', 36, 50)
    ctx.fillStyle = STEEL
    mono(ctx, 14, 500)
    ctx.fillText('MAP / LOCALISE / PLAN', 36, 76)

    const gx = 54
    const gy = 104
    const cell = 26
    const cols = 12
    const rows = 6
    ctx.strokeStyle = 'rgba(8, 13, 20,.22)'
    ctx.lineWidth = 1.2
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath()
      ctx.moveTo(gx + c * cell, gy)
      ctx.lineTo(gx + c * cell, gy + rows * cell)
      ctx.stroke()
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath()
      ctx.moveTo(gx, gy + r * cell)
      ctx.lineTo(gx + cols * cell, gy + r * cell)
      ctx.stroke()
    }
    const blocks = [
      [2, 1],
      [2, 2],
      [5, 0],
      [5, 1],
      [5, 2],
      [8, 2],
      [8, 3],
      [8, 4],
      [3, 4],
      [4, 4],
    ]
    ctx.fillStyle = INK
    blocks.forEach(([c, r]) => ctx.fillRect(gx + c * cell + 2, gy + r * cell + 2, cell - 4, cell - 4))

    // path
    ctx.strokeStyle = INK
    ctx.lineWidth = 3.5
    ctx.setLineDash([6, 5])
    ctx.beginPath()
    const route = [
      [0, 3],
      [1, 3],
      [1, 1],
      [4, 1],
      [4, 3],
      [7, 3],
      [7, 1],
      [11, 1],
    ]
    route.forEach(([c, r], i) => {
      const x = gx + c * cell + cell / 2
      const y = gy + r * cell + cell / 2
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(gx + cell / 2, gy + 3.5 * cell, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(gx + 11.5 * cell, gy + 1.5 * cell, 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(gx + 11.5 * cell, gy + 1.5 * cell, 2.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = INK
    mono(ctx, 17, 600)
    ctx.fillText('SLAM / LIVE', 440, 120)
    ctx.fillStyle = STEEL
    mono(ctx, 14, 500)
    ctx.fillText('GRID 19 × 13', 440, 148)
    ctx.fillText('PLANNER: BFS', 440, 172)
    ctx.fillText('LAP 00:08.42', 440, 196)
    ctx.fillStyle = INK
    ctx.fillRect(440, 218, 212, 2)
    ctx.fillStyle = STEEL
    mono(ctx, 13, 500)
    ctx.fillText('■ OBSTACLE   ○ GOAL   ● ROVER', 440, 246)
    ctx.fillStyle = INK
    mono(ctx, 16, 500)
    ctx.fillText('MAP → PLAN → DRIVE → REPEAT', 36, 298)
  })
}

function getArenaTexture() {
  return makeTexture('arena', 720, 480, (ctx, w, h) => {
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(8, 13, 20,.1)'
    ctx.lineWidth = 1.5
    for (let x = 0; x <= w; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 40) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    ctx.strokeStyle = INK
    ctx.lineWidth = 24
    ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + 12, 258, 144, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = PAPER
    ctx.lineWidth = 3
    ctx.setLineDash([12, 14])
    ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + 12, 258, 144, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.moveTo(w / 2 + 244, h / 2 - 12)
    ctx.lineTo(w / 2 + 272, h / 2 - 12)
    ctx.stroke()

    ctx.strokeStyle = INK
    ctx.lineWidth = 6
    ctx.strokeRect(18, 18, w - 36, h - 36)

    ctx.fillStyle = INK
    mono(ctx, 20, 600)
    ctx.fillText('DRIVE ARENA / A-04', 44, 66)
    ctx.fillStyle = STEEL
    mono(ctx, 15, 500)
    ctx.fillText('AUTONOMY LOOP / LIVE', 462, 66)

    ctx.fillStyle = INK
    mono(ctx, 14, 600)
    ctx.fillText('START', 184, 426)
    ctx.fillStyle = STEEL
    mono(ctx, 13, 500)
    ctx.fillText('NO REMOTE', 466, 426)
  })
}

function getFloorTexture() {
  return makeTexture('floor', 640, 532, (ctx, w, h) => {
    ctx.fillStyle = '#2B3A8F'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(8, 13, 20,.075)'
    ctx.lineWidth = 1.4
    const step = 53.2
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  })
}

function getPlateTexture(id) {
  const STEEL = '#5C6795'
  return makeTexture(`plate:${id}:v2`, 640, 96, (ctx, w, h) => {
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(36, 80, 230,.35)'
    ctx.lineWidth = 3
    ctx.strokeRect(4, 4, w - 8, h - 8)
    ctx.fillStyle = '#2450E6'
    heading(ctx, 46)
    ctx.fillText(id, 24, 64)
    ctx.fillStyle = 'rgba(36, 80, 230,.3)'
    ctx.fillRect(98, 24, 3, 48)
    ctx.fillStyle = '#1F2544'
    mono(ctx, 23, 600)
    ctx.fillText(ROOM_META[id].title.toUpperCase(), 118, 57)
    ctx.fillStyle = STEEL
    mono(ctx, 15, 500)
    ctx.textAlign = 'right'
    ctx.fillText(ROOM_META[id].kind.toUpperCase(), w - 22, 56)
    ctx.textAlign = 'left'
  })
}

function getBaseTexture() {
  return makeTexture('base:v2', 1024, 64, (ctx, w, h) => {
    ctx.fillStyle = '#2450E6'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#FFFFFF'
    mono(ctx, 22, 600)
    ctx.fillText('AAVISHKAR LABS / OPEN FLOOR 02 / 04 ROOMS — 02 CLASSROOMS — 02 LABS', 26, 40)
    ctx.fillStyle = '#FFD35C'
    ctx.textAlign = 'right'
    ctx.fillText('LIVE', w - 26, 40)
    ctx.textAlign = 'left'
  })
}

function statusPill(ctx, x, y, label, bg, fg, dot) {
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(x, y, 84, 28, 14)
  ctx.fill()
  ctx.fillStyle = dot
  ctx.beginPath()
  ctx.arc(x + 16, y + 14, 4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = fg
  mono(ctx, 12, 600)
  ctx.fillText(label, x + 28, y + 19)
}

function getSmartBoardTexture(kind) {
  return makeTexture(`smart:${kind}`, 720, 320, (ctx, w, h) => {
    if (kind === 'arm') {
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#2B3A8F')
      bg.addColorStop(1, '#0F1A26')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(244, 237, 224,.10)'
      ctx.lineWidth = 1
      for (let x = 32; x < w; x += 36) {
        ctx.beginPath()
        ctx.moveTo(x, 84)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 94; y < h; y += 36) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      ctx.fillStyle = 'rgba(7, 11, 17,.5)'
      ctx.fillRect(0, 0, w, 82)
      ctx.fillStyle = '#FFB23F'
      ctx.beginPath()
      ctx.roundRect(28, 22, 38, 38, 9)
      ctx.fill()
      ctx.fillStyle = '#2B3A8F'
      heading(ctx, 27)
      ctx.fillText('01', 36, 52)
      ctx.fillStyle = '#FFFFFF'
      mono(ctx, 19, 600)
      ctx.fillText('SMART BOARD / ROOM 01', 80, 41)
      ctx.fillStyle = '#FFD35C'
      mono(ctx, 13, 500)
      ctx.fillText('ROBOT KINEMATICS — LIVE LESSON', 80, 63)
      statusPill(ctx, 610, 27, 'LIVE', '#33407A', '#FFFFFF', '#FFFFFF')

      // robot arm drawing
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#FFD35C'
      ctx.lineWidth = 16
      ctx.beginPath()
      ctx.moveTo(180, 238)
      ctx.lineTo(276, 138)
      ctx.stroke()
      ctx.strokeStyle = '#FFF1D6'
      ctx.lineWidth = 14
      ctx.beginPath()
      ctx.moveTo(276, 138)
      ctx.lineTo(432, 186)
      ctx.stroke()
      ctx.strokeStyle = '#FFB23F'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(432, 186)
      ctx.lineTo(512, 134)
      ctx.stroke()
      ctx.strokeStyle = '#FFF1D6'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(512, 134)
      ctx.lineTo(540, 119)
      ctx.moveTo(512, 134)
      ctx.lineTo(534, 152)
      ctx.stroke()

      const joints = [
        [180, 238, 15, '#FFD35C'],
        [276, 138, 12, '#FFF1D6'],
        [432, 186, 11, '#FFB23F'],
        [512, 134, 8, '#FFF1D6'],
      ]
      joints.forEach(([x, y, r, c]) => {
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.arc(x, y, r * 0.5, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.fillStyle = '#2B3A8F'
      ctx.beginPath()
      ctx.roundRect(160, 248, 88, 20, 5)
      ctx.fill()

      ctx.setLineDash([5, 6])
      ctx.strokeStyle = '#FFD35C'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(180, 238, 68, -1.55, -0.55)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(276, 138, 52, 0.28, 0.92)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = '#FFFFFF'
      mono(ctx, 17, 600)
      ctx.fillText('θ₁', 198, 190)
      ctx.fillText('θ₂', 320, 160)

      const chips = [
        ['JOINT 1', '42°', '#FFD35C'],
        ['JOINT 2', '118°', '#FFF1D6'],
        ['REACH', '0.4 mm', '#FFB23F'],
      ]
      chips.forEach(([label, value, color], i) => {
        const y = 104 + i * 58
        ctx.fillStyle = 'rgba(7, 11, 17,.55)'
        ctx.beginPath()
        ctx.roundRect(568, y, 128, 48, 10)
        ctx.fill()
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect(580, y + 12, 5, 24, 2)
        ctx.fill()
        ctx.fillStyle = '#B9C4F2'
        mono(ctx, 10, 500)
        ctx.fillText(label, 596, y + 18)
        ctx.fillStyle = '#FFFFFF'
        mono(ctx, 18, 600)
        ctx.fillText(value, 596, y + 38)
      })

      ctx.fillStyle = 'rgba(7, 11, 17,.6)'
      ctx.beginPath()
      ctx.roundRect(28, 274, 466, 32, 8)
      ctx.fill()
      ctx.fillStyle = '#FFF1D6'
      mono(ctx, 15, 500)
      ctx.fillText('x = L₁ cos θ₁ + L₂ cos(θ₁ + θ₂)', 40, 295)
      return
    }

    if (kind === 'neural') {
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#FFFFFF')
      bg.addColorStop(1, '#FFF1D6')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(16, 22, 31,.08)'
      ctx.lineWidth = 1
      for (let x = 24; x < w; x += 32) {
        ctx.beginPath()
        ctx.moveTo(x, 84)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 92; y < h; y += 32) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      ctx.fillStyle = 'rgba(244, 237, 224,.86)'
      ctx.fillRect(0, 0, w, 82)
      ctx.fillStyle = '#FFD35C'
      ctx.fillRect(0, 81, w, 2)
      ctx.fillStyle = '#2F6BFF'
      ctx.beginPath()
      ctx.roundRect(28, 22, 38, 38, 9)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      heading(ctx, 27)
      ctx.fillText('03', 36, 52)
      ctx.fillStyle = '#2B3A8F'
      mono(ctx, 19, 600)
      ctx.fillText('SMART BOARD / ROOM 03', 80, 41)
      ctx.fillStyle = '#5566A8'
      mono(ctx, 13, 500)
      ctx.fillText('NEURAL NETWORKS — BACKPROP LAB', 80, 63)
      statusPill(ctx, 610, 27, 'LIVE', '#FFF1D6', '#33407A', '#33407A')

      const layers = [3, 5, 4, 2]
      const xs = [112, 276, 438, 590]
      const midY = 168
      const pts = layers.map((count, li) => {
        const gap = 40
        const startY = midY - ((count - 1) * gap) / 2
        return Array.from({ length: count }, (_, ni) => [xs[li], startY + ni * gap])
      })
      const layerColors = ['#2F6BFF', '#3F7BFF', '#2F6BFF']

      for (let l = 0; l < pts.length - 1; l++) {
        pts[l].forEach(([x1, y1], a) => {
          pts[l + 1].forEach(([x2, y2], b) => {
            const strong =
              (l === 0 && a === 1 && b === 2) ||
              (l === 1 && a === 2 && b === 1) ||
              (l === 2 && a === 1 && b === 0)
            ctx.globalAlpha = strong ? 1 : 0.22
            ctx.strokeStyle = layerColors[l]
            ctx.lineWidth = strong ? 4 : 1.5
            ctx.beginPath()
            ctx.moveTo(x1, y1)
            ctx.lineTo(x2, y2)
            ctx.stroke()
          })
        })
      }
      ctx.globalAlpha = 1

      pts.forEach((layer, l) => {
        const nodeColors = l === 0 ? ['#2F6BFF', '#FF7A59', '#2F6BFF'] : l === 1 ? ['#3F7BFF', '#2F6BFF', '#33407A', '#FFD35C', '#3F7BFF'] : l === 2 ? ['#2F6BFF', '#2F6BFF', '#33407A', '#FFD35C'] : ['#33407A', '#2450E6']
        layer.forEach(([x, y], n) => {
          const lit =
            (l === 0 && n === 1) ||
            (l === 1 && n === 2) ||
            (l === 2 && n === 1) ||
            (l === 3 && n === 0)
          if (lit) {
            ctx.fillStyle = 'rgba(16, 22, 31,.14)'
            ctx.beginPath()
            ctx.arc(x, y, 18, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = nodeColors[n % nodeColors.length]
          ctx.strokeStyle = '#FFFFFF'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.arc(x, y, lit ? 11.5 : 10, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        })
      })

      ctx.fillStyle = '#5566A8'
      mono(ctx, 11, 500)
      ;['INPUT', 'HIDDEN', 'HIDDEN', 'OUTPUT'].forEach((label, i) => {
        ctx.fillText(label, xs[i] - 20, 270)
      })
      ctx.fillStyle = '#27305A'
      mono(ctx, 18, 600)
      ctx.fillText('a = f(Wx + b)', 36, 298)
      ctx.fillStyle = '#33407A'
      ctx.beginPath()
      ctx.roundRect(556, 278, 134, 28, 14)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      mono(ctx, 13, 600)
      ctx.fillText('LOSS 0.041', 590, 297)
      return
    }

    if (kind === 'tools') {
      ctx.fillStyle = '#E5DCCB'
      ctx.fillRect(0, 0, w, h)
      // pegboard holes
      ctx.fillStyle = 'rgba(16, 22, 31,.18)'
      for (let x = 22; x < w; x += 26) {
        for (let y = 94; y < h; y += 26) {
          ctx.beginPath()
          ctx.arc(x, y, 1.7, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, w, 74)
      ctx.fillStyle = '#C9B590'
      ctx.fillRect(0, 73, w, 2)
      ctx.fillStyle = '#27305A'
      ctx.beginPath()
      ctx.roundRect(28, 18, 38, 38, 9)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      heading(ctx, 27)
      ctx.fillText('02', 36, 48)
      ctx.fillStyle = '#27305A'
      mono(ctx, 19, 600)
      ctx.fillText('WORK ORDER / ROOM 02', 80, 37)
      ctx.fillStyle = '#C9D4FF'
      mono(ctx, 13, 500)
      ctx.fillText('BUILD BAY — SOLDER / WIRE / TEST', 80, 59)
      ctx.fillStyle = '#2F6BFF'
      ctx.beginPath()
      ctx.roundRect(604, 21, 88, 28, 14)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      mono(ctx, 11, 600)
      ctx.fillText('BUILD ON', 622, 39)

      // wiring card
      ctx.fillStyle = '#FFFFFF'
      ctx.strokeStyle = '#C9B590'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(38, 96, 326, 190, 10)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#5566A8'
      mono(ctx, 12, 600)
      ctx.fillText('ROVER WIRING / REV C', 56, 120)

      // chassis
      ctx.strokeStyle = '#2F6BFF'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.roundRect(74, 150, 178, 82, 10)
      ctx.stroke()
      ctx.fillStyle = 'rgba(16, 22, 31,.08)'
      ctx.fill()
      ;[92, 234].forEach((x) => {
        ;[154, 228].forEach((y) => {
          ctx.fillStyle = '#27305A'
          ctx.beginPath()
          ctx.arc(x, y, 11, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#F1F5FF'
          ctx.beginPath()
          ctx.arc(x, y, 4, 0, Math.PI * 2)
          ctx.fill()
        })
      })
      ctx.fillStyle = '#2F6BFF'
      ctx.beginPath()
      ctx.roundRect(132, 166, 60, 16, 4)
      ctx.fill()
      ctx.fillStyle = '#FFD35C'
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.arc(141 + i * 10, 174, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
      // pcb + wires
      ctx.fillStyle = '#33407A'
      ctx.beginPath()
      ctx.roundRect(168, 196, 62, 28, 4)
      ctx.fill()
      ctx.fillStyle = '#2B3A8F'
      ctx.fillRect(188, 202, 22, 16)
      ctx.strokeStyle = '#FF7A59'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(166, 204)
      ctx.bezierCurveTo(146, 194, 142, 218, 126, 214)
      ctx.stroke()
      ctx.strokeStyle = '#2450E6'
      ctx.beginPath()
      ctx.moveTo(230, 212)
      ctx.bezierCurveTo(252, 204, 262, 222, 284, 214)
      ctx.stroke()
      ctx.fillStyle = '#5566A8'
      mono(ctx, 11, 500)
      ctx.fillText('5V', 282, 206)
      ctx.fillText('PWM', 282, 228)
      ctx.fillText('□ FLASH   ■ PASS', 56, 268)

      // screwdriver
      ctx.fillStyle = '#2F6BFF'
      ctx.beginPath()
      ctx.roundRect(402, 108, 78, 26, 10)
      ctx.fill()
      ctx.fillStyle = '#B9C4F2'
      ctx.fillRect(480, 117, 80, 8)
      ctx.fillStyle = '#33407A'
      ctx.fillRect(560, 114, 16, 14)

      // pliers
      ctx.strokeStyle = '#2450E6'
      ctx.lineWidth = 13
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(640, 158)
      ctx.lineTo(602, 208)
      ctx.moveTo(650, 158)
      ctx.lineTo(686, 206)
      ctx.stroke()
      ctx.strokeStyle = '#33407A'
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.moveTo(643, 158)
      ctx.lineTo(618, 112)
      ctx.moveTo(647, 158)
      ctx.lineTo(672, 112)
      ctx.stroke()
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(645, 159, 7, 0, Math.PI * 2)
      ctx.fill()

      // multimeter
      ctx.fillStyle = '#FFB23F'
      ctx.beginPath()
      ctx.roundRect(430, 162, 126, 106, 10)
      ctx.fill()
      ctx.fillStyle = '#27305A'
      ctx.beginPath()
      ctx.roundRect(442, 174, 102, 46, 5)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      mono(ctx, 20, 600)
      ctx.fillText('12.6V', 460, 204)
      ctx.fillStyle = '#2450E6'
      ctx.beginPath()
      ctx.arc(456, 242, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#27305A'
      ctx.beginPath()
      ctx.arc(486, 242, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#5566A8'
      mono(ctx, 10, 500)
      ctx.fillText('V / Ω', 522, 246)
      ctx.fillStyle = '#33407A'
      mono(ctx, 12, 600)
      ctx.fillText('TORQUE 0.6 N·m', 568, 198)
      ctx.fillStyle = '#C9D4FF'
      mono(ctx, 11, 500)
      ctx.fillText('SOLDER 320°C', 568, 220)
      return
    }

    // slam smart board
    const bg = ctx.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#FFFFFF')
    bg.addColorStop(1, '#FFF1D6')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(244, 237, 224,.86)'
    ctx.fillRect(0, 0, w, 82)
    ctx.fillStyle = '#FFD35C'
    ctx.fillRect(0, 81, w, 2)
    ctx.fillStyle = '#2F6BFF'
    ctx.beginPath()
    ctx.roundRect(28, 22, 38, 38, 9)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    heading(ctx, 27)
    ctx.fillText('04', 36, 52)
    ctx.fillStyle = '#2B3A8F'
    mono(ctx, 19, 600)
    ctx.fillText('SMART BOARD / ROOM 04', 80, 41)
    ctx.fillStyle = '#5566A8'
    mono(ctx, 13, 500)
    ctx.fillText('DRIVE ARENA — MAP + LOCALISE', 80, 63)
    statusPill(ctx, 610, 27, 'LIVE', '#FFF1D6', '#33407A', '#33407A')

    ctx.fillStyle = '#FFFFFF'
    ctx.strokeStyle = '#FFD35C'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(36, 97, 386, 195, 10)
    ctx.fill()
    ctx.stroke()

    const gx = 58
    const gy = 118
    const cell = 26
    const cols = 12
    const rows = 6
    ctx.strokeStyle = 'rgba(16, 22, 31,.22)'
    ctx.lineWidth = 1.2
    for (let c = 0; c <= cols; c++) {
      ctx.beginPath()
      ctx.moveTo(gx + c * cell, gy)
      ctx.lineTo(gx + c * cell, gy + rows * cell)
      ctx.stroke()
    }
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath()
      ctx.moveTo(gx, gy + r * cell)
      ctx.lineTo(gx + cols * cell, gy + r * cell)
      ctx.stroke()
    }
    const blocks = [
      [2, 1],
      [2, 2],
      [5, 0],
      [5, 1],
      [5, 2],
      [8, 2],
      [8, 3],
      [8, 4],
      [3, 4],
      [4, 4],
    ]
    blocks.forEach(([c, r], i) => {
      ctx.fillStyle = i % 3 === 0 ? '#2F6BFF' : i % 3 === 1 ? '#FFD35C' : '#FF7A59'
      ctx.beginPath()
      ctx.roundRect(gx + c * cell + 3, gy + r * cell + 3, cell - 6, cell - 6, 3)
      ctx.fill()
    })

    ctx.strokeStyle = '#2F6BFF'
    ctx.lineWidth = 4
    ctx.setLineDash([7, 5])
    ctx.beginPath()
    const route = [
      [0, 3],
      [1, 3],
      [1, 1],
      [4, 1],
      [4, 3],
      [7, 3],
      [7, 1],
      [11, 1],
    ]
    route.forEach(([c, r], i) => {
      const x = gx + c * cell + cell / 2
      const y = gy + r * cell + cell / 2
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#33407A'
    ctx.beginPath()
    ctx.arc(gx + cell / 2, gy + 3.5 * cell, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#2450E6'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.arc(gx + 11.5 * cell, gy + 1.5 * cell, 8.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#2450E6'
    ctx.beginPath()
    ctx.arc(gx + 11.5 * cell, gy + 1.5 * cell, 2.5, 0, Math.PI * 2)
    ctx.fill()

    const cards = [
      ['LAP TIME', '00:08.42', '#27305A'],
      ['PLANNER', 'BFS', '#33407A'],
    ]
    cards.forEach(([label, value, color], i) => {
      const x = 442 + i * 138
      ctx.fillStyle = '#FFFFFF'
      ctx.strokeStyle = '#FFD35C'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x, 104, 126, 68, 10)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#C9D4FF'
      mono(ctx, 10, 500)
      ctx.fillText(label, x + 12, 126)
      ctx.fillStyle = color
      mono(ctx, 22, 600)
      ctx.fillText(value, x + 12, 154)
    })
    ctx.fillStyle = '#2B3A8F'
    ctx.beginPath()
    ctx.roundRect(442, 188, 264, 82, 10)
    ctx.fill()
    ctx.fillStyle = '#FFD35C'
    mono(ctx, 12, 500)
    ctx.fillText('SENSOR FUSION', 458, 214)
    ctx.fillStyle = '#FFFFFF'
    mono(ctx, 15, 600)
    ctx.fillText('LIDAR + IMU + WHEEL ODOM', 458, 240)
    ctx.fillStyle = '#FFD35C'
    ctx.beginPath()
    ctx.arc(464, 256, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#B9C4F2'
    mono(ctx, 11, 500)
    ctx.fillText('MAP → PLAN → DRIVE → REPEAT', 476, 260)
  })
}

function getTrackArenaTexture() {
  return makeTexture('arena:v3', 720, 480, (ctx, w, h) => {
    ctx.fillStyle = '#FFF9EC'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(36, 80, 230,.10)'
    ctx.lineWidth = 1.4
    for (let x = 0; x <= w; x += 40) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += 40) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    // colored arena markers
    ctx.fillStyle = '#2F6BFF'
    ctx.beginPath()
    ctx.roundRect(64, 84, 22, 46, 6)
    ctx.fill()
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.roundRect(64, 103, 22, 8, 4)
    ctx.fill()
    ctx.fillStyle = '#FFC53D'
    ctx.beginPath()
    ctx.roundRect(634, 348, 24, 44, 6)
    ctx.fill()
    ctx.fillStyle = '#1F2544'
    ctx.beginPath()
    ctx.roundRect(634, 362, 24, 8, 4)
    ctx.fill()

    // outer track line
    ctx.strokeStyle = '#2450E6'
    ctx.lineWidth = 26
    ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + 12, 258, 144, 0, 0, Math.PI * 2)
    ctx.stroke()
    // center guide line
    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 6
    ctx.setLineDash([18, 18])
    ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + 12, 258, 144, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // start / finish chequer
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#1F2544' : '#FFFFFF'
        ctx.fillRect(94 + c * 11, 228 + r * 9, 11, 9)
      }
    }

    // border + corner blocks
    ctx.strokeStyle = '#2450E6'
    ctx.lineWidth = 6
    ctx.strokeRect(18, 18, w - 36, h - 36)
    ctx.fillStyle = '#FF6B5B'
    ctx.fillRect(18, 18, 58, 10)
    ctx.fillRect(w - 76, h - 28, 58, 10)
    ctx.fillStyle = '#FFC53D'
    ctx.fillRect(w - 76, 18, 58, 10)
    ctx.fillRect(18, h - 28, 58, 10)

    ctx.fillStyle = '#1F2544'
    mono(ctx, 20, 600)
    ctx.fillText('DRIVE ARENA / A-04', 46, 68)
    ctx.fillStyle = '#C8392B'
    mono(ctx, 14, 500)
    ctx.fillText('AUTONOMY LOOP / LIVE', 462, 68)
    ctx.fillStyle = '#C8392B'
    ctx.beginPath()
    ctx.arc(432, 62, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1F2544'
    mono(ctx, 14, 600)
    ctx.fillText('START', 186, 430)
    ctx.fillStyle = '#0B7C75'
    mono(ctx, 13, 500)
    ctx.fillText('NO REMOTE', 468, 430)
  })
}

function getRoomFloorTexture(kind) {
  return makeTexture(`roomfloor:${kind}:v2`, 640, 532, (ctx, w, h) => {
    if (kind === 'wood') {
      ctx.fillStyle = '#FFE2B3'
      ctx.fillRect(0, 0, w, h)
      const plankH = 53.2
      const tones = ['#FFE6BC', '#FBD8A4', '#FFE9C6', '#F8D29A', '#FFE2B3', '#FDDCA9']
      for (let r = 0; r < 10; r++) {
        const y = r * plankH
        ctx.fillStyle = tones[r % tones.length]
        ctx.fillRect(0, y, w, plankH)
        ctx.strokeStyle = 'rgba(160, 100, 30,.25)'
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
        const offset = r % 2 === 0 ? 0 : 160
        for (let x = offset; x <= w; x += 320) {
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x, y + plankH)
          ctx.stroke()
        }
        ctx.strokeStyle = 'rgba(160, 100, 30,.12)'
        ctx.lineWidth = 1
        for (let g = 0; g < 3; g++) {
          ctx.beginPath()
          ctx.moveTo(0, y + 12 + g * 14)
          ctx.bezierCurveTo(160, y + 6 + g * 14, 380, y + 20 + g * 14, w, y + 11 + g * 14)
          ctx.stroke()
        }
      }
      return
    }

    if (kind === 'classroomTile') {
      const step = 53.2
      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 12; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#F4F1FF' : '#E4DEFF'
          ctx.fillRect(c * step, r * step, step, step)
        }
      }
      ctx.strokeStyle = 'rgba(90, 70, 180,.16)'
      ctx.lineWidth = 1.6
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
      return
    }

    if (kind === 'lab') {
      ctx.fillStyle = '#EAF7F4'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(15, 125, 115,.14)'
      ctx.lineWidth = 2
      const step = 106.4
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
      // safety line
      ctx.fillStyle = '#FF7A59'
      ctx.fillRect(0, 478, w, 10)
      ctx.fillStyle = 'rgba(15, 125, 115,.08)'
      for (let i = 0; i < 26; i++) {
        const x = (i * 97) % w
        const y = (i * 61) % h
        ctx.beginPath()
        ctx.ellipse(x, y, 18, 4, i, 0, Math.PI * 2)
        ctx.fill()
      }
      return
    }

    // arena floor
    ctx.fillStyle = '#FFF3E4'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(200, 120, 90,.14)'
    ctx.lineWidth = 1.6
    const step = 53.2
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  })
}

/* ---------- 3D primitives ---------- */

const UP = new THREE.Vector3(0, 1, 0)

function Limb({ a, b, radius = 0.045, color = GRAPHITE }) {
  const start = new THREE.Vector3(...a)
  const end = new THREE.Vector3(...b)
  const dir = end.clone().sub(start)
  const len = dir.length()
  const mid = start.clone().add(end).multiplyScalar(0.5)
  const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize())
  return (
    <mesh position={mid} quaternion={quat}>
      <capsuleGeometry args={[radius, Math.max(0.01, len - radius * 2), 4, 8]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  )
}

function Person({
  position,
  rotation = 0,
  seated = false,
  shirt = '#5FA0FF',
  pants = '#2B3A8F',
  hair = '#2b1c14',
  skin = '#e7b48b',
  arm = 'down',
  phase = 0,
  tablet = false,
  scale = 1,
}) {
  const inner = useRef()
  useFrame(({ clock }) => {
    if (inner.current) inner.current.position.y = Math.sin(clock.elapsedTime * 1.4 + phase) * 0.008
  })

  const torsoY = seated ? 0.58 : 0.64
  const shoulderY = torsoY + 0.18
  const headY = torsoY + 0.43
  const hipY = 0.37

  const leftHand = arm === 'hold' ? [-0.13, torsoY + 0.02, -0.25] : [-0.23, torsoY - 0.19, 0.03]
  let rightHand = [0.23, torsoY - 0.19, 0.03]
  if (arm === 'raise') rightHand = [0.28, shoulderY + 0.3, -0.02]
  if (arm === 'point') rightHand = [0.42, shoulderY + 0.02, -0.28]
  if (arm === 'write') rightHand = [0.21, torsoY - 0.04, -0.24]
  if (arm === 'hold') rightHand = [0.13, torsoY + 0.02, -0.25]

  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      <group ref={inner}>
        {seated ? (
          <>
            {[-0.075, 0.075].map((x) => (
              <group key={x}>
                <Limb a={[x, hipY, 0.02]} b={[x, hipY, -0.22]} radius={0.055} color={pants} />
                <Limb a={[x, hipY, -0.22]} b={[x, 0.045, -0.24]} radius={0.05} color={pants} />
              </group>
            ))}
          </>
        ) : (
          <>
            <Limb a={[-0.075, hipY, 0.02]} b={[-0.08, 0.035, 0.03]} radius={0.055} color={pants} />
            <Limb a={[0.075, hipY, 0.02]} b={[0.08, 0.035, 0.03]} radius={0.055} color={pants} />
          </>
        )}

        <mesh position={[0, torsoY, 0]}>
          <capsuleGeometry args={[0.145, 0.27, 5, 10]} />
          <meshStandardMaterial color={shirt} roughness={0.84} />
        </mesh>

        <mesh position={[0, headY, 0]}>
          <sphereGeometry args={[0.13, 16, 14]} />
          <meshStandardMaterial color={skin} roughness={0.95} />
        </mesh>
        <mesh position={[0, headY, -0.005]}>
          <sphereGeometry args={[0.135, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial color={hair} roughness={0.95} />
        </mesh>

        <Limb a={[-0.17, shoulderY, 0]} b={leftHand} radius={0.043} color={shirt} />
        <Limb a={[0.17, shoulderY, 0]} b={rightHand} radius={0.043} color={shirt} />

        {tablet && (
          <group position={[0, torsoY + 0.015, -0.31]} rotation={[0.85, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.34, 0.024, 0.23]} />
              <meshStandardMaterial color="#27305A" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.016, 0]}>
              <planeGeometry args={[0.28, 0.18]} />
              <meshBasicMaterial color="#FFD35C" toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  )
}

function Seat({ position, color = '#5FA0FF' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.29, 0.02]}>
        <boxGeometry args={[0.34, 0.035, 0.31]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.48, 0.17]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[0.34, 0.32, 0.035]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.15, 0.02]}>
        <cylinderGeometry args={[0.025, 0.025, 0.28, 8]} />
        <meshStandardMaterial color="#33407A" roughness={0.65} metalness={0.2} />
      </mesh>
    </group>
  )
}

function Laptop({ position, rotation = 0, screen = '#FFD35C' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.3, 0.018, 0.21]} />
        <meshStandardMaterial color="#F1F5FF" roughness={0.5} metalness={0.25} />
      </mesh>
      <group position={[0, 0.125, 0.088]} rotation={[-0.24, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.3, 0.21, 0.016]} />
          <meshStandardMaterial color="#33407A" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.26, 0.17]} />
          <meshBasicMaterial color={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Desk({ position, width = 0.84, depth = 0.38, laptops = [], paper = true, top = '#2F6BFF', leg = '#33407A', screen = '#FFD35C' }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.43, 0]}>
        <boxGeometry args={[width, 0.04, depth]} />
        <meshStandardMaterial color={top} roughness={0.82} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 - 0.06), 0.21, 0]}>
          <boxGeometry args={[0.045, 0.42, depth * 0.82]} />
          <meshStandardMaterial color={leg} roughness={0.7} metalness={0.15} />
        </mesh>
      ))}
      {paper && laptops.length === 0 && (
        <mesh position={[0, 0.457, 0.02]} rotation={[0, 0.08, 0]}>
          <boxGeometry args={[0.25, 0.014, 0.17]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
        </mesh>
      )}
      {laptops.map((x) => (
        <Laptop key={x} position={[x, 0.45, -0.02]} screen={screen} />
      ))}
    </group>
  )
}

function Board({ kind, position, size }) {
  const tex = getSmartBoardTexture(kind)
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[size[0] + 0.08, size[1] + 0.08, 0.035]} />
        <meshStandardMaterial color="#27305A" roughness={0.5} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={size} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, -size[1] / 2 - 0.062, 0.015]}>
        <boxGeometry args={[size[0] * 0.96, 0.024, 0.055]} />
        <meshStandardMaterial color="#C9D4FF" roughness={0.45} metalness={0.35} />
      </mesh>
    </group>
  )
}

/* ---------- animated robots ---------- */

function BenchArm({ position, phase = 0 }) {
  const base = useRef()
  const upper = useRef()
  const fore = useRef()

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    if (base.current) base.current.rotation.y = Math.sin(t * 0.5) * 0.7
    if (upper.current) upper.current.rotation.z = -0.42 + Math.sin(t * 0.9) * 0.26
    if (fore.current) fore.current.rotation.z = 1.0 + Math.sin(t * 0.9 + 1.1) * 0.32
  })

  return (
    <group position={position} scale={0.72}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.17, 0.21, 0.12, 20]} />
        <meshStandardMaterial color="#33407A" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.15, 0.17, 0.02, 20]} />
        <meshStandardMaterial color="#F1F5FF" roughness={0.4} metalness={0.45} />
      </mesh>
      <group ref={base} position={[0, 0.13, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.09, 0.115, 0.24, 18]} />
          <meshStandardMaterial color="#5566A8" roughness={0.48} metalness={0.35} />
        </mesh>
        <group ref={upper} position={[0, 0.24, 0]}>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.11, 0.56, 0.13]} />
            <meshStandardMaterial color="#FF7A59" roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <sphereGeometry args={[0.075, 16, 14]} />
            <meshStandardMaterial color="#27305A" roughness={0.45} metalness={0.35} />
          </mesh>
          <group ref={fore} position={[0, 0.56, 0]}>
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[0.09, 0.48, 0.11]} />
              <meshStandardMaterial color="#FFD35C" roughness={0.45} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.51, 0]}>
              <boxGeometry args={[0.16, 0.075, 0.12]} />
              <meshStandardMaterial color="#F1F5FF" roughness={0.4} metalness={0.4} />
            </mesh>
            <mesh position={[-0.07, 0.59, 0]}>
              <boxGeometry args={[0.026, 0.15, 0.055]} />
              <meshStandardMaterial color="#33407A" roughness={0.5} metalness={0.3} />
            </mesh>
            <mesh position={[0.07, 0.59, 0]}>
              <boxGeometry args={[0.026, 0.15, 0.055]} />
              <meshStandardMaterial color="#33407A" roughness={0.5} metalness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

function SmallRover({ position, color = '#2F6BFF', top = '#FFFFFF', accent = '#2F6BFF', ahead = true, scale = 1 }) {
  return (
    <group position={position} rotation={[0, ahead ? 0.35 : -0.4, 0]} scale={scale}>
      <mesh position={[0, 0.09, 0]}>
        <boxGeometry args={[0.35, 0.085, 0.23]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.145, -0.02]}>
        <boxGeometry args={[0.21, 0.035, 0.15]} />
        <meshStandardMaterial color={top} roughness={0.7} />
      </mesh>
      <mesh position={[0.06, 0.18, 0.03]}>
        <cylinderGeometry args={[0.03, 0.03, 0.07, 10]} />
        <meshStandardMaterial color={accent} roughness={0.45} />
      </mesh>
      <mesh position={[-0.13, 0.1, 0]}>
        <boxGeometry args={[0.025, 0.035, 0.15]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {[-0.125, 0.125].map((x) =>
        [-0.09, 0.09].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.055, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.062, 0.062, 0.045, 14]} />
            <meshStandardMaterial color="#27305A" roughness={0.75} />
          </mesh>
        ))
      )}
    </group>
  )
}

function TrackRover({ center, rx, rz, speed = 0.55, phase = 0, pulse = false, scale = 1, bodyColor = '#2F6BFF', topColor = '#FFFFFF', sensorColor = '#FF7A59', ringColor = '#FFB23F' }) {
  const group = useRef()
  const ringRef = useRef()
  const ringMat = useRef()

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * speed + phase
    const x = center[0] + rx * Math.cos(t)
    const z = center[2] + rz * Math.sin(t)
    if (group.current) {
      group.current.position.set(x, center[1], z)
      group.current.rotation.y = Math.atan2(Math.abs(rx) * Math.sin(t), -Math.abs(rz) * Math.cos(t))
    }
    if (pulse && ringRef.current && ringMat.current) {
      const p = (clock.elapsedTime * 0.55 + phase) % 1
      ringRef.current.scale.setScalar(0.8 + p * 2.6)
      ringMat.current.opacity = (1 - p) * 0.48
    }
  })

  return (
    <group ref={group} position={center} scale={scale}>
      <mesh position={[0, 0.085, 0]}>
        <boxGeometry args={[0.25, 0.075, 0.18]} />
        <meshStandardMaterial color={bodyColor} roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.14, -0.02]}>
        <boxGeometry args={[0.15, 0.035, 0.11]} />
        <meshStandardMaterial color={topColor} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.185, 0.025]}>
        <cylinderGeometry args={[0.025, 0.025, 0.075, 10]} />
        <meshStandardMaterial color={sensorColor} roughness={0.4} />
      </mesh>
      <mesh position={[0.13, 0.105, 0]}>
        <boxGeometry args={[0.025, 0.035, 0.1]} />
        <meshStandardMaterial color={sensorColor} roughness={0.45} />
      </mesh>
      {[-0.135, 0.135].map((x) =>
        [-0.065, 0.065].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.06, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.058, 0.058, 0.04, 12]} />
            <meshStandardMaterial color="#27305A" roughness={0.8} />
          </mesh>
        ))
      )}
      {pulse && (
        <mesh ref={ringRef} position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.27, 48]} />
          <meshBasicMaterial ref={ringMat} color={ringColor} transparent opacity={0.48} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

function NetSculpture({ position }) {
  const layers = [
    [[-0.17, 0.5], [0.17, 0.62]],
    [[-0.06, 0.36], [0, 0.56], [0.06, 0.76]],
    [[-0.17, 0.5], [0.17, 0.62]],
  ]
  const colors = ['#2F6BFF', '#2F6BFF', '#33407A', '#5FA0FF', '#FFD35C', '#FF7A59']
  return (
    <group position={position}>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.17, 0.21, 0.72, 20]} />
        <meshStandardMaterial color="#2B3A8F" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.73, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 20]} />
        <meshStandardMaterial color="#F1F5FF" roughness={0.5} metalness={0.3} />
      </mesh>
      {layers.map((layer, li) =>
        layer.map(([z, y], ni) => (
          <mesh key={`${li}-${ni}`} position={[(li - 1) * 0.21, y + 0.36, z]}>
            <sphereGeometry args={[0.056, 14, 12]} />
            <meshStandardMaterial color={colors[(li * 2 + ni) % colors.length]} roughness={0.4} metalness={0.1} />
          </mesh>
        ))
      )}
      {layers.slice(0, -1).map((layer, li) =>
        layer.map(([z1, y1], a) =>
          layers[li + 1].map(([z2, y2], b) => (
            <Limb
              key={`${li}-${a}-${b}`}
              a={[(li - 1) * 0.21, y1 + 0.36, z1]}
              b={[li * 0.21, y2 + 0.36, z2]}
              radius={0.007}
              color="#B9C4F2"
            />
          ))
        )
      )}
    </group>
  )
}

function Plant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.13, 0.1, 0.28, 16]} />
        <meshStandardMaterial color="#E08A4B" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
        <meshStandardMaterial color="#33407A" roughness={0.8} />
      </mesh>
      {[
        [0, 0.58, 0, 0.18],
        [-0.12, 0.52, 0.03, 0.14],
        [0.12, 0.53, -0.02, 0.14],
        [0.03, 0.72, 0.05, 0.12],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[i * 0.3, i, i * 0.4]}>
          <sphereGeometry args={[s, 12, 10]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#3FBF7F' : '#6ED9A0'} roughness={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function Cone({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.16, 0.03, 0.16]} />
        <meshStandardMaterial color="#2F6BFF" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <coneGeometry args={[0.06, 0.16, 14]} />
        <meshStandardMaterial color="#FFD35C" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.041, 0.047, 0.035, 14]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
      </mesh>
    </group>
  )
}

/* ---------- four rooms ---------- */

function RoomShell({ id, active, onSelect, children }) {
  const center = ROOM_CENTERS[id]
  const plate = getPlateTexture(id)
  const style = ROOM_STYLE[id]
  const border = active ? '#2450E6' : '#FFFFFF'

  return (
    <group
      position={center}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}
    >
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial map={getRoomFloorTexture(style.floor)} roughness={1} />
      </mesh>

      {/* far walls, kept tall; near walls cut low so the room stays visible */}
      <mesh position={[0, 0.75, -ROOM_D / 2]}>
        <boxGeometry args={[ROOM_W, 1.5, 0.08]} />
        <meshStandardMaterial color={style.back} roughness={0.95} />
      </mesh>
      <mesh position={[-ROOM_W / 2, 0.75, 0]}>
        <boxGeometry args={[0.08, 1.5, ROOM_D]} />
        <meshStandardMaterial color={style.side} roughness={0.95} />
      </mesh>
      <mesh position={[ROOM_W / 2, 0.19, 0]}>
        <boxGeometry args={[0.07, 0.38, ROOM_D]} />
        <meshStandardMaterial color={style.low} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.15, ROOM_D / 2]}>
        <boxGeometry args={[ROOM_W, 0.3, 0.07]} />
        <meshStandardMaterial color={style.low} roughness={0.95} />
      </mesh>

      {/* dark cutaway edge + skirting board */}
      <mesh position={[0, 1.515, -ROOM_D / 2]}>
        <boxGeometry args={[ROOM_W + 0.06, 0.055, 0.12]} />
        <meshStandardMaterial color={style.trim} roughness={0.75} />
      </mesh>
      <mesh position={[-ROOM_W / 2, 1.515, 0]}>
        <boxGeometry args={[0.12, 0.055, ROOM_D + 0.06]} />
        <meshStandardMaterial color={style.trim} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.09, -ROOM_D / 2 + 0.052]}>
        <boxGeometry args={[ROOM_W - 0.14, 0.12, 0.024]} />
        <meshStandardMaterial color={style.trim} roughness={0.8} />
      </mesh>
      <mesh position={[-ROOM_W / 2 + 0.052, 0.09, 0]}>
        <boxGeometry args={[0.024, 0.12, ROOM_D - 0.14]} />
        <meshStandardMaterial color={style.trim} roughness={0.8} />
      </mesh>

      {/* active outline */}
      <group>
        {[
          [0, ROOM_D / 2, ROOM_W + 0.05, 0.06],
          [0, -ROOM_D / 2, ROOM_W + 0.05, 0.06],
        ].map(([x, z, w, d], i) => (
          <mesh key={`h${i}`} position={[x, 0.045, z]}>
            <boxGeometry args={[w, active ? 0.07 : 0.035, d]} />
            <meshStandardMaterial color={border} roughness={0.8} />
          </mesh>
        ))}
        {[
          [ROOM_W / 2, 0],
          [-ROOM_W / 2, 0],
        ].map(([x, z], i) => (
          <mesh key={`v${i}`} position={[x, 0.045, z]}>
            <boxGeometry args={[0.06, active ? 0.07 : 0.035, ROOM_D + 0.05]} />
            <meshStandardMaterial color={border} roughness={0.8} />
          </mesh>
        ))}
      </group>

      {children}

      {/* floor plate */}
      <mesh position={[0, 0.06, 1.54]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.82, 0.27]} />
        <meshBasicMaterial map={plate} toneMapped={false} />
      </mesh>
    </group>
  )
}

function LectureRoom(props) {
  const rows = [-0.15, 0.65]
  const cols = [-1.27, 0, 1.27]
  const pupils = rows.flatMap((z, r) =>
    cols.map((x, c) => ({
      x,
      z,
      r,
      c,
      arm: r === 0 && c === 2 ? 'raise' : r === 1 && c === 1 ? 'write' : 'down',
      index: r * 3 + c,
    }))
  )

  return (
    <RoomShell {...props}>
      <Board kind="arm" position={[-0.05, 0.99, -1.655]} size={[2.02, 0.82]} />
      <Plant position={[1.84, 0, -1.42]} scale={0.82} />
      <Person position={[-1.43, 0, -0.9]} arm="point" shirt="#2F6BFF" pants="#b7a58a" hair="#2b1c14" skin="#c98f63" phase={0.4} />
      {pupils.map((p) => {
        const dz = p.z + 0.34
        const idx = p.index
        return (
          <group key={idx}>
            <Desk
              position={[p.x, 0, p.z]}
              width={0.84}
              top="#2F6BFF"
              leg="#33407A"
              laptops={p.r === 1 && p.c === 1 ? [0] : []}
              screen="#FFD35C"
            />
            <Seat position={[p.x, 0, dz]} color={CHAIR_COLORS[(idx + 1) % CHAIR_COLORS.length]} />
            <Person
              position={[p.x, 0, dz]}
              seated
              arm={p.arm}
              shirt={SHIRTS[(idx * 5 + 1) % SHIRTS.length]}
              pants={PANTS[idx % PANTS.length]}
              hair={HAIRS[(idx + 1) % HAIRS.length]}
              skin={SKINS[(idx + 2) % SKINS.length]}
              phase={idx * 0.8}
            />
          </group>
        )
      })}
      {/* teacher's table with books and a pen pot */}
      <group position={[1.46, 0, -1.0]}>
        <mesh position={[0, 0.43, 0]}>
          <boxGeometry args={[0.62, 0.04, 0.36]} />
          <meshStandardMaterial color="#5FA0FF" roughness={0.8} />
        </mesh>
        {[-0.24, 0.24].map((x) => (
          <mesh key={x} position={[x, 0.21, 0]}>
            <boxGeometry args={[0.04, 0.42, 0.3]} />
            <meshStandardMaterial color="#33407A" roughness={0.75} />
          </mesh>
        ))}
        {[
          ['#2F6BFF', 0.485, -0.13, 0.28, 0.05, 0.1],
          ['#2F6BFF', 0.535, -0.1, 0.24, 0.045, -0.03],
          ['#33407A', 0.578, -0.09, 0.2, 0.04, -0.1],
        ].map(([c, y, x, lw, lh, rot], i) => (
          <mesh key={i} position={[x, y, 0.01]} rotation={[0, rot, 0]}>
            <boxGeometry args={[lw, lh, 0.18]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0.2, 0.505, 0.01]}>
          <cylinderGeometry args={[0.04, 0.04, 0.11, 12]} />
          <meshStandardMaterial color="#FFB23F" roughness={0.7} />
        </mesh>
      </group>
    </RoomShell>
  )
}

function FabRoom(props) {
  const students = [
    { pos: [-0.82, 0, -1.28], rot: Math.PI, arm: 'point', shirt: '#2F6BFF', pants: '#33407A', hair: '#2b1c14', skin: '#c98f63', phase: 0.2 },
    { pos: [0.04, 0, -1.28], rot: Math.PI, arm: 'down', shirt: '#FF7A59', pants: '#33407A', hair: '#17120f', skin: '#e7b48b', phase: 1.2 },
    { pos: [-0.34, 0, -0.26], rot: 0, arm: 'write', shirt: '#2F6BFF', pants: '#33407A', hair: '#6d4b2a', skin: '#f4d4b8', phase: 2.1 },
    { pos: [1.32, 0, -0.46], rot: -0.5, arm: 'point', shirt: '#FFD35C', pants: '#33407A', hair: '#17120f', skin: '#8d5a3b', phase: 3.0 },
    { pos: [0.22, 0, 0.88], rot: Math.PI / 2, arm: 'hold', shirt: '#2450E6', pants: '#2B3A8F', hair: '#4a2e1d', skin: '#d59b70', phase: 3.7, tablet: true },
  ]

  return (
    <RoomShell {...props}>
      <Board kind="tools" position={[-1.02, 1.0, -1.655]} size={[1.44, 0.68]} />

      {/* parts cabinet */}
      <group position={[1.36, 0, -1.4]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.6, 1.12, 0.5]} />
          <meshStandardMaterial color="#33407A" roughness={0.7} />
        </mesh>
        {[
          [0.3, '#E08A4B'],
          [0.58, '#5FA0FF'],
          [0.86, '#E08A4B'],
        ].map(([y, c]) => (
          <group key={y}>
            <mesh position={[0, y, 0.254]}>
              <boxGeometry args={[0.48, 0.22, 0.016]} />
              <meshStandardMaterial color={c} roughness={0.7} />
            </mesh>
            <mesh position={[0, y, 0.266]}>
              <boxGeometry args={[0.16, 0.025, 0.018]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* main workbench */}
      <group>
        <mesh position={[-0.34, 0.49, -0.78]}>
          <boxGeometry args={[2.55, 0.08, 0.64]} />
          <meshStandardMaterial color="#2F6BFF" roughness={0.8} />
        </mesh>
        {[-1.5, -0.34, 0.82].map((x) => (
          <mesh key={x} position={[x, 0.23, -0.78]}>
            <boxGeometry args={[0.065, 0.46, 0.5]} />
            <meshStandardMaterial color="#33407A" roughness={0.72} metalness={0.2} />
          </mesh>
        ))}
        <mesh position={[-0.34, 0.18, -0.78]}>
          <boxGeometry args={[2.2, 0.035, 0.48]} />
          <meshStandardMaterial color="#C9D4FF" roughness={0.7} metalness={0.25} />
        </mesh>
        {/* vise + parts */}
        <mesh position={[-1.5, 0.61, -0.72]}>
          <boxGeometry args={[0.18, 0.16, 0.16]} />
          <meshStandardMaterial color="#5566A8" roughness={0.45} metalness={0.4} />
        </mesh>
        {['#2450E6', '#2F6BFF', '#FFF1D6'].map((c, i) => (
          <mesh key={c} position={[-0.4 + i * 0.16, 0.555 + i * 0.008, -0.98]}>
            <boxGeometry args={[0.13, 0.07, 0.16]} />
            <meshStandardMaterial color={c} roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0.84, 0.57, -0.9]}>
          <boxGeometry args={[0.2, 0.08, 0.14]} />
          <meshStandardMaterial color="#FF7A59" roughness={0.65} />
        </mesh>
        <mesh position={[0.84, 0.625, -0.9]}>
          <boxGeometry args={[0.12, 0.025, 0.03]} />
          <meshStandardMaterial color="#33407A" roughness={0.5} />
        </mesh>
      </group>

      <BenchArm position={[-0.95, 0.53, -0.78]} phase={0.2} />
      <SmallRover position={[0.2, 0.53, -0.8]} color="#2F6BFF" top="#FFFFFF" accent="#2F6BFF" />
      <SmallRover position={[0.66, 0.53, -0.66]} color="#2450E6" top="#FFFFFF" accent="#FFF1D6" ahead={false} />

      {/* circular line track on the floor */}
      <mesh position={[-0.62, 0.022, 0.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.68, 64]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
      </mesh>
      <mesh position={[-0.62, 0.032, 0.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.555, 64]} />
        <meshBasicMaterial color="#27305A" toneMapped={false} />
      </mesh>
      <mesh position={[-0.62, 0.034, 0.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.325, 48]} />
        <meshBasicMaterial color="#2F6BFF" toneMapped={false} />
      </mesh>
      <mesh position={[-1.16, 0.045, 0.74]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.035, 0.02, 0.19]} />
        <meshBasicMaterial color="#2F6BFF" toneMapped={false} />
      </mesh>
      <TrackRover center={[-0.62, 0.05, 0.74]} rx={0.527} rz={0.527} speed={0.6} phase={0.7} bodyColor="#2F6BFF" topColor="#FFFFFF" sensorColor="#FF7A59" />
      <Cone position={[-1.46, 0, 0.36]} scale={0.9} />
      <Cone position={[0.32, 0, 0.28]} scale={0.85} />

      {students.map((s, i) => (
        <Person
          key={i}
          position={s.pos}
          rotation={s.rot}
          arm={s.arm}
          shirt={s.shirt}
          pants={s.pants}
          hair={s.hair}
          skin={s.skin}
          phase={s.phase}
          tablet={s.tablet}
        />
      ))}
    </RoomShell>
  )
}

function NeuralRoom(props) {
  const desks = [
    { x: -1.0, z: 0.0 },
    { x: 1.0, z: 0.0 },
    { x: -1.0, z: 0.76 },
    { x: 1.0, z: 0.76 },
  ]
  const students = desks.flatMap((d, i) =>
    [-0.29, 0.29].map((off, j) => ({
      x: d.x + off,
      z: d.z + 0.34,
      index: i * 2 + j,
      raise: i === 0 && j === 1,
    }))
  )

  return (
    <RoomShell {...props}>
      <Board kind="neural" position={[-0.1, 0.99, -1.655]} size={[2.05, 0.82]} />
      <NetSculpture position={[1.45, 0, -1.12]} />
      <Plant position={[-1.82, 0, -1.42]} scale={0.8} />
      <Person position={[-1.46, 0, -0.9]} arm="point" shirt="#5FA0FF" pants="#33407A" hair="#4a2e1d" skin="#e7b48b" phase={1.1} />

      {desks.map((d) => (
        <group key={`${d.x}-${d.z}`}>
          <Desk
            position={[d.x, 0, d.z]}
            width={1.18}
            depth={0.42}
            laptops={[-0.29, 0.29]}
            paper={false}
            top="#FFF1D6"
            leg="#5566A8"
            screen="#FFD35C"
          />
        </group>
      ))}

      {students.map((s) => (
        <group key={s.index}>
          <Seat position={[s.x, 0, s.z]} color={CHAIR_COLORS[(s.index + 2) % CHAIR_COLORS.length]} />
          <Person
            position={[s.x, 0, s.z]}
            seated
            arm={s.raise ? 'raise' : s.index % 3 === 0 ? 'write' : 'down'}
            shirt={SHIRTS[(s.index * 7 + 3) % SHIRTS.length]}
            pants={PANTS[(s.index + 2) % PANTS.length]}
            hair={HAIRS[(s.index + 3) % HAIRS.length]}
            skin={SKINS[(s.index + 5) % SKINS.length]}
            phase={s.index * 0.7}
          />
        </group>
      ))}
    </RoomShell>
  )
}

function ArenaRoom(props) {
  const arenaTex = getTrackArenaTexture()

  return (
    <RoomShell {...props}>
      <Board kind="slam" position={[-0.1, 0.99, -1.655]} size={[2.02, 0.82]} />

      {/* arena mat */}
      <mesh position={[-0.38, 0.026, 0.32]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.45, 1.62]} />
        <meshStandardMaterial map={arenaTex} roughness={0.94} />
      </mesh>

      {/* low barriers, cones and pylons */}
      {[
        [-1.56, 0.16, 0.05, 0.9, '#2F6BFF'],
        [0.82, 0.04, 0.05, 0.7, '#2F6BFF'],
      ].map(([x, z, w, d, c], i) => (
        <group key={i}>
          <mesh position={[x, 0.15, z]}>
            <boxGeometry args={[w, 0.2, d]} />
            <meshStandardMaterial color={c} roughness={0.55} />
          </mesh>
          <mesh position={[x + (i === 0 ? 0.027 : -0.027), 0.18, z]}>
            <boxGeometry args={[0.022, 0.07, d * 0.82]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.7} />
          </mesh>
        </group>
      ))}
      <Cone position={[-1.52, 0, 1.32]} scale={0.9} />
      <Cone position={[0.66, 0, 1.27]} scale={0.82} />
      <Cone position={[0.98, 0, -0.34]} scale={0.85} />

      {/* telemetry cart */}
      <group position={[1.35, 0, -0.82]}>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.55, 0.05, 0.42]} />
          <meshStandardMaterial color="#2F6BFF" roughness={0.8} />
        </mesh>
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.17, 0]}>
            <boxGeometry args={[0.035, 0.34, 0.34]} />
            <meshStandardMaterial color="#33407A" roughness={0.72} metalness={0.2} />
          </mesh>
        ))}
        <Laptop position={[0, 0.39, -0.02]} rotation={-0.25} screen="#FFB23F" />
      </group>

      <TrackRover
        center={[-0.38, 0.06, 0.31]}
        rx={0.88}
        rz={0.49}
        speed={0.48}
        phase={0.3}
        pulse
        scale={1.04}
        bodyColor="#2F6BFF"
        topColor="#FFFFFF"
        sensorColor="#FF7A59"
        ringColor="#FFB23F"
      />
      <SmallRover position={[0.18, 0.035, -0.26]} color="#FFB23F" top="#FFFFFF" accent="#2F6BFF" ahead={false} scale={0.8} />

      <Person position={[1.12, 0, 0.05]} rotation={-Math.PI / 2} arm="hold" tablet shirt="#2F6BFF" pants="#33407A" hair="#17120f" skin="#c98f63" phase={0.9} />
      <Person position={[1.15, 0, 0.9]} rotation={-Math.PI / 2} arm="point" shirt="#FF7A59" pants="#33407A" hair="#d4bf94" skin="#f4d4b8" phase={1.8} />
      <Person position={[-1.34, 0, 1.28]} rotation={0.25} arm="down" shirt="#3F7BFF" pants="#2B3A8F" hair="#4a2e1d" skin="#8d5a3b" phase={2.7} />
    </RoomShell>
  )
}

/* ---------- camera + scene ---------- */

const CAM_DIR = new THREE.Vector3(0.52, 0.62, 0.66).normalize()

function CameraRig({ activeId }) {
  const { camera, size } = useThree()
  const target = useRef(new THREE.Vector3(0, 0.35, 0))
  const desiredTarget = new THREE.Vector3()
  const desiredPos = new THREE.Vector3()

  useFrame(({ clock }, delta) => {
    const aspect = size.width / Math.max(size.height, 1)
    const overviewDist = Math.max(21.5, 28.8 / aspect)
    const focusDist = aspect < 0.9 ? 16 : aspect < 1.25 ? 12 : 9.2

    if (activeId && ROOM_CENTERS[activeId]) {
      const [cx, , cz] = ROOM_CENTERS[activeId]
      desiredTarget.set(cx, 0.55, cz)
      desiredPos.copy(desiredTarget).addScaledVector(CAM_DIR, focusDist)
    } else {
      desiredTarget.set(0, 0.35, 0)
      desiredPos.copy(desiredTarget).addScaledVector(CAM_DIR, overviewDist)
      desiredPos.x += Math.sin(clock.elapsedTime * 0.16) * 0.22
      desiredPos.y += Math.sin(clock.elapsedTime * 0.21) * 0.12
    }

    const k = 1 - Math.exp(-3.4 * Math.min(delta, 0.05))
    target.current.lerp(desiredTarget, k)
    camera.position.lerp(desiredPos, k)
    camera.lookAt(target.current)
  })

  return null
}

function Building({ activeId, onSelect }) {
  const baseTex = getBaseTexture()
  return (
    <group>
      {/* plinth */}
      <mesh position={[0, -0.11, 0]}>
        <boxGeometry args={[9.0, 0.22, 7.7]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[9.16, 0.06, 7.86]} />
        <meshStandardMaterial color="#2450E6" roughness={0.8} />
      </mesh>
      <mesh position={[0, -0.11, 3.856]}>
        <planeGeometry args={[4.5, 0.26]} />
        <meshBasicMaterial map={baseTex} toneMapped={false} />
      </mesh>

      <LectureRoom id="01" active={activeId === '01'} onSelect={onSelect} />
      <FabRoom id="02" active={activeId === '02'} onSelect={onSelect} />
      <NeuralRoom id="03" active={activeId === '03'} onSelect={onSelect} />
      <ArenaRoom id="04" active={activeId === '04'} onSelect={onSelect} />
    </group>
  )
}

export default function CampusCutaway({ activeId, onSelect }) {
  const wrapRef = useRef(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0].isIntersecting),
      { rootMargin: '200px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={wrapRef}
      className="campus-canvas"
      role="img"
      aria-label="Interactive 3D cutaway of four rooms: two classrooms and two robotics labs, with a teacher and students in each room."
    >
      <Canvas
        frameloop={inView ? 'always' : 'never'}
        flat
        dpr={[1, 1.75]}
        camera={{ fov: 28, position: [9.2, 11.1, 12.1], near: 0.1, far: 120 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[PAPER]} />
        <ambientLight intensity={1.05} />
        <hemisphereLight args={['#FFFFFF', '#FFE2B8', 1.0]} />
        <directionalLight position={[7, 12, 8]} intensity={1.25} color="#FFFFFF" />
        <directionalLight position={[-8, 6, -5]} intensity={0.5} color="#DCEBFF" />
        <CameraRig activeId={activeId} />
        <Building activeId={activeId} onSelect={onSelect} />
      </Canvas>
    </div>
  )
}
