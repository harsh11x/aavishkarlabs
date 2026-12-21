import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/* ---------- burgundy / ivory shell palette; rooms stay inside the same family ---------- */

const PAPER = '#790B13'
const PAPER_BRIGHT = '#8A0F18'
const PAPER_DIM = '#650910'
const INK = '#FFF0DC'
const GRAPHITE = '#EFD6BF'
const STEEL = '#D8B7A4'
const OUTLINE = '#B98A7F'
const SCREEN_BLUE = '#E3A98A'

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

const SHIRTS = ['#8A0F18', '#B5654F', '#D08B6C', '#E3A98A', '#6B0910', '#C97A5E', '#FFF0DC', '#5A070D', '#A5524C', '#D8A98E', '#7E121B', '#E8C2A6']
const HAIRS = ['#17120f', '#2b1c14', '#4a2e1d', '#6d4b2a', '#b48a4e', '#8a5a36', '#8f8f8f', '#d4bf94']
const SKINS = ['#f4d4b8', '#e7b48b', '#c98f63', '#a86d43', '#7b4f31', '#f0c9a6', '#d59b70', '#5f3c24']
const PANTS = ['#3B050A', '#4A0A10', '#2B0408', '#56070C', '#5C0D14', '#38060B', '#7E4544']
const CHAIR_COLORS = ['#B5654F', '#790B13', '#C97A5E', '#8E3A3F', '#D08B6C', '#6B0910']

const ROOM_STYLE = {
  '01': { floor: 'wood', back: '#8A0F18', side: '#7E0D15', low: '#650910', trim: '#FFF0DC' },
  '02': { floor: 'lab', back: '#6E0A11', side: '#85101A', low: '#5C080E', trim: '#FFF0DC' },
  '03': { floor: 'classroomTile', back: '#8E1620', side: '#7F121B', low: '#680B12', trim: '#FFF0DC' },
  '04': { floor: 'arenaFloor', back: '#7A141C', side: '#6D1017', low: '#57090F', trim: '#FFF0DC' },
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

function heading(ctx, size, weight = 700) {
  ctx.font = `${weight} ${size}px "Anton", "Arial Narrow", Impact, sans-serif`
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
  const PAPER = '#FFF0DC'
  const INK = '#3A060B'
  const STEEL = '#9A4A45'
  return makeTexture(`board:${kind}`, 720, 320, (ctx, w, h) => {
    if (kind === 'arm') {
      frame(ctx, w, h, '#2E0408', PAPER)
      ctx.strokeStyle = 'rgba(255,240,220,.09)'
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
        ctx.fillStyle = '#2E0408'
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
      frame(ctx, w, h, '#2E0408', PAPER)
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
            ctx.strokeStyle = strong ? 'rgba(255,240,220,.9)' : 'rgba(255,240,220,.22)'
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
          ctx.fillStyle = lit ? PAPER : '#2E0408'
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
      frame(ctx, w, h, '#FFF0DC', INK)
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
      ctx.fillStyle = 'rgba(46,4,9,.06)'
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
    frame(ctx, w, h, '#FFF0DC', INK)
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
    ctx.strokeStyle = 'rgba(46,4,9,.22)'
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
    ctx.strokeStyle = 'rgba(46,4,9,.1)'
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
    ctx.fillStyle = '#5C0810'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(46,4,9,.075)'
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
  const STEEL = '#9A4A45'
  return makeTexture(`plate:${id}`, 640, 96, (ctx, w, h) => {
    ctx.fillStyle = INK
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(121,11,19,.45)'
    ctx.lineWidth = 2
    ctx.strokeRect(4, 4, w - 8, h - 8)
    ctx.fillStyle = PAPER
    heading(ctx, 48)
    ctx.fillText(id, 24, 65)
    ctx.fillStyle = 'rgba(121,11,19,.35)'
    ctx.fillRect(94, 24, 2, 48)
    ctx.fillStyle = PAPER
    mono(ctx, 23, 600)
    ctx.fillText(ROOM_META[id].title.toUpperCase(), 116, 58)
    ctx.fillStyle = STEEL
    mono(ctx, 15, 500)
    ctx.textAlign = 'right'
    ctx.fillText(ROOM_META[id].kind.toUpperCase(), w - 22, 56)
    ctx.textAlign = 'left'
  })
}

function getBaseTexture() {
  const STEEL = '#9A4A45'
  return makeTexture('base', 1024, 64, (ctx, w, h) => {
    ctx.fillStyle = INK
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = PAPER
    mono(ctx, 22, 600)
    ctx.fillText('AAVISHKAR LABS / OPEN FLOOR 02 / 04 ROOMS — 02 CLASSROOMS — 02 LABS', 26, 40)
    ctx.fillStyle = STEEL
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
      bg.addColorStop(0, '#3B050A')
      bg.addColorStop(1, '#5A0810')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(255,240,220,.10)'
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

      ctx.fillStyle = 'rgba(43,4,8,.5)'
      ctx.fillRect(0, 0, w, 82)
      ctx.fillStyle = '#D08B6C'
      ctx.beginPath()
      ctx.roundRect(28, 22, 38, 38, 9)
      ctx.fill()
      ctx.fillStyle = '#3B050A'
      heading(ctx, 27)
      ctx.fillText('01', 36, 52)
      ctx.fillStyle = '#FFF0DC'
      mono(ctx, 19, 600)
      ctx.fillText('SMART BOARD / ROOM 01', 80, 41)
      ctx.fillStyle = '#E3A98A'
      mono(ctx, 13, 500)
      ctx.fillText('ROBOT KINEMATICS — LIVE LESSON', 80, 63)
      statusPill(ctx, 610, 27, 'LIVE', '#6B0910', '#FFF0DC', '#FFF0DC')

      // robot arm drawing
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#E3A98A'
      ctx.lineWidth = 16
      ctx.beginPath()
      ctx.moveTo(180, 238)
      ctx.lineTo(276, 138)
      ctx.stroke()
      ctx.strokeStyle = '#F3DDC8'
      ctx.lineWidth = 14
      ctx.beginPath()
      ctx.moveTo(276, 138)
      ctx.lineTo(432, 186)
      ctx.stroke()
      ctx.strokeStyle = '#D08B6C'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.moveTo(432, 186)
      ctx.lineTo(512, 134)
      ctx.stroke()
      ctx.strokeStyle = '#F3DDC8'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(512, 134)
      ctx.lineTo(540, 119)
      ctx.moveTo(512, 134)
      ctx.lineTo(534, 152)
      ctx.stroke()

      const joints = [
        [180, 238, 15, '#E3A98A'],
        [276, 138, 12, '#F3DDC8'],
        [432, 186, 11, '#D08B6C'],
        [512, 134, 8, '#F3DDC8'],
      ]
      joints.forEach(([x, y, r, c]) => {
        ctx.fillStyle = '#FFF0DC'
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = c
        ctx.beginPath()
        ctx.arc(x, y, r * 0.5, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.fillStyle = '#3B050A'
      ctx.beginPath()
      ctx.roundRect(160, 248, 88, 20, 5)
      ctx.fill()

      ctx.setLineDash([5, 6])
      ctx.strokeStyle = '#E3A98A'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(180, 238, 68, -1.55, -0.55)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(276, 138, 52, 0.28, 0.92)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = '#FFF0DC'
      mono(ctx, 17, 600)
      ctx.fillText('θ₁', 198, 190)
      ctx.fillText('θ₂', 320, 160)

      const chips = [
        ['JOINT 1', '42°', '#E3A98A'],
        ['JOINT 2', '118°', '#F3DDC8'],
        ['REACH', '0.4 mm', '#D08B6C'],
      ]
      chips.forEach(([label, value, color], i) => {
        const y = 104 + i * 58
        ctx.fillStyle = 'rgba(43,4,8,.55)'
        ctx.beginPath()
        ctx.roundRect(568, y, 128, 48, 10)
        ctx.fill()
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect(580, y + 12, 5, 24, 2)
        ctx.fill()
        ctx.fillStyle = '#D8B7A4'
        mono(ctx, 10, 500)
        ctx.fillText(label, 596, y + 18)
        ctx.fillStyle = '#FFF0DC'
        mono(ctx, 18, 600)
        ctx.fillText(value, 596, y + 38)
      })

      ctx.fillStyle = 'rgba(43,4,8,.6)'
      ctx.beginPath()
      ctx.roundRect(28, 274, 466, 32, 8)
      ctx.fill()
      ctx.fillStyle = '#F3DDC8'
      mono(ctx, 15, 500)
      ctx.fillText('x = L₁ cos θ₁ + L₂ cos(θ₁ + θ₂)', 40, 295)
      return
    }

    if (kind === 'neural') {
      const bg = ctx.createLinearGradient(0, 0, w, h)
      bg.addColorStop(0, '#FFF0DC')
      bg.addColorStop(1, '#F3DDC8')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(121,11,19,.08)'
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

      ctx.fillStyle = 'rgba(255,240,220,.86)'
      ctx.fillRect(0, 0, w, 82)
      ctx.fillStyle = '#E3A98A'
      ctx.fillRect(0, 81, w, 2)
      ctx.fillStyle = '#A5524C'
      ctx.beginPath()
      ctx.roundRect(28, 22, 38, 38, 9)
      ctx.fill()
      ctx.fillStyle = '#FFF0DC'
      heading(ctx, 27)
      ctx.fillText('03', 36, 52)
      ctx.fillStyle = '#2B0408'
      mono(ctx, 19, 600)
      ctx.fillText('SMART BOARD / ROOM 03', 80, 41)
      ctx.fillStyle = '#7E4544'
      mono(ctx, 13, 500)
      ctx.fillText('NEURAL NETWORKS — BACKPROP LAB', 80, 63)
      statusPill(ctx, 610, 27, 'LIVE', '#F3DDC8', '#6B0910', '#6B0910')

      const layers = [3, 5, 4, 2]
      const xs = [112, 276, 438, 590]
      const midY = 168
      const pts = layers.map((count, li) => {
        const gap = 40
        const startY = midY - ((count - 1) * gap) / 2
        return Array.from({ length: count }, (_, ni) => [xs[li], startY + ni * gap])
      })
      const layerColors = ['#A5524C', '#8E3A3F', '#A5524C']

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
        const nodeColors = l === 0 ? ['#A5524C', '#C97A5E', '#A5524C'] : l === 1 ? ['#8E3A3F', '#A5524C', '#6B0910', '#E3A98A', '#8E3A3F'] : l === 2 ? ['#A5524C', '#A5524C', '#6B0910', '#E3A98A'] : ['#6B0910', '#8E2A2E']
        layer.forEach(([x, y], n) => {
          const lit =
            (l === 0 && n === 1) ||
            (l === 1 && n === 2) ||
            (l === 2 && n === 1) ||
            (l === 3 && n === 0)
          if (lit) {
            ctx.fillStyle = 'rgba(121,11,19,.14)'
            ctx.beginPath()
            ctx.arc(x, y, 18, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.fillStyle = nodeColors[n % nodeColors.length]
          ctx.strokeStyle = '#FFF0DC'
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.arc(x, y, lit ? 11.5 : 10, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        })
      })

      ctx.fillStyle = '#7E4544'
      mono(ctx, 11, 500)
      ;['INPUT', 'HIDDEN', 'HIDDEN', 'OUTPUT'].forEach((label, i) => {
        ctx.fillText(label, xs[i] - 20, 270)
      })
      ctx.fillStyle = '#790B13'
      mono(ctx, 18, 600)
      ctx.fillText('a = f(Wx + b)', 36, 298)
      ctx.fillStyle = '#6B0910'
      ctx.beginPath()
      ctx.roundRect(556, 278, 134, 28, 14)
      ctx.fill()
      ctx.fillStyle = '#FFF0DC'
      mono(ctx, 13, 600)
      ctx.fillText('LOSS 0.041', 590, 297)
      return
    }

    if (kind === 'tools') {
      ctx.fillStyle = '#F0D3BA'
      ctx.fillRect(0, 0, w, h)
      // pegboard holes
      ctx.fillStyle = 'rgba(121,11,19,.18)'
      for (let x = 22; x < w; x += 26) {
        for (let y = 94; y < h; y += 26) {
          ctx.beginPath()
          ctx.arc(x, y, 1.7, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.fillStyle = '#FFF0DC'
      ctx.fillRect(0, 0, w, 74)
      ctx.fillStyle = '#D8A98E'
      ctx.fillRect(0, 73, w, 2)
      ctx.fillStyle = '#790B13'
      ctx.beginPath()
      ctx.roundRect(28, 18, 38, 38, 9)
      ctx.fill()
      ctx.fillStyle = '#FFF0DC'
      heading(ctx, 27)
      ctx.fillText('02', 36, 48)
      ctx.fillStyle = '#3A060B'
      mono(ctx, 19, 600)
      ctx.fillText('WORK ORDER / ROOM 02', 80, 37)
      ctx.fillStyle = '#9A4A45'
      mono(ctx, 13, 500)
      ctx.fillText('BUILD BAY — SOLDER / WIRE / TEST', 80, 59)
      ctx.fillStyle = '#A5524C'
      ctx.beginPath()
      ctx.roundRect(604, 21, 88, 28, 14)
      ctx.fill()
      ctx.fillStyle = '#FFF0DC'
      mono(ctx, 11, 600)
      ctx.fillText('BUILD ON', 622, 39)

      // wiring card
      ctx.fillStyle = '#FFF0DC'
      ctx.strokeStyle = '#D8A98E'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(38, 96, 326, 190, 10)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#7E4544'
      mono(ctx, 12, 600)
      ctx.fillText('ROVER WIRING / REV C', 56, 120)

      // chassis
      ctx.strokeStyle = '#A5524C'
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.roundRect(74, 150, 178, 82, 10)
      ctx.stroke()
      ctx.fillStyle = 'rgba(121,11,19,.08)'
      ctx.fill()
      ;[92, 234].forEach((x) => {
        ;[154, 228].forEach((y) => {
          ctx.fillStyle = '#3A060B'
          ctx.beginPath()
          ctx.arc(x, y, 11, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = '#EAD0BB'
          ctx.beginPath()
          ctx.arc(x, y, 4, 0, Math.PI * 2)
          ctx.fill()
        })
      })
      ctx.fillStyle = '#A5524C'
      ctx.beginPath()
      ctx.roundRect(132, 166, 60, 16, 4)
      ctx.fill()
      ctx.fillStyle = '#E3A98A'
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.arc(141 + i * 10, 174, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }
      // pcb + wires
      ctx.fillStyle = '#6B0910'
      ctx.beginPath()
      ctx.roundRect(168, 196, 62, 28, 4)
      ctx.fill()
      ctx.fillStyle = '#2B0408'
      ctx.fillRect(188, 202, 22, 16)
      ctx.strokeStyle = '#C97A5E'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(166, 204)
      ctx.bezierCurveTo(146, 194, 142, 218, 126, 214)
      ctx.stroke()
      ctx.strokeStyle = '#8E2A2E'
      ctx.beginPath()
      ctx.moveTo(230, 212)
      ctx.bezierCurveTo(252, 204, 262, 222, 284, 214)
      ctx.stroke()
      ctx.fillStyle = '#7E4544'
      mono(ctx, 11, 500)
      ctx.fillText('5V', 282, 206)
      ctx.fillText('PWM', 282, 228)
      ctx.fillText('□ FLASH   ■ PASS', 56, 268)

      // screwdriver
      ctx.fillStyle = '#A5524C'
      ctx.beginPath()
      ctx.roundRect(402, 108, 78, 26, 10)
      ctx.fill()
      ctx.fillStyle = '#D8B7A4'
      ctx.fillRect(480, 117, 80, 8)
      ctx.fillStyle = '#4A0A10'
      ctx.fillRect(560, 114, 16, 14)

      // pliers
      ctx.strokeStyle = '#8E2A2E'
      ctx.lineWidth = 13
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(640, 158)
      ctx.lineTo(602, 208)
      ctx.moveTo(650, 158)
      ctx.lineTo(686, 206)
      ctx.stroke()
      ctx.strokeStyle = '#4A0A10'
      ctx.lineWidth = 10
      ctx.beginPath()
      ctx.moveTo(643, 158)
      ctx.lineTo(618, 112)
      ctx.moveTo(647, 158)
      ctx.lineTo(672, 112)
      ctx.stroke()
      ctx.fillStyle = '#FFF0DC'
      ctx.beginPath()
      ctx.arc(645, 159, 7, 0, Math.PI * 2)
      ctx.fill()

      // multimeter
      ctx.fillStyle = '#D08B6C'
      ctx.beginPath()
      ctx.roundRect(430, 162, 126, 106, 10)
      ctx.fill()
      ctx.fillStyle = '#3A060B'
      ctx.beginPath()
      ctx.roundRect(442, 174, 102, 46, 5)
      ctx.fill()
      ctx.fillStyle = '#FFF0DC'
      mono(ctx, 20, 600)
      ctx.fillText('12.6V', 460, 204)
      ctx.fillStyle = '#8E2A2E'
      ctx.beginPath()
      ctx.arc(456, 242, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#3A060B'
      ctx.beginPath()
      ctx.arc(486, 242, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#7E4544'
      mono(ctx, 10, 500)
      ctx.fillText('V / Ω', 522, 246)
      ctx.fillStyle = '#4A0A10'
      mono(ctx, 12, 600)
      ctx.fillText('TORQUE 0.6 N·m', 568, 198)
      ctx.fillStyle = '#9A4A45'
      mono(ctx, 11, 500)
      ctx.fillText('SOLDER 320°C', 568, 220)
      return
    }

    // slam smart board
    const bg = ctx.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, '#FFF0DC')
    bg.addColorStop(1, '#F3DDC8')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = 'rgba(255,240,220,.86)'
    ctx.fillRect(0, 0, w, 82)
    ctx.fillStyle = '#E3A98A'
    ctx.fillRect(0, 81, w, 2)
    ctx.fillStyle = '#A5524C'
    ctx.beginPath()
    ctx.roundRect(28, 22, 38, 38, 9)
    ctx.fill()
    ctx.fillStyle = '#FFF0DC'
    heading(ctx, 27)
    ctx.fillText('04', 36, 52)
    ctx.fillStyle = '#2B0408'
    mono(ctx, 19, 600)
    ctx.fillText('SMART BOARD / ROOM 04', 80, 41)
    ctx.fillStyle = '#7E4544'
    mono(ctx, 13, 500)
    ctx.fillText('DRIVE ARENA — MAP + LOCALISE', 80, 63)
    statusPill(ctx, 610, 27, 'LIVE', '#F3DDC8', '#6B0910', '#6B0910')

    ctx.fillStyle = '#FFF0DC'
    ctx.strokeStyle = '#E3A98A'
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
    ctx.strokeStyle = 'rgba(121,11,19,.22)'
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
      ctx.fillStyle = i % 3 === 0 ? '#A5524C' : i % 3 === 1 ? '#E3A98A' : '#C97A5E'
      ctx.beginPath()
      ctx.roundRect(gx + c * cell + 3, gy + r * cell + 3, cell - 6, cell - 6, 3)
      ctx.fill()
    })

    ctx.strokeStyle = '#A5524C'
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

    ctx.fillStyle = '#6B0910'
    ctx.beginPath()
    ctx.arc(gx + cell / 2, gy + 3.5 * cell, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#8E2A2E'
    ctx.lineWidth = 3.5
    ctx.beginPath()
    ctx.arc(gx + 11.5 * cell, gy + 1.5 * cell, 8.5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#8E2A2E'
    ctx.beginPath()
    ctx.arc(gx + 11.5 * cell, gy + 1.5 * cell, 2.5, 0, Math.PI * 2)
    ctx.fill()

    const cards = [
      ['LAP TIME', '00:08.42', '#790B13'],
      ['PLANNER', 'BFS', '#6B0910'],
    ]
    cards.forEach(([label, value, color], i) => {
      const x = 442 + i * 138
      ctx.fillStyle = '#FFF0DC'
      ctx.strokeStyle = '#E3A98A'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(x, 104, 126, 68, 10)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#9A4A45'
      mono(ctx, 10, 500)
      ctx.fillText(label, x + 12, 126)
      ctx.fillStyle = color
      mono(ctx, 22, 600)
      ctx.fillText(value, x + 12, 154)
    })
    ctx.fillStyle = '#2B0408'
    ctx.beginPath()
    ctx.roundRect(442, 188, 264, 82, 10)
    ctx.fill()
    ctx.fillStyle = '#E3A98A'
    mono(ctx, 12, 500)
    ctx.fillText('SENSOR FUSION', 458, 214)
    ctx.fillStyle = '#FFF0DC'
    mono(ctx, 15, 600)
    ctx.fillText('LIDAR + IMU + WHEEL ODOM', 458, 240)
    ctx.fillStyle = '#E3A98A'
    ctx.beginPath()
    ctx.arc(464, 256, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#D8B7A4'
    mono(ctx, 11, 500)
    ctx.fillText('MAP → PLAN → DRIVE → REPEAT', 476, 260)
  })
}

function getTrackArenaTexture() {
  return makeTexture('arena:v2', 720, 480, (ctx, w, h) => {
    ctx.fillStyle = '#3B050A'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(255,240,220,.07)'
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
    ctx.fillStyle = '#A5524C'
    ctx.beginPath()
    ctx.roundRect(64, 84, 22, 46, 4)
    ctx.fill()
    ctx.fillStyle = '#FFF0DC'
    ctx.beginPath()
    ctx.roundRect(64, 103, 22, 8, 2)
    ctx.fill()
    ctx.fillStyle = '#D08B6C'
    ctx.beginPath()
    ctx.roundRect(634, 348, 24, 44, 4)
    ctx.fill()
    ctx.fillStyle = '#F3DDC8'
    ctx.beginPath()
    ctx.roundRect(634, 362, 24, 8, 2)
    ctx.fill()

    // outer track line
    ctx.strokeStyle = '#FFF0DC'
    ctx.lineWidth = 28
    ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + 12, 258, 144, 0, 0, Math.PI * 2)
    ctx.stroke()
    // center guide line
    ctx.strokeStyle = '#E3A98A'
    ctx.lineWidth = 6
    ctx.setLineDash([18, 18])
    ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + 12, 258, 144, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])

    // start / finish chequer
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FFF0DC' : '#2B0408'
        ctx.fillRect(94 + c * 11, 228 + r * 9, 11, 9)
      }
    }

    // border + corner blocks
    ctx.strokeStyle = '#FFF0DC'
    ctx.lineWidth = 6
    ctx.strokeRect(18, 18, w - 36, h - 36)
    ctx.fillStyle = '#A5524C'
    ctx.fillRect(18, 18, 58, 10)
    ctx.fillRect(w - 76, h - 28, 58, 10)
    ctx.fillStyle = '#D08B6C'
    ctx.fillRect(w - 76, 18, 58, 10)
    ctx.fillRect(18, h - 28, 58, 10)

    ctx.fillStyle = '#FFF0DC'
    mono(ctx, 20, 600)
    ctx.fillText('DRIVE ARENA / A-04', 46, 68)
    ctx.fillStyle = '#E3A98A'
    mono(ctx, 14, 500)
    ctx.fillText('AUTONOMY LOOP / LIVE', 462, 68)
    ctx.fillStyle = '#E3A98A'
    ctx.beginPath()
    ctx.arc(432, 62, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#F3DDC8'
    mono(ctx, 14, 600)
    ctx.fillText('START', 186, 430)
    ctx.fillStyle = '#E3A98A'
    mono(ctx, 13, 500)
    ctx.fillText('NO REMOTE', 468, 430)
  })
}

function getRoomFloorTexture(kind) {
  return makeTexture(`roomfloor:${kind}`, 640, 532, (ctx, w, h) => {
    if (kind === 'wood') {
      ctx.fillStyle = '#8A3630'
      ctx.fillRect(0, 0, w, h)
      const plankH = 53.2
      const tones = ['#8E3A34', '#96423B', '#8A3630', '#9E4A42', '#85322D', '#923D37']
      for (let r = 0; r < 10; r++) {
        const y = r * plankH
        ctx.fillStyle = tones[r % tones.length]
        ctx.fillRect(0, y, w, plankH)
        ctx.strokeStyle = 'rgba(46,4,9,.38)'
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
        ctx.strokeStyle = 'rgba(46,4,9,.16)'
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
          ctx.fillStyle = (r + c) % 2 === 0 ? '#85101A' : '#7A0D15'
          ctx.fillRect(c * step, r * step, step, step)
        }
      }
      ctx.strokeStyle = 'rgba(46,4,9,.35)'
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
      ctx.fillStyle = '#6B0D14'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(46,4,9,.35)'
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
      ctx.fillStyle = '#E3A98A'
      ctx.fillRect(0, 478, w, 10)
      ctx.fillStyle = 'rgba(46,4,9,.18)'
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
    ctx.fillStyle = '#5C0910'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(121,11,19,.22)'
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
  shirt = '#B5654F',
  pants = '#3B050A',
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
              <meshStandardMaterial color="#3A060B" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.016, 0]}>
              <planeGeometry args={[0.28, 0.18]} />
              <meshBasicMaterial color="#E3A98A" toneMapped={false} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  )
}

function Seat({ position, color = '#B5654F' }) {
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
        <meshStandardMaterial color="#4A0A10" roughness={0.65} metalness={0.2} />
      </mesh>
    </group>
  )
}

function Laptop({ position, rotation = 0, screen = '#E3A98A' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[0.3, 0.018, 0.21]} />
        <meshStandardMaterial color="#EAD0BB" roughness={0.5} metalness={0.25} />
      </mesh>
      <group position={[0, 0.125, 0.088]} rotation={[-0.24, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.3, 0.21, 0.016]} />
          <meshStandardMaterial color="#4A0A10" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.011]}>
          <planeGeometry args={[0.26, 0.17]} />
          <meshBasicMaterial color={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Desk({ position, width = 0.84, depth = 0.38, laptops = [], paper = true, top = '#A5524C', leg = '#4A0A10', screen = '#E3A98A' }) {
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
          <meshStandardMaterial color="#FFF0DC" roughness={0.95} />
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
        <meshStandardMaterial color="#3A060B" roughness={0.5} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={size} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, -size[1] / 2 - 0.062, 0.015]}>
        <boxGeometry args={[size[0] * 0.96, 0.024, 0.055]} />
        <meshStandardMaterial color="#9A4A45" roughness={0.45} metalness={0.35} />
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
        <meshStandardMaterial color="#4A0A10" roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.15, 0.17, 0.02, 20]} />
        <meshStandardMaterial color="#EAD0BB" roughness={0.4} metalness={0.45} />
      </mesh>
      <group ref={base} position={[0, 0.13, 0]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.09, 0.115, 0.24, 18]} />
          <meshStandardMaterial color="#7E4544" roughness={0.48} metalness={0.35} />
        </mesh>
        <group ref={upper} position={[0, 0.24, 0]}>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.11, 0.56, 0.13]} />
            <meshStandardMaterial color="#C97A5E" roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <sphereGeometry args={[0.075, 16, 14]} />
            <meshStandardMaterial color="#3A060B" roughness={0.45} metalness={0.35} />
          </mesh>
          <group ref={fore} position={[0, 0.56, 0]}>
            <mesh position={[0, 0.24, 0]}>
              <boxGeometry args={[0.09, 0.48, 0.11]} />
              <meshStandardMaterial color="#E3A98A" roughness={0.45} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.51, 0]}>
              <boxGeometry args={[0.16, 0.075, 0.12]} />
              <meshStandardMaterial color="#EAD0BB" roughness={0.4} metalness={0.4} />
            </mesh>
            <mesh position={[-0.07, 0.59, 0]}>
              <boxGeometry args={[0.026, 0.15, 0.055]} />
              <meshStandardMaterial color="#4A0A10" roughness={0.5} metalness={0.3} />
            </mesh>
            <mesh position={[0.07, 0.59, 0]}>
              <boxGeometry args={[0.026, 0.15, 0.055]} />
              <meshStandardMaterial color="#4A0A10" roughness={0.5} metalness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

function SmallRover({ position, color = '#A5524C', top = '#FFF0DC', accent = '#A5524C', ahead = true, scale = 1 }) {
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
            <meshStandardMaterial color="#3A060B" roughness={0.75} />
          </mesh>
        ))
      )}
    </group>
  )
}

function TrackRover({ center, rx, rz, speed = 0.55, phase = 0, pulse = false, scale = 1, bodyColor = '#A5524C', topColor = '#FFF0DC', sensorColor = '#C97A5E', ringColor = '#D08B6C' }) {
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
            <meshStandardMaterial color="#3A060B" roughness={0.8} />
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
  const colors = ['#A5524C', '#A5524C', '#6B0910', '#B5654F', '#E3A98A', '#C97A5E']
  return (
    <group position={position}>
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.17, 0.21, 0.72, 20]} />
        <meshStandardMaterial color="#3B050A" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.73, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 20]} />
        <meshStandardMaterial color="#EAD0BB" roughness={0.5} metalness={0.3} />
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
              color="#D8B7A4"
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
        <meshStandardMaterial color="#8E3A34" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.04, 16]} />
        <meshStandardMaterial color="#6B0910" roughness={0.8} />
      </mesh>
      {[
        [0, 0.58, 0, 0.18],
        [-0.12, 0.52, 0.03, 0.14],
        [0.12, 0.53, -0.02, 0.14],
        [0.03, 0.72, 0.05, 0.12],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[i * 0.3, i, i * 0.4]}>
          <sphereGeometry args={[s, 12, 10]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#A5524C' : '#C97A5E'} roughness={0.85} />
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
        <meshStandardMaterial color="#A5524C" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <coneGeometry args={[0.06, 0.16, 14]} />
        <meshStandardMaterial color="#E3A98A" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <cylinderGeometry args={[0.041, 0.047, 0.035, 14]} />
        <meshStandardMaterial color="#FFF0DC" roughness={0.8} />
      </mesh>
    </group>
  )
}

/* ---------- four rooms ---------- */

function RoomShell({ id, active, onSelect, children }) {
  const center = ROOM_CENTERS[id]
  const plate = getPlateTexture(id)
  const style = ROOM_STYLE[id]
  const border = active ? INK : '#B07A6A'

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
      <Person position={[-1.43, 0, -0.9]} arm="point" shirt="#A5524C" pants="#b7a58a" hair="#2b1c14" skin="#c98f63" phase={0.4} />
      {pupils.map((p) => {
        const dz = p.z + 0.34
        const idx = p.index
        return (
          <group key={idx}>
            <Desk
              position={[p.x, 0, p.z]}
              width={0.84}
              top="#A5524C"
              leg="#4A0A10"
              laptops={p.r === 1 && p.c === 1 ? [0] : []}
              screen="#E3A98A"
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
          <meshStandardMaterial color="#B5654F" roughness={0.8} />
        </mesh>
        {[-0.24, 0.24].map((x) => (
          <mesh key={x} position={[x, 0.21, 0]}>
            <boxGeometry args={[0.04, 0.42, 0.3]} />
            <meshStandardMaterial color="#4A0A10" roughness={0.75} />
          </mesh>
        ))}
        {[
          ['#A5524C', 0.485, -0.13, 0.28, 0.05, 0.1],
          ['#A5524C', 0.535, -0.1, 0.24, 0.045, -0.03],
          ['#6B0910', 0.578, -0.09, 0.2, 0.04, -0.1],
        ].map(([c, y, x, lw, lh, rot], i) => (
          <mesh key={i} position={[x, y, 0.01]} rotation={[0, rot, 0]}>
            <boxGeometry args={[lw, lh, 0.18]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0.2, 0.505, 0.01]}>
          <cylinderGeometry args={[0.04, 0.04, 0.11, 12]} />
          <meshStandardMaterial color="#D08B6C" roughness={0.7} />
        </mesh>
      </group>
    </RoomShell>
  )
}

function FabRoom(props) {
  const students = [
    { pos: [-0.82, 0, -1.28], rot: Math.PI, arm: 'point', shirt: '#A5524C', pants: '#4A0A10', hair: '#2b1c14', skin: '#c98f63', phase: 0.2 },
    { pos: [0.04, 0, -1.28], rot: Math.PI, arm: 'down', shirt: '#C97A5E', pants: '#4A0A10', hair: '#17120f', skin: '#e7b48b', phase: 1.2 },
    { pos: [-0.34, 0, -0.26], rot: 0, arm: 'write', shirt: '#A5524C', pants: '#4A0A10', hair: '#6d4b2a', skin: '#f4d4b8', phase: 2.1 },
    { pos: [1.32, 0, -0.46], rot: -0.5, arm: 'point', shirt: '#E3A98A', pants: '#4A0A10', hair: '#17120f', skin: '#8d5a3b', phase: 3.0 },
    { pos: [0.22, 0, 0.88], rot: Math.PI / 2, arm: 'hold', shirt: '#8E2A2E', pants: '#3B050A', hair: '#4a2e1d', skin: '#d59b70', phase: 3.7, tablet: true },
  ]

  return (
    <RoomShell {...props}>
      <Board kind="tools" position={[-1.02, 1.0, -1.655]} size={[1.44, 0.68]} />

      {/* parts cabinet */}
      <group position={[1.36, 0, -1.4]}>
        <mesh position={[0, 0.56, 0]}>
          <boxGeometry args={[0.6, 1.12, 0.5]} />
          <meshStandardMaterial color="#6B0910" roughness={0.7} />
        </mesh>
        {[
          [0.3, '#8E3A34'],
          [0.58, '#7E2A2C'],
          [0.86, '#8E3A34'],
        ].map(([y, c]) => (
          <group key={y}>
            <mesh position={[0, y, 0.254]}>
              <boxGeometry args={[0.48, 0.22, 0.016]} />
              <meshStandardMaterial color={c} roughness={0.7} />
            </mesh>
            <mesh position={[0, y, 0.266]}>
              <boxGeometry args={[0.16, 0.025, 0.018]} />
              <meshStandardMaterial color="#FFF0DC" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* main workbench */}
      <group>
        <mesh position={[-0.34, 0.49, -0.78]}>
          <boxGeometry args={[2.55, 0.08, 0.64]} />
          <meshStandardMaterial color="#A5524C" roughness={0.8} />
        </mesh>
        {[-1.5, -0.34, 0.82].map((x) => (
          <mesh key={x} position={[x, 0.23, -0.78]}>
            <boxGeometry args={[0.065, 0.46, 0.5]} />
            <meshStandardMaterial color="#4A0A10" roughness={0.72} metalness={0.2} />
          </mesh>
        ))}
        <mesh position={[-0.34, 0.18, -0.78]}>
          <boxGeometry args={[2.2, 0.035, 0.48]} />
          <meshStandardMaterial color="#9A4A45" roughness={0.7} metalness={0.25} />
        </mesh>
        {/* vise + parts */}
        <mesh position={[-1.5, 0.61, -0.72]}>
          <boxGeometry args={[0.18, 0.16, 0.16]} />
          <meshStandardMaterial color="#7E4544" roughness={0.45} metalness={0.4} />
        </mesh>
        {['#8E2A2E', '#A5524C', '#F3DDC8'].map((c, i) => (
          <mesh key={c} position={[-0.4 + i * 0.16, 0.555 + i * 0.008, -0.98]}>
            <boxGeometry args={[0.13, 0.07, 0.16]} />
            <meshStandardMaterial color={c} roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0.84, 0.57, -0.9]}>
          <boxGeometry args={[0.2, 0.08, 0.14]} />
          <meshStandardMaterial color="#C97A5E" roughness={0.65} />
        </mesh>
        <mesh position={[0.84, 0.625, -0.9]}>
          <boxGeometry args={[0.12, 0.025, 0.03]} />
          <meshStandardMaterial color="#4A0A10" roughness={0.5} />
        </mesh>
      </group>

      <BenchArm position={[-0.95, 0.53, -0.78]} phase={0.2} />
      <SmallRover position={[0.2, 0.53, -0.8]} color="#A5524C" top="#FFF0DC" accent="#A5524C" />
      <SmallRover position={[0.66, 0.53, -0.66]} color="#8E2A2E" top="#FFF0DC" accent="#F3DDC8" ahead={false} />

      {/* circular line track on the floor */}
      <mesh position={[-0.62, 0.022, 0.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.68, 64]} />
        <meshStandardMaterial color="#FFF0DC" roughness={0.9} />
      </mesh>
      <mesh position={[-0.62, 0.032, 0.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.555, 64]} />
        <meshBasicMaterial color="#3A060B" toneMapped={false} />
      </mesh>
      <mesh position={[-0.62, 0.034, 0.74]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.325, 48]} />
        <meshBasicMaterial color="#A5524C" toneMapped={false} />
      </mesh>
      <mesh position={[-1.16, 0.045, 0.74]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.035, 0.02, 0.19]} />
        <meshBasicMaterial color="#A5524C" toneMapped={false} />
      </mesh>
      <TrackRover center={[-0.62, 0.05, 0.74]} rx={0.527} rz={0.527} speed={0.6} phase={0.7} bodyColor="#A5524C" topColor="#FFF0DC" sensorColor="#C97A5E" />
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
      <Person position={[-1.46, 0, -0.9]} arm="point" shirt="#B5654F" pants="#4A0A10" hair="#4a2e1d" skin="#e7b48b" phase={1.1} />

      {desks.map((d) => (
        <group key={`${d.x}-${d.z}`}>
          <Desk
            position={[d.x, 0, d.z]}
            width={1.18}
            depth={0.42}
            laptops={[-0.29, 0.29]}
            paper={false}
            top="#F3DDC8"
            leg="#7E4544"
            screen="#E3A98A"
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
        [-1.56, 0.16, 0.05, 0.9, '#A5524C'],
        [0.82, 0.04, 0.05, 0.7, '#A5524C'],
      ].map(([x, z, w, d, c], i) => (
        <group key={i}>
          <mesh position={[x, 0.15, z]}>
            <boxGeometry args={[w, 0.2, d]} />
            <meshStandardMaterial color={c} roughness={0.55} />
          </mesh>
          <mesh position={[x + (i === 0 ? 0.027 : -0.027), 0.18, z]}>
            <boxGeometry args={[0.022, 0.07, d * 0.82]} />
            <meshStandardMaterial color="#FFF0DC" roughness={0.7} />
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
          <meshStandardMaterial color="#A5524C" roughness={0.8} />
        </mesh>
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.17, 0]}>
            <boxGeometry args={[0.035, 0.34, 0.34]} />
            <meshStandardMaterial color="#4A0A10" roughness={0.72} metalness={0.2} />
          </mesh>
        ))}
        <Laptop position={[0, 0.39, -0.02]} rotation={-0.25} screen="#D08B6C" />
      </group>

      <TrackRover
        center={[-0.38, 0.06, 0.31]}
        rx={0.88}
        rz={0.49}
        speed={0.48}
        phase={0.3}
        pulse
        scale={1.04}
        bodyColor="#A5524C"
        topColor="#FFF0DC"
        sensorColor="#C97A5E"
        ringColor="#D08B6C"
      />
      <SmallRover position={[0.18, 0.035, -0.26]} color="#D08B6C" top="#FFF0DC" accent="#A5524C" ahead={false} scale={0.8} />

      <Person position={[1.12, 0, 0.05]} rotation={-Math.PI / 2} arm="hold" tablet shirt="#A5524C" pants="#4A0A10" hair="#17120f" skin="#c98f63" phase={0.9} />
      <Person position={[1.15, 0, 0.9]} rotation={-Math.PI / 2} arm="point" shirt="#C97A5E" pants="#4A0A10" hair="#d4bf94" skin="#f4d4b8" phase={1.8} />
      <Person position={[-1.34, 0, 1.28]} rotation={0.25} arm="down" shirt="#8E3A3F" pants="#3B050A" hair="#4a2e1d" skin="#8d5a3b" phase={2.7} />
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
        <meshStandardMaterial color="#5C0810" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <boxGeometry args={[9.16, 0.06, 7.86]} />
        <meshStandardMaterial color={INK} roughness={0.8} />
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
        <ambientLight intensity={0.95} />
        <hemisphereLight args={['#FFF0DC', '#9A4A45', 0.85]} />
        <directionalLight position={[7, 12, 8]} intensity={1.55} color="#FFF0DC" />
        <directionalLight position={[-8, 6, -5]} intensity={0.45} color="#F3DDC8" />
        <CameraRig activeId={activeId} />
        <Building activeId={activeId} onSelect={onSelect} />
      </Canvas>
    </div>
  )
}
