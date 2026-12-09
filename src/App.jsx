import { useEffect, useRef, useState } from 'react'
import RobotArm from './components/RobotArm.jsx'
import LineFollower from './components/LineFollower.jsx'
import MazeSolver from './components/MazeSolver.jsx'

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
      { threshold: 0.12 }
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

function Logo({ width = 44 }) {
  return <span className="logo" style={{ width: `${width}px`, height: `${width / 2.44}px` }} aria-hidden="true" />
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M3 8h9M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------- data ---------- */

const TICKER = [
  'ROS 2',
  'PYTHON',
  'PYTORCH',
  'TENSORFLOW',
  'OPENCV',
  'ARDUINO',
  'ESP32',
  'SOLIDWORKS',
  'GAZEBO',
  'LINUX',
  'C++',
  'KERAS',
  'LIDAR',
  'SLAM',
]

const PROGRAMS = [
  {
    n: '01',
    title: 'Artificial Intelligence & Machine Learning',
    body: 'Regression to transformers. You clean real data, train real models and measure them against a baseline you built yourself.',
    tags: ['Python', 'scikit-learn', 'PyTorch'],
  },
  {
    n: '02',
    title: 'Deep Learning & Computer Vision',
    body: 'Convolutional networks, detection and segmentation. Your model runs on a camera feed by the end of the module.',
    tags: ['PyTorch', 'OpenCV', 'CUDA'],
  },
  {
    n: '03',
    title: 'Robotics & Embedded Systems',
    body: 'Sensors, actuators, motor drivers and control loops. You solder the board, flash the firmware and tune the PID.',
    tags: ['Arduino', 'ESP32', 'PCB'],
  },
  {
    n: '04',
    title: 'Autonomous Systems',
    body: 'Mapping, localisation and path planning. Your robot explores a room it has never seen and finds the shortest way out.',
    tags: ['ROS 2', 'Gazebo', 'LiDAR'],
  },
]

const STEPS = [
  { n: '01', t: 'Foundations', d: 'Four weeks of electronics, Python and the maths that actually gets used.', w: 'WEEK 1–4' },
  { n: '02', t: 'Build', d: 'You assemble a differential-drive robot and make it move in a straight line.', w: 'WEEK 5–10' },
  { n: '03', t: 'Train', d: 'You add sensors, collect data and train the model that reads them.', w: 'WEEK 11–16' },
  { n: '04', t: 'Deploy', d: 'Your machine runs the task alone, on the floor, in front of the cohort.', w: 'WEEK 17–20' },
]

const BUILDS = [
  {
    img: '/project-arm.jpg',
    title: 'Six-axis pick and place cell',
    meta: 'Inverse kinematics · ROS 2 · 0.4 mm repeatability',
  },
  {
    img: '/project-line.jpg',
    title: 'Line follower, 1.2 m/s',
    meta: 'Five-channel IR array · PID · custom PCB',
  },
  {
    img: '/project-maze.jpg',
    title: 'Maze solver on ESP32',
    meta: 'Flood fill · 19×13 grid · 8 seconds to exit',
  },
]

const STATS = [
  { k: '1,200+', v: 'Learners trained' },
  { k: '40+', v: 'Lab benches' },
  { k: '18', v: 'Industry mentors' },
  { k: '92%', v: 'Placement rate' },
]

/* ---------- sections ---------- */

function Nav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''}`}>
      <div className="wrap nav__inner">
        <a className="brand" href="#top">
          <Logo width={46} />
          <span className="brand__text">
            AAVISHKAR <em>LABS</em>
          </span>
        </a>
        <nav className="nav__links">
          <a href="#programs">Programs</a>
          <a href="#lab">The Lab</a>
          <a href="#path">Curriculum</a>
          <a href="#builds">Builds</a>
        </nav>
        <a className="btn btn--sm" href="#contact">
          Book a lab tour <Arrow />
        </a>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="dot" /> Robotics · AI · ML · Deep Learning
          </p>
          <h1>
            Build the machines
            <br />
            that <span className="hl">think</span>.
          </h1>
          <p className="lede">
            AAVISHKAR LABS is a hands-on institute for robotics and applied AI. You wire the
            circuits, train the models and watch your machine find its own way out.
          </p>
          <div className="hero__cta">
            <a className="btn" href="#programs">
              Explore programs <Arrow />
            </a>
            <a className="btn btn--ghost" href="#lab">
              See the lab in motion
            </a>
          </div>
          <ul className="hero__meta">
            <li>
              <strong>1,200+</strong> learners
            </li>
            <li>
              <strong>40+</strong> lab benches
            </li>
            <li>
              <strong>6</strong> tracks
            </li>
          </ul>
        </div>

        <div className="hero__stage">
          <div className="stage__frame">
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
            <div className="stage__canvas">
              <RobotArm />
            </div>
            <div className="stage__hud">
              <span className="tag">
                <span className="dot" /> Six-axis arm · live
              </span>
              <span className="tag tag--dim">Move cursor to orbit</span>
            </div>
            <div className="stage__readout">
              <span>J1 042°</span>
              <span>J2 118°</span>
              <span>J3 −064°</span>
              <span className="ok">GRIP · READY</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Ticker() {
  const row = [...TICKER, ...TICKER]
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {row.map((t, i) => (
          <span key={i}>
            {t}
            <i>✳</i>
          </span>
        ))}
      </div>
    </div>
  )
}

function Programs() {
  return (
    <section className="section" id="programs">
      <div className="wrap">
        <Reveal>
          <div className="section__head">
            <p className="eyebrow">
              <span className="dot" /> Programs
            </p>
            <h2>Four tracks. One lab floor.</h2>
            <p className="lede">
              Every track is built around a machine you take home. Theory comes first only when it
              makes the build work.
            </p>
          </div>
        </Reveal>

        <div className="cards">
          {PROGRAMS.map((p, i) => (
            <Reveal key={p.n} delay={i * 70}>
              <article className="card">
                <div className="card__top">
                  <span className="card__n">{p.n}</span>
                  <span className="card__arrow">
                    <Arrow />
                  </span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <ul className="chips">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Lab() {
  return (
    <section className="section section--lab" id="lab">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">
                <span className="dot" /> Live simulations
              </p>
              <h2>
                The lab, running
                <br />
                right now.
              </h2>
            </div>
            <p className="lede">
              These are not videos. Both machines are simulated in your browser with the same
              algorithms our students write in week three — a steering loop and a breadth-first
              search.
            </p>
          </div>
        </Reveal>

        <div className="sims">
          <Reveal>
            <div className="sim">
              <div className="sim__bar">
                <span className="sim__title">
                  <span className="dot" /> Line follower
                </span>
                <span className="sim__meta">PID · 5-CH IR · 1.2 M/S</span>
              </div>
              <div className="sim__canvaswrap">
                <LineFollower />
              </div>
              <div className="sim__foot">
                <span>Sensor array reads the line</span>
                <span className="sim__live">RUNNING</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="sim">
              <div className="sim__bar">
                <span className="sim__title">
                  <span className="dot dot--cyan" /> Maze solver
                </span>
                <span className="sim__meta">BFS · 19×13 · ESP32</span>
              </div>
              <div className="sim__canvaswrap">
                <MazeSolver />
              </div>
              <div className="sim__foot">
                <span>Flood fill finds the shortest path</span>
                <span className="sim__live sim__live--cyan">SOLVING</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Path() {
  return (
    <section className="section" id="path">
      <div className="wrap">
        <Reveal>
          <div className="section__head">
            <p className="eyebrow">
              <span className="dot" /> Curriculum
            </p>
            <h2>Twenty weeks, one machine.</h2>
          </div>
        </Reveal>

        <div className="steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 80}>
              <div className="step">
                <div className="step__rail">
                  <span className="step__node" />
                </div>
                <span className="step__w">{s.w}</span>
                <h3>
                  <span className="step__n">{s.n}</span> {s.t}
                </h3>
                <p>{s.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Builds() {
  return (
    <section className="section" id="builds">
      <div className="wrap">
        <Reveal>
          <div className="section__head section__head--split">
            <div>
              <p className="eyebrow">
                <span className="dot" /> Built in the lab
              </p>
              <h2>Student builds.</h2>
            </div>
            <p className="lede">
              Every cohort ships three machines: one that follows, one that thinks and one that
              finds its own way.
            </p>
          </div>
        </Reveal>

        <div className="builds">
          {BUILDS.map((b, i) => (
            <Reveal key={b.title} delay={i * 80}>
              <figure className="build">
                <div className="build__img">
                  <img src={b.img} alt={b.title} loading="lazy" />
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
    <section className="band">
      <div className="wrap band__grid">
        {STATS.map((s) => (
          <div className="stat" key={s.v}>
            <strong>{s.k}</strong>
            <span>{s.v}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function Quote() {
  return (
    <section className="section section--quote">
      <div className="wrap">
        <Reveal>
          <blockquote>
            <p>
              “I came in knowing Python and left with a robot that maps a room by itself. The
              mentors did not hand us answers — they handed us a multimeter.”
            </p>
            <footer>
              <span className="qmark" />
              Cohort 07 · Autonomous Systems
            </footer>
          </blockquote>
        </Reveal>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section className="cta" id="contact">
      <div className="cta__glow" aria-hidden="true" />
      <div className="wrap cta__inner">
        <p className="eyebrow">
          <span className="dot" /> Admissions open
        </p>
        <h2>
          Come build with us.
        </h2>
        <p className="lede">
          Visit the lab, meet a mentor and drive a robot before you decide. Seats are limited to
          sixteen per cohort.
        </p>
        <div className="hero__cta">
          <a className="btn" href="mailto:hello@aavishkarlabs.com?subject=Lab%20tour">
            Book a lab tour <Arrow />
          </a>
          <a className="btn btn--ghost" href="mailto:hello@aavishkarlabs.com?subject=Programs">
            Talk to a mentor
          </a>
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
            <Logo width={58} />
            <span className="brand__text">
              AAVISHKAR <em>LABS</em>
            </span>
          </div>
          <p>Robotics, AI, machine learning and deep learning — taught on the bench, not the slide.</p>
        </div>
        <div className="footer__col">
          <h4>Programs</h4>
          <a href="#programs">AI &amp; Machine Learning</a>
          <a href="#programs">Deep Learning</a>
          <a href="#programs">Robotics &amp; Embedded</a>
          <a href="#programs">Autonomous Systems</a>
        </div>
        <div className="footer__col">
          <h4>Institute</h4>
          <a href="#lab">The Lab</a>
          <a href="#path">Curriculum</a>
          <a href="#builds">Student builds</a>
          <a href="#contact">Admissions</a>
        </div>
        <div className="footer__col">
          <h4>Contact</h4>
          <a href="mailto:hello@aavishkarlabs.com">hello@aavishkarlabs.com</a>
          <a href="tel:+910000000000">+91 00000 00000</a>
          <span>Mon–Sat · 09:00–19:00</span>
        </div>
      </div>
      <div className="wrap footer__base">
        <span>© {new Date().getFullYear()} AAVISHKAR LABS. All rights reserved.</span>
        <span className="mono">BUILT FOR BUILDERS</span>
      </div>
    </footer>
  )
}

export default function App() {
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setProgress(h > 0 ? (window.scrollY / h) * 100 : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <div className="progress" style={{ width: `${progress}%` }} />
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <Programs />
        <Lab />
        <Path />
        <Builds />
        <Numbers />
        <Quote />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
