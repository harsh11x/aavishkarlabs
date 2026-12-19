import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import CampusCutaway from './components/CampusCutaway.jsx'
import LineFollower from './components/LineFollower.jsx'
import MazeSolver from './components/MazeSolver.jsx'

/* ---------- routing ---------- */

const PAGES = {
  '/': 'AAVISHKAR LABS — Robotics, AI, ML & Deep Learning',
  '/programs': 'Programs — AAVISHKAR LABS',
  '/curriculum': 'Curriculum — AAVISHKAR LABS',
  '/builds': 'Student Builds — AAVISHKAR LABS',
  '/contact': 'Book a Lab Tour — AAVISHKAR LABS',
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
  { href: '/#campus', label: 'The Floor', active: (path, hash) => path === '/' && hash !== '#lab' },
  { href: '/programs', label: 'Programs', active: (path) => path === '/programs' },
  { href: '/#lab', label: 'Simulations', active: (path, hash) => path === '/' && hash === '#lab' },
  { href: '/curriculum', label: 'Curriculum', active: (path) => path === '/curriculum' },
  { href: '/builds', label: 'Builds', active: (path) => path === '/builds' },
]

/* ---------- nav ---------- */

function Nav() {
  const { path, hash } = useContext(RouterContext)
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [path])

  return (
    <header className={`nav ${solid || path !== '/' ? 'nav--solid' : ''}`}>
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

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap">
        <div className="hero__meta">
          <span>Aavishkar Labs / Open Floor 02</span>
          <span>Robotics — Applied AI — Deep Learning</span>
          <span>Interactive campus model</span>
        </div>

        <div className="hero__headline">
          <h1>
            <span className="hero__line">The classroom</span>
            <span className="hero__line hero__line--two">
              is the <em>machine.</em>
            </span>
          </h1>
          <div className="hero__stamp" aria-hidden="true">
            <strong>04</strong>
            <span>
              ROOMS
              <br />
              ONE LAB
            </span>
          </div>
        </div>

        <div className="hero__lower">
          <p className="hero__lede">
            A hands-on institute for robotics and applied AI. Two classrooms. Two labs. Every seat
            faces a machine you build, program and prove.
          </p>
          <div className="hero__actions">
            <SiteLink className="btn" to="/#campus">
              Walk the floor <Arrow />
            </SiteLink>
            <SiteLink className="textlink" to="/programs">
              Explore programs <Arrow />
            </SiteLink>
          </div>
          <dl className="hero__facts">
            <div>
              <dt>02</dt>
              <dd>Classrooms in session</dd>
            </div>
            <div>
              <dt>02</dt>
              <dd>Labs building live</dd>
            </div>
            <div>
              <dt>16</dt>
              <dd>Seats per cohort</dd>
            </div>
          </dl>
        </div>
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
              <p className="eyebrow">01 / The open floor</p>
              <h2>
                Four rooms.
                <br />
                <em>All alive.</em>
              </h2>
            </div>
            <div className="campus__intro">
              <p className="lede">
                This is not a campus tour. It is the work, in real time. Two rooms run taught
                sessions. Two rooms run builds, tests and drive trials. Click a room on the model,
                or choose one below.
              </p>
              <p className="liveflag">
                <i aria-hidden="true" /> Live floor / 04 rooms active
              </p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={70}>
          <div className="viewer">
            <div className="viewer__bar">
              <span className="viewer__bar-title">Aavishkar / Floor 02 / Cutaway view</span>
              <span className="viewer__bar-meta">4 rooms — 2 classrooms — 2 labs</span>
              <button
                type="button"
                className={`viewer__all ${activeId === null ? 'is-on' : ''}`}
                onClick={() => setActiveId(null)}
                aria-pressed={activeId === null}
              >
                All rooms
              </button>
            </div>
            <div className="viewer__stage">
              <CampusCutaway activeId={activeId} onSelect={setActiveId} />
              <div className="viewer__overlay viewer__overlay--tl" aria-hidden="true">
                <span className="chip">{room ? `Room ${room.id} / ${room.kind}` : 'All rooms / Live'}</span>
                <strong>{room ? room.title : 'Open cutaway'}</strong>
              </div>
              <div className="viewer__overlay viewer__overlay--bl" aria-hidden="true">
                <span>Click a room to zoom in</span>
                <span>{activeId ? 'Use “All rooms” to pull back' : 'No roof. No slides. Nowhere to hide.'}</span>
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
              <p className="eyebrow">02 / Programs</p>
              <h2>
                Pick your
                <br />
                <em>obsession.</em>
              </h2>
            </div>
            <p className="lede">
              Every track is built around a machine you take home. Theory comes first only when it
              makes the build work. Open a track to see what you will learn.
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
                    <span className="program__tags">{p.tags.join(' / ')}</span>
                    <span className="program__meta">
                      {p.weeks} — {p.level}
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

/* ---------- simulations ---------- */

function Lab() {
  return (
    <section className="section lab" id="lab">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">03 / Live simulations</p>
              <h2>
                The lab,
                <br />
                <em>running right now.</em>
              </h2>
            </div>
            <p className="lede">
              These are not videos. Both machines are simulated in your browser with the same
              algorithms our students write in week three: a steering loop and a breadth-first
              search. Pause them, change their inputs and watch what happens.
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
              <p className="eyebrow">04 / Curriculum</p>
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
              <p className="eyebrow">05 / Built in the lab</p>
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
          <p className="eyebrow">06 / Student</p>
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
        <p className="eyebrow">Admissions open / 16 seats per cohort</p>
        <h2>
          Come build
          <br />
          <em>with us.</em>
        </h2>
        <div className="cta__row">
          <p className="lede">
            Visit the lab, meet a mentor and drive a robot before you decide. Seats are limited to
            sixteen per cohort.
          </p>
          <div className="cta__actions">
            <a className="btn btn--light" href="mailto:hello@aavishkarlabs.com?subject=Lab%20tour">
              Book a lab tour <Arrow />
            </a>
            <a className="btn btn--ghost" href="mailto:hello@aavishkarlabs.com?subject=Programs">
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
          <p>Robotics, AI, machine learning and deep learning. Taught on the bench, not the slide.</p>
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
          <SiteLink to="/#campus">The Floor</SiteLink>
          <SiteLink to="/#lab">Simulations</SiteLink>
          <SiteLink to="/curriculum">Curriculum</SiteLink>
          <SiteLink to="/builds">Student builds</SiteLink>
          <SiteLink to="/contact">Admissions</SiteLink>
        </div>
        <div className="footer__col">
          <h4>Contact</h4>
          <a href="mailto:hello@aavishkarlabs.com">hello@aavishkarlabs.com</a>
          <a href="tel:+910000000000">+91 00000 00000</a>
          <span>Mon–Sat / 09:00–19:00</span>
        </div>
      </div>
      <div className="wrap">
        <div className="footer__mega" aria-hidden="true">
          AAVISHKAR
        </div>
      </div>
      <div className="wrap footer__base">
        <span>© {new Date().getFullYear()} AAVISHKAR LABS. All rights reserved.</span>
        <span>Built for builders</span>
      </div>
    </footer>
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
    return () => window.removeEventListener('popstate', onPop)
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
      <Nav />
      <main key={path}>
        {path === '/' && (
          <>
            <Hero />
            <Ticker />
            <CampusExplorer />
            <Lab />
          </>
        )}
        {path === '/programs' && (
          <div className="page">
            <Programs />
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
      </main>
      <Footer />
    </RouterContext.Provider>
  )
}
