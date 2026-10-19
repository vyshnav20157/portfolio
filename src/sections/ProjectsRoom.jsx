import projects from '../data/projects.json'
import ListView from '../components/ListView'
import ProjectPanel from '../components/ProjectPanel'

const ACCENTS = ['#2EF2FF', '#FF2E9A', '#C6FF3A', '#FF8A2B']
const accentFor = (id) => ACCENTS[Math.max(0, projects.findIndex((p) => p.id === id)) % ACCENTS.length]

// The jagged edge, in a 1200 x 80 box. Ivory sits above it, the room below.
const TEAR = '0,34 60,52 130,30 200,60 260,28 330,50 390,24 470,62 520,32 600,58 660,20 740,52 800,26 880,64 940,34 1010,58 1080,28 1130,54 1200,36'

function TearEdge({ flip = false }) {
  return (
    <svg
      viewBox="0 0 1200 80"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 z-10 h-12 w-full sm:h-20 ${flip ? 'bottom-0 rotate-180' : 'top-0'}`}
      aria-hidden
    >
      <polygon points={`0,0 1200,0 1200,36 ${TEAR.split(' ').reverse().join(' ')}`} fill="#FAF7F0" />
      <polyline
        points={TEAR}
        fill="none"
        stroke="#2EF2FF"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        style={{ filter: 'drop-shadow(0 0 6px #2EF2FF) drop-shadow(0 0 14px #2EF2FF88)' }}
      />
    </svg>
  )
}

// A few paper fragments torn loose from the ivory page.
const SHARDS = [
  { left: '8%', top: '4.5rem', size: 18, r: -14, delay: 0 },
  { left: '31%', top: '5.5rem', size: 10, r: 22, delay: 1.2 },
  { left: '67%', top: '4.8rem', size: 14, r: 8, delay: 0.6 },
  { left: '88%', top: '6rem', size: 9, r: -30, delay: 1.8 },
]

function Shards() {
  return SHARDS.map((s, i) => (
    <svg
      key={i}
      viewBox="0 0 10 10"
      width={s.size}
      height={s.size}
      className="pointer-events-none absolute z-10 hidden sm:block"
      style={{
        left: s.left,
        top: s.top,
        '--r': `${s.r}deg`,
        animation: `shard-float 6s ease-in-out ${s.delay}s infinite`,
      }}
      aria-hidden
    >
      <polygon points="0,2 9,0 10,7 3,10" fill="#F0EAD6" opacity="0.9" />
    </svg>
  ))
}

export default function ProjectsRoom({ activeId, onOpen, onClose }) {
  const active = projects.find((p) => p.id === activeId) || null

  return (
    <section id="projects" className="room relative overflow-hidden bg-violet text-white" aria-labelledby="projects-title">
      <TearEdge />
      <Shards />
      <div
        className="relative px-4 pb-28 pt-24 sm:px-6 sm:pb-36 sm:pt-36"
        style={{
          boxShadow: 'inset 0 30px 60px -30px #000, inset 0 -30px 60px -30px #000',
          background:
            'radial-gradient(ellipse 60% 40% at 20% 30%, #2EF2FF14, transparent), radial-gradient(ellipse 50% 40% at 85% 70%, #FF2E9A14, transparent)',
        }}
      >
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">// the workspace</p>
          <h2 id="projects-title" className="mt-3 text-4xl text-white sm:text-5xl">
            Projects
          </h2>
          <p className="mt-3 max-w-xl text-white/65">
            Computer vision, language, retrieval and a peer-reviewed paper. Open any of them for the problem, the approach
            and the result.
          </p>
          <div className="mt-10">
            <ListView projects={projects} accentFor={accentFor} onOpen={onOpen} />
          </div>
        </div>
      </div>
      <TearEdge flip />
      <ProjectPanel project={active} accent={active ? accentFor(active.id) : null} onClose={onClose} />
    </section>
  )
}
