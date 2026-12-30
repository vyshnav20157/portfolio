// The paper figure from the journey, now standing by the chat. Each pose is a
// pair of joint angles per arm: shoulder, then elbow. Down is 0, outwards is minus.
const POSES = {
  idle: { left: [-8, -6], right: [-8, -6] },
  hello: { left: [-8, -6], right: [-142, -22] },
  think: { left: [-8, -6], right: [-14, 166], tilt: 5, look: [2, -2] },
  read: { left: [-16, 118], right: [-16, 118], look: [0, 2.5], sheet: 'front' },
  give: { left: [-8, -6], right: [-74, -12], look: [2.5, 0], sheet: 'hand', smile: true },
  shrug: { left: [-30, -112], right: [-30, -112], tilt: -7, brows: -3, lift: -3 },
}
const move = 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out'

function Arm({ angles: [shoulder, elbow], side, children }) {
  return (
    <g transform={side === 'left' ? 'translate(41 80) scale(-1 1)' : 'translate(79 80)'}>
      <g style={{ transform: `rotate(${shoulder}deg)`, transition: move }}>
        <rect x="-5.5" y="-4" width="11" height="36" rx="5.5" fill="#a11a42" />
        <g style={{ transform: `translateY(28px) rotate(${elbow}deg)`, transition: move }}>
          <rect x="-5" y="-4" width="10" height="31" rx="5" fill="#a11a42" />
          <circle cy="30" r="5.6" fill="#f4e9e4" />
          {children}
        </g>
      </g>
    </g>
  )
}

const Lines = () => <path d="M5 8h18M5 14h18M5 20h12" stroke="#c98f86" strokeWidth="2" strokeLinecap="round" />

export default function Host({ pose, className = '' }) {
  const p = POSES[pose]
  const [lx, ly] = p.look ?? [0, 0]
  return (
    <svg viewBox="0 0 120 200" overflow="visible" className={className} aria-hidden="true">
      <rect x="42" y="136" width="14" height="60" rx="6" fill="#e9cfc6" />
      <rect x="64" y="136" width="14" height="60" rx="6" fill="#e9cfc6" />
      <path d="M40 200q0-8 9-8h7v8zM80 200q0-8-9-8h-7v8z" fill="#3b1c20" />
      <g style={{ transform: `translateY(${p.lift ?? 0}px)`, transition: move }}>
        <Arm side="left" angles={p.left} />
        <path d="M43 72h34q7 0 8 8l5 70H30l5-70q1-8 8-8z" fill="#8a1538" />
        <path d="M60 74v76" stroke="#6b0f2b" strokeWidth="2" />
        <g style={{ opacity: p.sheet === 'front' ? 1 : 0, transition: move }}>
          <g transform="translate(46 88)">
            <path d="M0 0h28v36H0z" fill="#f4e9e4" />
            <Lines />
          </g>
        </g>
        <Arm side="right" angles={p.right}>
          <g style={{ opacity: p.sheet === 'hand' ? 1 : 0, transition: move }}>
            <g transform="translate(0 30) rotate(86) translate(-14 -36)">
              <path d="M0 0h28v36H0z" fill="#f4e9e4" />
              <Lines />
            </g>
          </g>
        </Arm>
        <path d="M42 66h36v11H42z M66 72h10v26H66z" fill="#ffb45e" />
        <g style={{ transformOrigin: '60px 64px', transform: `rotate(${p.tilt ?? 0}deg)`, transition: move }}>
          <circle cx="60" cy="42" r="24" fill="#f4e9e4" />
          <path d="M35 42q-4-30 26-30 27 0 24 30-5-14-13-17-16 6-29 1-6 5-8 16z" fill="#2a0d12" />
          <g style={{ transform: `translate(${lx}px, ${ly}px)`, transition: move }}>
            <circle cx="51" cy="45" r="2.4" fill="#2a0d12" />
            <circle cx="69" cy="45" r="2.4" fill="#2a0d12" />
          </g>
          <path
            d="M46 38q5-3 9 0M65 38q5-3 9 0"
            stroke="#2a0d12"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            style={{ transform: `translateY(${p.brows ?? 0}px)`, transition: move }}
          />
          <path
            d={pose === 'shrug' ? 'M54 56q6-3 12 0' : p.smile || pose === 'hello' ? 'M52 53q8 8 16 0' : 'M54 54q6 4 12 0'}
            stroke="#2a0d12"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </g>
    </svg>
  )
}
