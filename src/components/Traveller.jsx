// Me, cut out of paper. The same figure at three ages, walked along by scroll:
// --step swings the limbs and comes from how far down the scene you are.
const PAPER = '#f4e9e4'
const FOLD = '#d3b8b0'
const HAIR = '#2a0d12'

const LOOKS = {
  qatar: { top: '#ff5147', legs: FOLD, scale: 0.68 },
  india: { top: '#ffb45e', legs: '#e9cfc6', scale: 0.92 },
  uk: { top: '#8a1538', legs: '#e9cfc6', scale: 1 },
}

function Limb({ x, y, w, h, fill, swing, children }) {
  return (
    <g style={{ transformOrigin: `${x}px ${y}px`, transform: `rotate(calc(var(--step, 0) * ${swing}deg))` }}>
      <rect x={x - w / 2} y={y - 2} width={w} height={h} rx={w / 2} fill={fill} />
      {children}
    </g>
  )
}

export default function Traveller({ stop, className, style }) {
  const look = LOOKS[stop]
  const kid = stop === 'qatar'
  return (
    <svg
      viewBox="0 0 100 180"
      overflow="visible"
      className={className}
      style={{ ...style, '--grow': look.scale, transformOrigin: '50% 100%' }}
      aria-hidden="true"
    >
      <g style={{ transformOrigin: '50px 176px', transform: 'scale(var(--grow))' }}>
        <Limb x={46} y={112} w={12} h={62} fill={look.legs} swing={-24} />
        <Limb x={42} y={66} w={9} h={44} fill={FOLD} swing={26} />
        {stop === 'india' && <rect x="22" y="60" width="22" height="40" rx="8" fill="#8a1538" />}
        {stop === 'uk' && (
          <g>
            <rect x="8" y="132" width="26" height="36" rx="4" fill="#ff5147" />
            <path d="M15 132v-12h12v12" fill="none" stroke={FOLD} strokeWidth="2.5" />
            <circle cx="14" cy="171" r="3.5" fill={FOLD} />
            <circle cx="28" cy="171" r="3.5" fill={FOLD} />
          </g>
        )}
        <path d={stop === 'uk' ? 'M37 60h27q5 0 5 6l4 66H33l0-66q0-6 4-6z' : 'M37 60h27q5 0 5 6v54H33V66q0-6 4-6z'} fill={look.top} />
        <Limb x={56} y={112} w={12} h={62} fill={look.legs} swing={24} />
        {stop === 'uk' && <path d="M36 57h29v9H36z M58 64h8v26h-8z" fill="#ffb45e" />}
        <rect x="46" y="50" width="10" height="12" fill={FOLD} />
        <circle cx="51" cy="36" r={kid ? 19 : 17} fill={PAPER} />
        <path
          d={kid ? 'M32 36q-2-22 19-22 20 0 19 17-9-7-20-6-9 1-12 11z' : 'M34 36q-3-21 17-21 19 0 18 15-9-5-18-4-9 1-11 10z'}
          fill={HAIR}
        />
        <circle cx="62" cy="37" r="1.9" fill={HAIR} />
        <path d="M58 45q4 2 6-1" stroke={HAIR} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {stop === 'uk' ? (
          <g className="waver" style={{ transformOrigin: '63px 68px' }}>
            <rect x="58.5" y="66" width="9" height="44" rx="4.5" fill={look.top} />
            <circle cx="63" cy="111" r="5" fill={PAPER} />
          </g>
        ) : (
          <g
            style={{
              transformOrigin: '60px 68px',
              transform: kid ? 'rotate(calc(-95deg - var(--throw, 0) * 40deg))' : 'rotate(calc(var(--step, 0) * -26deg))',
            }}
          >
            <rect x="55.5" y="66" width="9" height="42" rx="4.5" fill={PAPER} />
            {kid && (
              <g
                style={{
                  transformOrigin: '60px 112px',
                  transform: 'translate(0, calc(var(--throw, 0) * 420px)) rotate(calc(var(--throw, 0) * 18deg))',
                  opacity: 'calc(4 - var(--throw, 0) * 4)',
                }}
              >
                <path d="M60 140l-15-34 15 7 15-7z" fill={PAPER} />
                <path d="M60 140v-27l15-7z" fill="#ff8a7a" />
              </g>
            )}
          </g>
        )}
      </g>
    </svg>
  )
}
