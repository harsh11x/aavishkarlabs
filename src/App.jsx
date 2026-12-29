import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import CampusCutaway from './components/CampusCutaway.jsx'
import LineFollower from './components/LineFollower.jsx'
import MazeSolver from './components/MazeSolver.jsx'

/* ---------- routing ---------- */

const PAGES = {
  '/': 'AAVISHKAR LABS — Robotics, AI, ML & Deep Learning',
  '/programs': 'Programs — AAVISHKAR LABS',
  '/kits': 'Kits — AAVISHKAR LABS',
  '/curriculum': 'Curriculum — AAVISHKAR LABS',
  '/builds': 'Student Builds — AAVISHKAR LABS',
  '/contact': 'Book a Lab Tour — AAVISHKAR LABS',
  '/privacy': 'Privacy Policy — AAVISHKAR LABS',
  '/terms': 'Terms & Conditions — AAVISHKAR LABS',
  '/refund-policy': 'Refund & Cancellation Policy — AAVISHKAR LABS',
  '/shipping-policy': 'Shipping & Delivery Policy — AAVISHKAR LABS',
}

function currentLocation() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return { path: PAGES[path] ? path : '/', hash: window.location.hash }
}

const RouterContext = createContext({ path: '/', hash: '', navigate: () => {} })

function SiteLink({ to, onClick, children, ...props }) {
  const { navigate } = useContext(RouterContext)
  const handleClick = (event) => {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return
    }
    event.preventDefault()
    navigate(to)
  }
  return (
    <a href={to} {...props} onClick={handleClick}>
      {children}
    </a>
  )
}

/* ---------- small helpers ---------- */

function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('in')
            io.unobserve(el)
          }
        })
      },
      { threshold: 0.08 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

function CountUp({ value, suffix = '' }) {
  const ref = useRef(null)
  const [display, setDisplay] = useState('0')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const target = parseFloat(String(value).replace(/,/g, ''))
    const hasComma = String(value).includes(',')
    let raf = 0
    const run = () => {
      const start = performance.now()
      const dur = 1400
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1)
        const eased = 1 - Math.pow(1 - p, 3)
        const n = Math.round(target * eased)
        setDisplay(hasComma ? n.toLocaleString('en-US') : String(n))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          run()
          io.disconnect()
        }
      },
      { threshold: 0.35 }
    )
    io.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [value])
  const valueSuffix = String(value).replace(/[\d,]/g, '') || suffix
  return (
    <span ref={ref}>
      {display}
      {valueSuffix}
    </span>
  )
}

function Logo({ width = 42 }) {
  return <span className="logo" style={{ width: `${width}px`, height: `${width / 2.44}px` }} aria-hidden="true" />
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
      <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M3 8.6 6.6 12 13 4.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PerkIcon({ name }) {
  const icons = {
    truck: (
      <>
        <path d="M2.5 6.5h11v9.5h-11z" />
        <path d="M13.5 9.5h4l3 3.2v3.3h-7" />
        <circle cx="7" cy="17.8" r="1.8" />
        <circle cx="17" cy="17.8" r="1.8" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.2v5.2l3.4 2" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 5 5.7v5.5c0 4.6 2.9 8.2 7 9.8 4.1-1.6 7-5.2 7-9.8V5.7z" />
        <path d="m8.6 11.9 2.4 2.4 4.3-4.8" />
      </>
    ),
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  )
}

/* ---------- data ---------- */

const TICKER = [
  'Robot kinematics',
  'Soldering + wiring',
  'Neural networks',
  'Autonomous driving',
  'ROS 2',
  'PyTorch',
  'Arduino',
  'Open lab',
]

const ROOMS = [
  {
    id: '01',
    kind: 'Classroom',
    title: 'Robot Kinematics',
    people: '01 mentor / 14 students',
    headline: 'Frames, joints and inverse kinematics.',
    points: [
      'A mentor maps a two-link arm across the board.',
      'Three rows solve joint angles by hand.',
      'Pairs check the maths against a physical arm.',
    ],
    meta: [
      ['Format', 'Lecture + bench drill'],
      ['Room', 'Lecture Hall A'],
    ],
  },
  {
    id: '02',
    kind: 'Lab',
    title: 'Build Bay',
    people: '02 mentors / 12 builders',
    headline: 'Solder. Wire. Assemble. Test.',
    points: [
      'Robot arms cycle on the long workbench.',
      'Rovers take shape by hand, part by part.',
      'A line follower circles the floor track.',
    ],
    meta: [
      ['Format', 'Open bench'],
      ['Room', 'Fab Lab B'],
    ],
  },
  {
    id: '03',
    kind: 'Classroom',
    title: 'Neural Networks',
    people: '01 mentor / 16 students',
    headline: 'Inside the network, layer by layer.',
    points: [
      'A mentor traces activations across a four-layer net.',
      'Pairs train a classifier on shared laptops.',
      'One team explains its loss curve to the room.',
    ],
    meta: [
      ['Format', 'Seminar + notebook'],
      ['Room', 'Lecture Hall C'],
    ],
  },
  {
    id: '04',
    kind: 'Lab',
    title: 'Drive Arena',
    people: '02 mentors / 10 teams',
    headline: 'Map. Localise. Decide. Drive.',
    points: [
      'Rovers follow the mapped loop with no remote.',
      'A LiDAR sweep checks the arena for obstacles.',
      'Teams log lap time, drift and recovery.',
    ],
    meta: [
      ['Format', 'Test arena'],
      ['Room', 'Autonomy Lab D'],
    ],
  },
]

const FLOOR_OVERVIEW = {
  label: 'Floor overview',
  title: 'A school that runs like a lab.',
  points: [
    'Room 01 / Robot Kinematics — a taught lecture.',
    'Room 02 / Build Bay — robots on the bench.',
    'Room 03 / Neural Networks — a working seminar.',
    'Room 04 / Drive Arena — a live test loop.',
  ],
  meta: [
    ['Rooms', '04'],
    ['Classrooms', '02'],
    ['Labs', '02'],
  ],
}

const PROGRAMS = [
  {
    n: '01',
    title: 'Artificial Intelligence & Machine Learning',
    body: 'Regression to transformers. You clean real data, train real models and measure them against a baseline you built yourself.',
    tags: ['Python', 'scikit-learn', 'PyTorch'],
    level: 'Foundation to Advanced',
    weeks: '10 weeks',
    learn: [
      'Frame a real problem as a learning task',
      'Build, train and evaluate models on messy data',
      'Read a confusion matrix and explain every error',
    ],
  },
  {
    n: '02',
    title: 'Deep Learning & Computer Vision',
    body: 'Convolutional networks, detection and segmentation. Your model runs on a camera feed by the end of the module.',
    tags: ['PyTorch', 'OpenCV', 'CUDA'],
    level: 'Intermediate',
    weeks: '12 weeks',
    learn: [
      'How convolution, pooling and attention work',
      'Train a detector on your own labelled images',
      'Deploy a vision model to a live camera feed',
    ],
  },
  {
    n: '03',
    title: 'Robotics & Embedded Systems',
    body: 'Sensors, actuators, motor drivers and control loops. You solder the board, flash the firmware and tune the PID.',
    tags: ['Arduino', 'ESP32', 'PCB'],
    level: 'Foundation',
    weeks: '10 weeks',
    learn: [
      'Read schematics and build a working circuit',
      'Write interrupt-driven firmware in C++',
      'Tune a PID loop and measure its response',
    ],
  },
  {
    n: '04',
    title: 'Autonomous Systems',
    body: 'Mapping, localisation and path planning. Your robot explores a room it has never seen and finds the shortest way out.',
    tags: ['ROS 2', 'Gazebo', 'LiDAR'],
    level: 'Advanced',
    weeks: '12 weeks',
    learn: [
      'Model a robot and its sensors in ROS 2',
      'Map an unknown space and localise inside it',
      'Plan and follow a collision-free path',
    ],
  },
]

const STEPS = [
  { n: '01', t: 'Foundations', d: 'Four weeks of electronics, Python and the maths that actually gets used.', w: 'Week 01 — 04' },
  { n: '02', t: 'Build', d: 'You assemble a differential-drive robot and make it move in a straight line.', w: 'Week 05 — 10' },
  { n: '03', t: 'Train', d: 'You add sensors, collect data and train the model that reads them.', w: 'Week 11 — 16' },
  { n: '04', t: 'Deploy', d: 'Your machine runs the task alone, on the floor, in front of the cohort.', w: 'Week 17 — 20' },
]

const PERKS = [
  {
    title: 'Free shipping PAN India',
    note: 'Every kit ships free, to every PIN code in India.',
    icon: 'truck',
  },
  {
    title: '7-day delivery',
    note: 'Every kit reaches you within 7 days of order confirmation.',
    icon: 'clock',
  },
  {
    title: '15-day refund',
    note: 'Ask for a refund within 15 days of delivery.',
    icon: 'shield',
  },
]

const KIT_PERKS = PERKS.map((p) => p.title)

const INSTITUTE_POINTS = [
  {
    title: 'Hands-on from day one',
    text: 'Students build real circuits, robots and models in every session. Two classrooms and two labs keep the whole batch busy.',
  },
  {
    title: 'A clear 20-week path',
    text: 'Four phases: Foundations, Build, Train and Deploy. Each phase ends with a working machine the student can demonstrate.',
  },
  {
    title: 'Small batches, real mentors',
    text: '16 seats per cohort and 18 industry mentors. Every student gets time on the bench and a mentor to ask.',
  },
  {
    title: 'Kits for every level',
    text: 'Six take-home kits, from ₹5,000 to ₹35,000. Every kit ships free across India in 7 days, with a 15-day refund.',
  },
]

const KITS = [
  {
    n: '01',
    name: 'Start Kit',
    price: '5,000',
    tag: 'Foundation',
    line: 'Your first bench. Learn circuits, wiring and code with a kit built for beginners.',
    perks: KIT_PERKS,
  },
  {
    n: '02',
    name: 'Intermediate Kit',
    price: '9,000',
    tag: 'Build + code',
    line: 'More sensors, more control. Build machines that react to the world around them.',
    perks: KIT_PERKS,
  },
  {
    n: '03',
    name: 'Engineer Kit',
    price: '14,000',
    tag: 'Advanced builds',
    line: 'For builders who want real hardware: drivers, controllers and serious mechanisms.',
    perks: KIT_PERKS,
  },
  {
    n: '04',
    name: 'Advanced Kit',
    price: '19,000',
    tag: 'Systems',
    line: 'Where code meets mechanics. Join sensors, motor drivers and a controller into one working machine.',
    perks: KIT_PERKS,
  },
  {
    n: '05',
    name: 'Expert Kit',
    price: '27,000',
    tag: 'Pro builds',
    line: 'A deeper platform for builders ready to design, tune and test their own systems.',
    perks: KIT_PERKS,
  },
  {
    n: '06',
    name: 'Mr. Robot Kit',
    price: '35,000',
    tag: 'Flagship',
    line: 'Our full flagship kit. The complete platform for an autonomous robot build.',
    perks: KIT_PERKS,
    featured: true,
  },
]

const BUILDS = [
  {
    img: '/project-arm.jpg',
    title: 'Six-axis pick and place cell',
    meta: 'Inverse kinematics / ROS 2 / 0.4 mm repeatability',
    specs: ['6 DOF arm', '0.4 mm repeat', 'ROS 2 control'],
  },
  {
    img: '/project-line.jpg',
    title: 'Line follower, 1.2 m/s',
    meta: 'Five-channel IR array / PID / custom PCB',
    specs: ['5-ch IR array', 'PID at 1 kHz', 'Custom PCB'],
  },
  {
    img: '/project-maze.jpg',
    title: 'Maze solver on ESP32',
    meta: 'Flood fill / 19×13 grid / 8 seconds to exit',
    specs: ['19×13 grid', 'Flood fill', '8 s to exit'],
  },
]

const STATS = [
  { k: '1,200+', v: 'Learners trained' },
  { k: '40+', v: 'Lab benches' },
  { k: '18', v: 'Industry mentors' },
  { k: '92%', v: 'Placement rate' },
]

const NAV = [
  { href: '/#campus', label: 'Inside the lab', active: (path, hash) => path === '/' && hash !== '#lab' },
  { href: '/programs', label: 'Programs', active: (path) => path === '/programs' },
  { href: '/kits', label: 'Kits', active: (path) => path === '/kits' },
  { href: '/#lab', label: 'Simulations', active: (path, hash) => path === '/' && hash === '#lab' },
  { href: '/curriculum', label: 'Curriculum', active: (path) => path === '/curriculum' },
  { href: '/builds', label: 'Student builds', active: (path) => path === '/builds' },
]

/* ---------- nav ---------- */

function Topbar() {
  return (
    <div className="topbar">
      <div className="wrap topbar__inner">
        <p className="topbar__text">
          <strong>Every kit</strong> includes free shipping PAN India, 7-day delivery and a 15-day
          refund.
        </p>
        <SiteLink className="topbar__link" to="/kits">
          Shop kits <Arrow />
        </SiteLink>
      </div>
    </div>
  )
}

function Nav() {
  const { path, hash } = useContext(RouterContext)
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [path])

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''}`}>
      <div className="wrap nav__inner">
        <SiteLink className="brand" to="/" aria-label="Aavishkar Labs home" onClick={() => setOpen(false)}>
          <Logo width={42} />
          <span className="brand__text">
            AAVISHKAR <em>LABS</em>
          </span>
        </SiteLink>
        <nav className="nav__links" aria-label="Primary">
          {NAV.map((item) => {
            const current = item.active(path, hash)
            return (
              <SiteLink
                key={item.href}
                to={item.href}
                className={current ? 'is-current' : undefined}
                aria-current={current ? 'page' : undefined}
              >
                {item.label}
              </SiteLink>
            )
          })}
        </nav>
        <SiteLink
          className={`nav__cta ${path === '/contact' ? 'is-current' : ''}`}
          to="/contact"
          aria-current={path === '/contact' ? 'page' : undefined}
        >
          Book a lab tour <Arrow />
        </SiteLink>
        <button
          className="nav__burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
      {open && (
        <div className="nav__mobile">
          {NAV.map((item) => {
            const current = item.active(path, hash)
            return (
              <SiteLink
                key={item.href}
                to={item.href}
                className={current ? 'is-current' : undefined}
                aria-current={current ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </SiteLink>
            )
          })}
          <SiteLink
            to="/contact"
            className={path === '/contact' ? 'is-current' : undefined}
            aria-current={path === '/contact' ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            Book a lab tour
          </SiteLink>
        </div>
      )}
    </header>
  )
}

/* ---------- hero ---------- */

function LabCanvas() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const host = canvas.parentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    let nodes = []
    let visible = true
    const pointer = { x: -9999, y: -9999, on: false }

    const build = () => {
      const rect = host.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = Math.max(1, rect.width)
      h = Math.max(1, rect.height)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(56, Math.max(22, (w * h) / 26000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        r: 1 + Math.random() * 1.5,
        amber: Math.random() < 0.16,
        ph: Math.random() * Math.PI * 2,
      }))
    }

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h)
      const link = Math.min(170, Math.max(120, w * 0.09))
      if (!reduce) {
        for (const n of nodes) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < -20) n.x = w + 20
          if (n.x > w + 20) n.x = -20
          if (n.y < -20) n.y = h + 20
          if (n.y > h + 20) n.y = -20
        }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < link) {
            ctx.strokeStyle = `rgba(31, 79, 224, ${((1 - d / link) * 0.2).toFixed(3)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        if (pointer.on) {
          const d = Math.hypot(a.x - pointer.x, a.y - pointer.y)
          if (d < 210) {
            const alpha = ((1 - d / 210) * 0.42).toFixed(3)
            ctx.strokeStyle = a.amber ? `rgba(200, 138, 0, ${alpha})` : `rgba(31, 79, 224, ${alpha})`
            ctx.lineWidth = 1.1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }
      }
      for (const n of nodes) {
        const twinkle = reduce ? 1 : 0.72 + Math.sin((t || 0) / 900 + n.ph) * 0.28
        ctx.fillStyle = n.amber
          ? `rgba(206, 142, 6, ${(0.55 * twinkle).toFixed(3)})`
          : `rgba(31, 79, 224, ${(0.34 * twinkle).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const frame = (t) => {
      draw(t)
      if (visible) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      if (reduce || !visible) {
        draw(0)
        return
      }
      raf = requestAnimationFrame(frame)
    }

    const onPointer = (e) => {
      const rect = host.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.on = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height
    }
    const onLeave = () => {
      pointer.on = false
    }

    build()
    start()
    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        build()
        if (reduce || !visible) draw(0)
      })
      ro.observe(host)
    }
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting
        if (visible) start()
        else cancelAnimationFrame(raf)
      },
      { threshold: 0.02 }
    )
    io.observe(host)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onPointer)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} className="hero__fx" aria-hidden="true" />
}

function Hero() {
  const heroRef = useRef(null)

  const onPointerMove = (e) => {
    const el = heroRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }

  return (
    <section className="hero" id="top" ref={heroRef} onPointerMove={onPointerMove}>
      <LabCanvas />
      <div className="wrap hero__inner">
        <div className="hero__grid">
          <div className="hero__copy">
            <p className="hero__status">
              <i aria-hidden="true" /> Admissions open / Cohort 08 · 16 seats
            </p>
            <h1>
              Robotics and AI,
              <br />
              <em>learned by building.</em>
            </h1>
            <p className="hero__lede">
              Hands-on programs and take-home kits for schools and colleges. Students build real
              machines, train real models and prove their work on the bench.
            </p>
            <div className="hero__actions">
              <SiteLink className="btn" to="/contact">
                Book a lab tour <Arrow />
              </SiteLink>
              <SiteLink className="btn btn--ghost" to="/programs">
                Explore programs
              </SiteLink>
            </div>
            <ul className="hero__perks">
              <li>
                <Check /> Free shipping PAN India
              </li>
              <li>
                <Check /> 7-day delivery
              </li>
              <li>
                <Check /> 15-day refund
              </li>
            </ul>
            <p className="hero__more">
              <SiteLink className="textlink" to="/kits">
                Shop the six kits <Arrow />
              </SiteLink>
              <span>From ₹5,000 to ₹35,000</span>
            </p>
          </div>
          <div className="hero__visual">
            <figure className="hero__viewport">
              <div className="hero__viewport-bar">
                <span className="hero__cam">
                  <i aria-hidden="true" /> Lab cam / 01
                </span>
                <span>Floor 02 · Live</span>
              </div>
              <div className="hero__shot">
                <img
                  src="/project-arm.jpg"
                  alt="A six-axis robot arm built by students in the Aavishkar Labs workshop."
                />
                <span className="hero__scan" aria-hidden="true" />
                <span className="hero__corner hero__corner--tl" aria-hidden="true" />
                <span className="hero__corner hero__corner--tr" aria-hidden="true" />
                <span className="hero__corner hero__corner--bl" aria-hidden="true" />
                <span className="hero__corner hero__corner--br" aria-hidden="true" />
                <figcaption className="hero__caption">
                  <span>Built in the lab / Student build</span>
                  <strong>Six-axis robot arm</strong>
                </figcaption>
              </div>
              <div className="hero__viewport-foot">
                <span>6 DOF</span>
                <span>ROS 2 control</span>
                <span>0.4 mm repeat</span>
              </div>
            </figure>
            <div className="hero__hud">
              <span className="hero__hud-tag">Interactive 3D tour</span>
              <strong>Four rooms. Two classrooms. Two labs.</strong>
              <SiteLink className="textlink" to="/#campus">
                Step inside the lab <Arrow />
              </SiteLink>
            </div>
          </div>
        </div>
        <dl className="hero__facts">
          <div>
            <dt>04</dt>
            <dd>Programs</dd>
          </div>
          <div>
            <dt>20</dt>
            <dd>Weeks, start to demo</dd>
          </div>
          <div>
            <dt>16</dt>
            <dd>Seats per cohort</dd>
          </div>
          <div>
            <dt>06</dt>
            <dd>Kits, from ₹5,000 to ₹35,000</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function Ticker() {
  const row = [...TICKER, ...TICKER, ...TICKER]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {row.map((t, i) => (
          <span key={i}>
            {t} <i>/</i>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ---------- campus explorer ---------- */

function CampusExplorer() {
  const [activeId, setActiveId] = useState(null)
  const room = ROOMS.find((r) => r.id === activeId)
  const brief = room
    ? { label: `Now in room ${room.id} / ${room.kind}`, title: room.headline, points: room.points, meta: room.meta }
    : FLOOR_OVERVIEW

  return (
    <section className="section campus" id="campus">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">The lab / Interactive 3D tour</p>
              <h2>
                Look inside <em>the lab.</em>
              </h2>
            </div>
            <div className="campus__intro">
              <p className="lede">
                Four rooms, open to view. Two classrooms run taught sessions. Two labs run builds
                and drive tests. Click a room on the model, or pick one below, to see what happens
                inside.
              </p>
              <p className="liveflag">
                <i aria-hidden="true" /> Live floor / 4 rooms active
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={70}>
          <div className="viewer">
            <div className="viewer__bar">
              <span className="viewer__bar-title">Aavishkar Labs / Floor 02 / Cutaway view</span>
              <span className="viewer__bar-meta">4 rooms · 2 classrooms · 2 labs</span>
              <button
                type="button"
                className={`viewer__all ${activeId === null ? 'is-on' : ''}`}
                onClick={() => setActiveId(null)}
                aria-pressed={activeId === null}
              >
                All rooms
              </button>
            </div>
            <div
              className="viewer__stage"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`)
                e.currentTarget.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`)
              }}
            >
              <CampusCutaway activeId={activeId} onSelect={setActiveId} />
              <div className="viewer__overlay viewer__overlay--tl" aria-hidden="true">
                <span className="chip">{room ? `Room ${room.id} / ${room.kind}` : 'All rooms / Live'}</span>
                <strong>{room ? room.title : 'Open cutaway'}</strong>
              </div>
              <div className="viewer__overlay viewer__overlay--bl" aria-hidden="true">
                <span>Click a room to zoom in</span>
                <span>{activeId ? 'Use “All rooms” to pull back' : 'Pick a room to see it up close'}</span>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={110}>
          <div className="roomtabs" role="group" aria-label="Choose a room to view">
            {ROOMS.map((r) => {
              const on = activeId === r.id
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`roomtab ${on ? 'is-active' : ''}`}
                  aria-pressed={on}
                  onClick={() => setActiveId(on ? null : r.id)}
                >
                  <span className="roomtab__top">
                    <span className="roomtab__no">{r.id}</span>
                    <span className="roomtab__kind">{r.kind}</span>
                    <span className="roomtab__arrow">
                      <Arrow />
                    </span>
                  </span>
                  <span className="roomtab__title">{r.title}</span>
                  <span className="roomtab__meta">{r.people}</span>
                </button>
              )
            })}
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="roominfo" aria-live="polite">
            <div className="roominfo__lead">
              <span className="label">{brief.label}</span>
              <h3>{brief.title}</h3>
            </div>
            <ul className="roominfo__list">
              {brief.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <dl className="roominfo__meta">
              {brief.meta.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- programs ---------- */

function Programs() {
  const [open, setOpen] = useState('01')
  return (
    <section className="section programs" id="programs">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">Programs / Four tracks</p>
              <h2>
                Programs built around <em>real machines.</em>
              </h2>
            </div>
            <p className="lede">
              Four tracks, and every one is built around a machine you build and test. Open a track
              to see what you will learn.
            </p>
          </div>
        </Reveal>

        <div className="programs__list">
          {PROGRAMS.map((p, i) => {
            const isOpen = open === p.n
            return (
              <Reveal key={p.n} delay={i * 50}>
                <article className={`program ${isOpen ? 'program--open' : ''}`}>
                  <button
                    className="program__btn"
                    onClick={() => setOpen(isOpen ? '' : p.n)}
                    aria-expanded={isOpen}
                  >
                    <span className="program__no">{p.n}</span>
                    <span className="program__title">{p.title}</span>
                    <span className="program__tags">
                      {p.tags.map((t) => (
                        <i key={t}>{t}</i>
                      ))}
                    </span>
                    <span className="program__meta">
                      {p.weeks} · {p.level}
                    </span>
                    <span className="program__toggle" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <div className="program__panel">
                    <div className="program__panel-in">
                      <div className="program__body">
                        <span className="label">The work</span>
                        <p>{p.body}</p>
                      </div>
                      <div className="program__learn">
                        <span className="label">What you will learn</span>
                        <ul>
                          {p.learn.map((l, idx) => (
                            <li key={l}>
                              <span>{String(idx + 1).padStart(2, '0')}</span>
                              {l}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ---------- institutes ---------- */

function Institutes() {
  return (
    <section className="section section--blue institutes" id="institutes">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow eyebrow--light">For schools &amp; colleges</p>
              <h2>
                A lab your students <em>actually use.</em>
              </h2>
            </div>
            <p className="lede">
              Bring your class, your club or your whole department. We handle the kits, the mentors
              and the room. Students leave with a machine they built and can explain.
            </p>
          </div>
        </Reveal>

        <div className="institutes__grid">
          {INSTITUTE_POINTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 60}>
              <article className="ipoint">
                <span className="ipoint__no">{String(i + 1).padStart(2, '0')}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <div className="institutes__cta">
            <p>
              <strong>Planning a visit for a school or college group?</strong> Write to us and we
              will set up a tour for your team.
            </p>
            <div className="institutes__actions">
              <SiteLink className="btn btn--light" to="/contact">
                Book a lab tour <Arrow />
              </SiteLink>
              <SiteLink className="btn btn--outline-light" to="/curriculum">
                See the curriculum
              </SiteLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- kits ---------- */

function Perks() {
  return (
    <div className="perks">
      {PERKS.map((p, i) => (
        <Reveal key={p.title} delay={i * 60}>
          <article className={`perks__card perks__card--${p.icon}`}>
            <span className="perks__icon">
              <PerkIcon name={p.icon} />
            </span>
            <div>
              <h3>{p.title}</h3>
              <p>{p.note}</p>
            </div>
          </article>
        </Reveal>
      ))}
    </div>
  )
}

function KitCard({ kit, index }) {
  return (
    <Reveal delay={index * 60} className="kits__cell">
      <article className={`kit ${kit.featured ? 'kit--featured' : ''}`}>
        <div className="kit__top">
          <span className="kit__no">Kit {kit.n}</span>
          <span className={`kit__tag ${kit.featured ? 'kit__tag--accent' : ''}`}>{kit.tag}</span>
        </div>
        <h3 className="kit__name">{kit.name}</h3>
        <p className="kit__price">
          <em>₹</em>
          {kit.price}
        </p>
        <p className="kit__line">{kit.line}</p>
        <ul className="kit__perks">
          {kit.perks.map((perk) => (
            <li key={perk}>
              <Check /> {perk}
            </li>
          ))}
        </ul>
        <div className="kit__foot">
          <span className="kit__foot-label">Components</span>
          <span className="kit__foot-val">List coming soon</span>
        </div>
      </article>
    </Reveal>
  )
}

function KitsTeaser() {
  return (
    <section className="section kits-teaser" id="kits">
      <div className="wrap">
        <div className="kits-teaser__box">
          <Reveal>
            <div className="kits-teaser__copy">
              <p className="eyebrow">Kits / Build at home</p>
              <h2>
                Take the lab <em>home.</em>
              </h2>
              <p className="lede">
                Six kits, from the Start Kit at ₹5,000 to the Mr. Robot Kit at ₹35,000. Every kit
                ships free across India, arrives within 7 days and comes with a 15-day refund.
              </p>
              <SiteLink className="btn" to="/kits">
                Explore the kits <Arrow />
              </SiteLink>
              <p className="kits-teaser__note">Kit components and full details are coming soon.</p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="kits-teaser__panel">
              <div className="kits-teaser__panel-head">
                <span>Six kits</span>
                <span>₹5,000 — ₹35,000</span>
              </div>
              <ul className="kitlist">
                {KITS.map((k) => (
                  <li key={k.n} className={k.featured ? 'is-featured' : undefined}>
                    <span className="kitlist__no">{k.n}</span>
                    <span className="kitlist__name">
                      {k.name}
                      {k.featured && <i className="kitlist__flag">Flagship</i>}
                    </span>
                    <span className="kitlist__price">₹{k.price}</span>
                  </li>
                ))}
              </ul>
              <ul className="kitlist__perks">
                {KIT_PERKS.map((t) => (
                  <li key={t}>
                    <Check /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Kits() {
  return (
    <section className="section kits" id="kits">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">Kits / Take the lab home</p>
              <h2>
                Six kits. <em>Same great perks.</em>
              </h2>
            </div>
            <p className="lede">
              Every kit gives you the parts to build a real machine at home. Every kit also ships
              free across India in 7 days, with a 15-day refund window. Full component lists are
              coming soon. Write to us for a kit enquiry.
            </p>
          </div>
        </Reveal>

        <Perks />

        <div className="kits__grid">
          {KITS.map((k, i) => (
            <KitCard key={k.n} kit={k} index={i} />
          ))}
        </div>

        <Reveal>
          <div className="kits__cta">
            <p>
              <span className="label">Kit enquiries</span>
              <a href="mailto:contactus@aavishkarlabs.com?subject=Kit%20enquiry">
                contactus@aavishkarlabs.com
              </a>
            </p>
            <a className="btn" href="mailto:contactus@aavishkarlabs.com?subject=Kit%20enquiry">
              Ask about a kit <Arrow />
            </a>
          </div>
          <p className="kits__legal">
            By placing an order you agree to our <SiteLink to="/terms">Terms &amp; Conditions</SiteLink>,{' '}
            <SiteLink to="/refund-policy">Refund &amp; Cancellation Policy</SiteLink> and{' '}
            <SiteLink to="/shipping-policy">Shipping &amp; Delivery Policy</SiteLink>.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- simulations ---------- */

function Lab() {
  return (
    <section className="section lab" id="lab">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">Live simulations</p>
              <h2>
                Watch the code
                <br />
                <em>come alive.</em>
              </h2>
            </div>
            <p className="lede">
              Two real machines run in your browser. One follows a line. One solves a maze. Both
              use the same simple rules our students write in their first weeks. Press pause,
              change a slider and see what happens.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="learning-loop" aria-label="How to learn from each simulation">
            <div>
              <span>01 / Observe</span>
              <strong>Watch the decision.</strong>
              <p>See the algorithm choose its next move, live.</p>
            </div>
            <div>
              <span>02 / Change</span>
              <strong>Turn one knob.</strong>
              <p>Adjust a gain or a speed. Predict the result first.</p>
            </div>
            <div>
              <span>03 / Explain</span>
              <strong>Prove it with data.</strong>
              <p>Use the live readout to explain why it happened.</p>
            </div>
          </div>
        </Reveal>

        <div className="sims">
          <Reveal>
            <div className="sim">
              <div className="sim__bar">
                <span className="sim__title">Line follower</span>
                <span className="sim__meta">PD control / 5-channel IR / 1.2 m/s</span>
              </div>
              <LineFollower />
              <div className="sim__foot">
                The robot aims at a point ahead on the line. The D gain damps its swing. Set it to
                0 and watch it weave.
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="sim">
              <div className="sim__bar">
                <span className="sim__title">Maze solver</span>
                <span className="sim__meta">BFS / 19×13 grid / ESP32</span>
              </div>
              <MazeSolver />
              <div className="sim__foot">
                Breadth-first search floods the maze one cell at a time. It then backtracks from
                the goal along the shortest path. Pause and step through it.
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="legend">
            <span>
              <i className="lg lg--visited" /> Visited cell
            </span>
            <span>
              <i className="lg lg--path" /> Shortest path
            </span>
            <span>
              <i className="lg lg--wall" /> Wall
            </span>
            <span>
              <i className="lg lg--ring" /> Goal
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ---------- curriculum ---------- */

function Path() {
  return (
    <section className="section path" id="path">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">Curriculum</p>
              <h2>
                Twenty weeks.
                <br />
                <em>One machine.</em>
              </h2>
            </div>
            <p className="lede">
              Each phase ends with a working system you can demonstrate. No phase is complete until
              the machine runs alone.
            </p>
          </div>
        </Reveal>

        <div className="steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 60} className="steps__cell">
              <div className="step">
                <span className="step__w">{s.w}</span>
                <span className="step__n">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- builds ---------- */

function Builds() {
  return (
    <section className="section builds" id="builds">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">Built in the lab</p>
              <h2>
                Student
                <br />
                <em>builds.</em>
              </h2>
            </div>
            <p className="lede">
              Every cohort ships three machines: one that follows, one that thinks and one that
              finds its own way.
            </p>
          </div>
        </Reveal>

        <div className="builds__grid">
          {BUILDS.map((b, i) => (
            <Reveal key={b.title} delay={i * 70}>
              <figure className="build">
                <div className="build__img">
                  <img src={b.img} alt={b.title} loading="lazy" />
                  <div className="build__overlay">
                    <ul>
                      {b.specs.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <span className="build__n">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <figcaption>
                  <h3>{b.title}</h3>
                  <p>{b.meta}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Numbers() {
  return (
    <section className="band" aria-label="Institute in numbers">
      <div className="wrap band__grid">
        {STATS.map((s) => (
          <div className="stat" key={s.v}>
            <strong>
              <CountUp value={s.k} />
            </strong>
            <span>{s.v}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Quote() {
  return (
    <section className="quote">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">Student story</p>
          <blockquote>
            <span className="quote__mark" aria-hidden="true">
              “
            </span>
            <p>
              I came in knowing Python and left with a robot that maps a room by itself. The
              mentors did not hand us answers. They handed us a multimeter.
            </p>
            <footer>Cohort 07 / Autonomous Systems</footer>
          </blockquote>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="cta" id="contact">
      <div className="wrap">
        <p className="eyebrow eyebrow--light">Admissions open / 16 seats per cohort</p>
        <h2>
          Come build <em>with us.</em>
        </h2>
        <div className="cta__row">
          <div className="cta__copy">
            <p className="lede">
              Visit the lab, meet a mentor and drive a robot before you decide. Seats are limited to
              sixteen per cohort. We also arrange visits for school and college teams.
            </p>
            <dl className="cta__meta">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:contactus@aavishkarlabs.com">contactus@aavishkarlabs.com</a>
                </dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>Coming soon</dd>
              </div>
            </dl>
          </div>
          <div className="cta__actions">
            <a className="btn btn--light" href="mailto:contactus@aavishkarlabs.com?subject=Lab%20tour">
              Book a lab tour <Arrow />
            </a>
            <a className="btn btn--outline-light" href="mailto:contactus@aavishkarlabs.com?subject=Programs">
              Talk to a mentor <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <div className="brand">
            <Logo width={54} />
            <span className="brand__text">
              AAVISHKAR <em>LABS</em>
            </span>
          </div>
          <p>Hands-on robotics, AI and deep learning for schools, colleges and curious builders.</p>
        </div>
        <div className="footer__col">
          <h4>Programs</h4>
          <SiteLink to="/programs">AI &amp; Machine Learning</SiteLink>
          <SiteLink to="/programs">Deep Learning</SiteLink>
          <SiteLink to="/programs">Robotics &amp; Embedded</SiteLink>
          <SiteLink to="/programs">Autonomous Systems</SiteLink>
        </div>
        <div className="footer__col">
          <h4>Institute</h4>
          <SiteLink to="/#campus">Inside the lab</SiteLink>
          <SiteLink to="/#lab">Simulations</SiteLink>
          <SiteLink to="/curriculum">Curriculum</SiteLink>
          <SiteLink to="/kits">Kits</SiteLink>
          <SiteLink to="/builds">Student builds</SiteLink>
          <SiteLink to="/contact">Admissions</SiteLink>
        </div>
        <div className="footer__col">
          <h4>Contact</h4>
          <a href="mailto:contactus@aavishkarlabs.com">contactus@aavishkarlabs.com</a>
          <span>Mon–Sat / 09:00–19:00</span>
          <span>Address / Coming soon</span>
        </div>
      </div>
      <div className="wrap">
        <div className="footer__mega" aria-hidden="true">
          AAVISHKAR
        </div>
      </div>
      <nav className="wrap footer__legal" aria-label="Legal">
        <SiteLink to="/privacy">Privacy Policy</SiteLink>
        <SiteLink to="/terms">Terms &amp; Conditions</SiteLink>
        <SiteLink to="/refund-policy">Refund &amp; Cancellation</SiteLink>
        <SiteLink to="/shipping-policy">Shipping &amp; Delivery</SiteLink>
        <SiteLink to="/contact">Contact Us</SiteLink>
      </nav>
      <div className="wrap footer__base">
        <span>© {new Date().getFullYear()} AAVISHKAR LABS. All rights reserved.</span>
        <span>Built for builders</span>
      </div>
    </footer>
  )
}

/* ---------- legal pages ---------- */

const LEGAL_DATE = '26 December 2026'

const LEGAL_DOCS = {
  '/privacy': {
    eyebrow: 'Privacy',
    title: (
      <>
        Privacy <em>Policy</em>
      </>
    ),
    intro:
      'This Privacy Policy explains how Aavishkar Labs collects, uses, stores and protects your personal data when you use aavishkarlabs.com, contact us, or buy a kit from us. It follows the Information Technology Act, 2000, the rules made under it and the Digital Personal Data Protection Act, 2023, as applicable in India.',
    sections: [
      {
        id: 'information-we-collect',
        h: '1. Information we collect',
        p: ['We collect only the data we need to answer you, fulfil your order and run the site:'],
        list: [
          'Details you give us: your name, email address, phone number, shipping address and order details when you ask about a kit, place an order or book a lab tour.',
          'Messages you send us by email or through the contact links on this site.',
          'Basic technical data that our hosting provider records in standard server logs, such as your IP address, browser type, device type and the time of your visit.',
        ],
      },
      {
        id: 'how-we-use-it',
        h: '2. How we use your information',
        p: ['We use your data to:'],
        list: [
          'Confirm, pack, ship and deliver your order, and share tracking details with you.',
          'Answer your questions about kits, programs and lab tours.',
          'Process returns, replacements and refunds under our Refund & Cancellation Policy.',
          'Keep records needed for accounting and to meet our legal duties.',
          'Protect the site and our users from fraud, misuse and security risks.',
        ],
      },
      {
        id: 'consent',
        h: '3. Consent and legal basis',
        p: [
          'We collect and use your personal data with your consent, and as needed to fulfil an order you place with us or to meet a legal duty. You can withdraw your consent at any time by writing to contactus@aavishkarlabs.com. Withdrawal does not affect processing we already did, or records we must keep by law.',
        ],
      },
      {
        id: 'sharing',
        h: '4. Sharing your data',
        p: [
          'We do not sell or rent your personal data. We share it only with service providers who help us complete your order, such as courier and delivery partners and payment providers, and only the details they need. We may also share data when a court, the law or a government authority requires it.',
        ],
      },
      {
        id: 'payments',
        h: '5. Payments',
        p: [
          'We do not store your full card, UPI or bank account details on this site. Payments are processed by our payment partner, and we receive only the details needed to confirm your payment, such as the amount, date and a reference number.',
        ],
      },
      {
        id: 'cookies',
        h: '6. Cookies and third-party services',
        p: [
          'This site does not use advertising or tracking cookies. Our hosting and font providers may receive basic technical data that your browser sends to load the page. If we add analytics or other tools later, we will update this policy first.',
        ],
      },
      {
        id: 'retention',
        h: '7. How long we keep your data',
        p: [
          'We keep your order and contact records only as long as needed to complete your order, honour the refund window and meet tax and other legal duties. After that, we delete or anonymise the data.',
        ],
      },
      {
        id: 'your-rights',
        h: '8. Your rights',
        p: ['You can ask us to:'],
        list: [
          'Show you the personal data we hold about you and correct it if it is wrong.',
          'Delete your personal data where we do not need to keep it by law.',
          'Withdraw the consent you gave us earlier.',
          'Register a complaint with us or with the Data Protection Board of India.',
        ],
      },
      {
        id: 'your-rights-contact',
        h: '9. How to use your rights',
        p: [
          'To use any of these rights, write to contactus@aavishkarlabs.com. We may need to confirm your identity before we act on your request. We reply within 30 days.',
        ],
      },
      {
        id: 'children',
        h: '10. Children',
        p: [
          'If you are under 18, please use this site and place orders only with the consent and help of your parent or guardian.',
        ],
      },
      {
        id: 'security',
        h: '11. Data security',
        p: [
          'We use reasonable technical and organisational safeguards to protect your data. No website or transmission method is fully secure, so please share personal details with care.',
        ],
      },
      {
        id: 'changes',
        h: '12. Changes to this policy',
        p: [
          'We may update this policy from time to time. The latest version is always on this page, with the date it was last updated.',
        ],
      },
      {
        id: 'contact',
        h: '13. Contact us',
        p: [
          'For any question or request about this policy or your data, write to Aavishkar Labs at contactus@aavishkarlabs.com. Business address: Coming soon (published on our Contact page once finalised).',
        ],
      },
    ],
  },
  '/terms': {
    eyebrow: 'Terms',
    title: (
      <>
        Terms &amp; <em>Conditions</em>
      </>
    ),
    intro:
      'These Terms & Conditions (the "Terms") govern your use of aavishkarlabs.com and the kits you buy from Aavishkar Labs. By using this site or placing an order, you agree to these Terms, our Privacy Policy, our Refund & Cancellation Policy and our Shipping & Delivery Policy.',
    sections: [
      {
        id: 'about-us',
        h: '1. About us',
        p: [
          'Aavishkar Labs ("we", "us", "our") sells hands-on robotics and AI learning kits and runs training programs. You can reach us at contactus@aavishkarlabs.com. Our business address will be published on this site once finalised.',
        ],
      },
      {
        id: 'use-of-site',
        h: '2. Use of this site',
        p: [
          'You may use this site and its content for personal, non-commercial learning only. You must not misuse the site, try to break its security, copy it for commercial use, or use its content in a misleading way.',
          'All text, designs, logos, models, simulations and images on this site belong to Aavishkar Labs or are used with permission.',
        ],
      },
      {
        id: 'kits-and-prices',
        h: '3. Kits and prices',
        p: [
          'Our kits and their current prices are listed on the Kits page. All prices are in Indian Rupees (INR). The price shown when you place an order is the price that applies to that order.',
          'Kit contents are being finalised and will be listed on the Kits page. We may change kit contents, prices and offers at any time. Product visuals and descriptions are indicative. When a kit is updated, we may supply a part of equal or better value.',
        ],
      },
      {
        id: 'orders',
        h: '4. Orders',
        p: [
          'You can place an order by writing to contactus@aavishkarlabs.com. We confirm your order and share payment details by email. An order is a request until we confirm it by email and receive payment.',
          'We may cancel an order if a kit is unavailable, if a price or description was wrong, or if we suspect fraud. In that case we give you a full refund.',
        ],
      },
      {
        id: 'payment',
        h: '5. Payment',
        p: [
          'You pay the full price at the time of order through the payment method we share with your order confirmation. Please do not send payment to any other account or person. We are not responsible for payments made outside our confirmed payment details.',
        ],
      },
      {
        id: 'shipping',
        h: '6. Shipping and delivery',
        p: [
          'Shipping and delivery are governed by our Shipping & Delivery Policy. Every kit includes free shipping across India (PAN India) and delivery within 7 days of order confirmation.',
        ],
      },
      {
        id: 'refunds',
        h: '7. Returns and refunds',
        p: [
          'Returns, cancellations and refunds are governed by our Refund & Cancellation Policy. Every kit includes a 15-day refund window from the date of delivery.',
        ],
      },
      {
        id: 'safety',
        h: '8. Safe use of kits',
        p: [
          'Our kits contain electronic parts, tools and small components. Follow the instructions that come with the kit, use tools with care and keep small parts away from young children. Use adult supervision where needed. Kits are for learning and prototyping only, not for medical, safety-critical or industrial use.',
          'We are not liable for damage, injury or loss caused by misuse, wrong assembly, modification or use outside the instructions.',
        ],
      },
      {
        id: 'liability',
        h: '9. Limitation of liability',
        p: [
          'To the extent allowed by law, our total liability for any claim about an order is limited to the amount you paid for that order. Nothing in these Terms limits or removes the rights you have as a consumer under the Consumer Protection Act, 2019 or other applicable Indian law.',
        ],
      },
      {
        id: 'governing-law',
        h: '10. Governing law and disputes',
        p: [
          'These Terms are governed by the laws of India. If you have a complaint, please write to us first so we can try to solve it. Disputes that cannot be solved will be subject to the jurisdiction of the courts that have authority over our registered place of business.',
        ],
      },
      {
        id: 'grievance',
        h: '11. Grievance redressal',
        p: [
          'Grievance Officer: Aavishkar Labs. Email: contactus@aavishkarlabs.com. We acknowledge every complaint within 48 hours and try to resolve it within 30 days, in line with the Consumer Protection (E-Commerce) Rules, 2020.',
        ],
      },
      {
        id: 'changes',
        h: '12. Changes to these Terms',
        p: [
          'We may update these Terms from time to time. The latest version is always on this page, with the date it was last updated.',
        ],
      },
      {
        id: 'contact',
        h: '13. Contact us',
        p: ['For any question about these Terms, write to Aavishkar Labs at contactus@aavishkarlabs.com.'],
      },
    ],
  },
  '/refund-policy': {
    eyebrow: 'Refunds',
    title: (
      <>
        Refund &amp; <em>Cancellation</em>
      </>
    ),
    intro:
      'This Refund & Cancellation Policy explains how cancellations, returns and refunds work for kits bought from Aavishkar Labs. It forms part of our Terms & Conditions. Every kit includes a 15-day refund window from the date you receive it.',
    sections: [
      {
        id: 'refund-window',
        h: '1. 15-day refund window',
        p: [
          'Every kit includes a 15-day refund window. You can request a refund within 15 days from the date you receive your kit. Write to contactus@aavishkarlabs.com with your order details and the reason for the refund.',
        ],
      },
      {
        id: 'cancel-before-dispatch',
        h: '2. Cancellation before dispatch',
        p: [
          'If you cancel an order before it is dispatched, you get a full refund. Write to contactus@aavishkarlabs.com as early as possible with your order details.',
        ],
      },
      {
        id: 'returning-a-kit',
        h: '3. Returning a kit',
        p: [
          'To return a kit, write to us within the 15-day window. Keep the kit unused, in the original packaging, with all parts and accessories. Wait for our email confirming the return address and method before you send it back. You can also share photos if the kit arrived damaged or with parts missing.',
        ],
      },
      {
        id: 'damaged-kits',
        h: '4. Damaged, defective or wrong kits',
        p: [
          'If your kit arrives damaged, does not work when built by the instructions, or is not what you ordered, write to us within 15 days of delivery with photos or a short video. We will replace the part or kit, or give you a refund, after we check it.',
        ],
      },
      {
        id: 'exclusions',
        h: '5. When a refund can be refused',
        p: ['We may refuse a refund if:'],
        list: [
          'The request is made after the 15-day window.',
          'The kit is used, damaged by misuse, wrong assembly, water, fire or modification, or has missing parts.',
          'The kit is not in its original packaging.',
          'The damage happened after delivery and was not reported within the window.',
        ],
      },
      {
        id: 'how-refunds-are-paid',
        h: '6. How refunds are paid',
        p: [
          'After we approve your refund, we send it to the same account or payment method you used to pay, within 7 working days. For cash or bank payments we may ask for your bank details to process the refund. If you paid by UPI or card, the refund goes back to that UPI ID or card.',
          'Every kit ships free across India, so no shipping charge applies to your order.',
        ],
      },
      {
        id: 'orders-we-cancel',
        h: '7. Refunds for orders we cancel',
        p: [
          'If we cancel your order because a kit is unavailable, priced wrongly or we suspect fraud, we give you a full refund within 7 working days.',
        ],
      },
      {
        id: 'contact',
        h: '8. Contact for refunds',
        p: [
          'Email contactus@aavishkarlabs.com with the subject "Refund request". We acknowledge every request within 48 hours and try to resolve it within 30 days, in line with the Consumer Protection (E-Commerce) Rules, 2020.',
        ],
      },
    ],
  },
  '/shipping-policy': {
    eyebrow: 'Shipping',
    title: (
      <>
        Shipping &amp; <em>Delivery</em>
      </>
    ),
    intro:
      'This Shipping & Delivery Policy explains how Aavishkar Labs packs, ships and delivers kits across India. It forms part of our Terms & Conditions. Every kit we sell ships free across India and is delivered within 7 days of order confirmation.',
    sections: [
      {
        id: 'where-we-ship',
        h: '1. Where we ship',
        p: ['We ship kits across India (PAN India). At present we do not ship outside India.'],
      },
      {
        id: 'free-shipping',
        h: '2. Free shipping PAN India',
        p: [
          'Every kit includes free shipping to every PIN code in India. This applies to all six kits, from the Start Kit (₹5,000) to the Mr. Robot Kit (₹35,000). No shipping charge applies to any kit order.',
        ],
      },
      {
        id: 'delivery-time',
        h: '3. 7-day delivery',
        p: [
          'Every kit is delivered within 7 days of order confirmation. If a courier delay, weather, public holiday or another event outside our control delays your order, we keep you informed by email.',
        ],
      },
      {
        id: 'dispatch-time',
        h: '4. Dispatch and tracking',
        p: [
          'We pack and dispatch kits from our lab after we confirm your order and receive payment. When your order is dispatched, we share the courier name and tracking details with you by email.',
        ],
      },
      {
        id: 'address',
        h: '5. Address and contact details',
        p: [
          'Please give a full address with your PIN code and a working phone number. Check your details before you confirm the order. We are not responsible for a delay or failed delivery caused by a wrong or incomplete address, or if nobody is available to receive the parcel.',
        ],
      },
      {
        id: 'receiving',
        h: '6. When your kit arrives',
        p: [
          'Check the parcel when it arrives. If the box is damaged or open, tell the delivery person and write to us within 15 days of delivery with photos. We will replace the part or kit, or refund it, under our Refund & Cancellation Policy.',
        ],
      },
      {
        id: 'contact',
        h: '7. Contact us',
        p: [
          'For any question about your delivery, write to contactus@aavishkarlabs.com with your order details. We acknowledge every message within 48 hours.',
        ],
      },
    ],
  },
}

function Legal({ doc }) {
  return (
    <div className="page">
      <section className="section legal">
        <div className="wrap">
          <Reveal>
            <header className="legal__head">
              <p className="eyebrow">Legal / {doc.eyebrow}</p>
              <h1>{doc.title}</h1>
              <p className="legal__updated">Last updated / {LEGAL_DATE}</p>
            </header>
          </Reveal>
          <div className="legal__layout">
            <nav className="legal__toc" aria-label="On this page">
              <span className="label">On this page</span>
              {doc.sections.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  <span>{s.h.split('.')[0].padStart(2, '0')}</span>
                  {s.h.replace(/^\d+\.\s*/, '')}
                </a>
              ))}
            </nav>
            <Reveal delay={40}>
              <p className="legal__intro">{doc.intro}</p>
              {doc.sections.map((s) => (
                <section key={s.id} id={s.id} className="legal__sec">
                  <h2>{s.h}</h2>
                  {s.p.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                  {s.list && (
                    <ul>
                      {s.list.map((li, i) => (
                        <li key={i}>{li}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
              <div className="legal__contact">
                <span className="label">Questions about this policy</span>
                <a href="mailto:contactus@aavishkarlabs.com">contactus@aavishkarlabs.com</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function App() {
  const [progress, setProgress] = useState(0)
  const [loc, setLoc] = useState(currentLocation)
  const [tick, setTick] = useState(0)
  const { path, hash } = loc

  const navigate = (to) => {
    const url = new URL(to, window.location.origin)
    const cleanPath = url.pathname.replace(/\/+$/, '') || '/'
    const known = Boolean(PAGES[cleanPath])
    const nextPath = known ? cleanPath : '/'
    const nextHash = known ? url.hash : ''
    const nextUrl = `${nextPath}${nextHash}`
    const currentUrl = `${window.location.pathname.replace(/\/+$/, '') || '/'}${window.location.hash}`
    if (currentUrl !== nextUrl) {
      window.history.pushState({}, '', nextUrl)
    }
    setLoc({ path: nextPath, hash: nextHash })
    setTick((t) => t + 1)
  }

  useEffect(() => {
    const onPop = () => {
      setLoc(currentLocation())
      setTick((t) => t + 1)
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onPop)
    }
  }, [])

  useEffect(() => {
    document.title = PAGES[path] || PAGES['/']
  }, [path])

  useLayoutEffect(() => {
    const target = hash.length > 1 ? document.getElementById(hash.slice(1)) : null
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [path, hash, tick])

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setProgress(h > 0 ? (window.scrollY / h) * 100 : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [path])

  const router = { path, hash, navigate }

  return (
    <RouterContext.Provider value={router}>
      <div className="progress" style={{ width: `${progress}%` }} />
      <Topbar />
      <Nav />
      <main key={path}>
        {path === '/' && (
          <>
            <Hero />
            <Ticker />
            <CampusExplorer />
            <Programs />
            <Institutes />
            <Lab />
            <KitsTeaser />
            <Contact />
          </>
        )}
        {path === '/programs' && (
          <div className="page">
            <Programs />
          </div>
        )}
        {path === '/kits' && (
          <div className="page">
            <Kits />
          </div>
        )}
        {path === '/curriculum' && (
          <div className="page">
            <Path />
          </div>
        )}
        {path === '/builds' && (
          <div className="page">
            <Builds />
            <Numbers />
            <Quote />
          </div>
        )}
        {path === '/contact' && (
          <div className="page">
            <Contact />
          </div>
        )}
        {LEGAL_DOCS[path] && <Legal doc={LEGAL_DOCS[path]} />}
      </main>
      <Footer />
    </RouterContext.Provider>
  )
}
