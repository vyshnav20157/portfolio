// Three skylines cut from the same paper. Always scaled by height, so nothing is
// ever cut off at the top. Narrow screens lose the sides, wide ones get Wings.
const NIGHT = '#120708'

function Scene({ children, label, className = '' }) {
  return (
    <svg
      viewBox="0 0 1440 520"
      className={`absolute bottom-14 left-1/2 aspect-[1440/520] h-[42svh] max-w-none -translate-x-1/2 overflow-visible md:bottom-0 md:h-[47svh] ${className}`}
      role="img"
      aria-label={label}
    >
      {children}
    </svg>
  )
}

// Layers rise into place at different speeds as the scene arrives, and slide past
// at different speeds while the figure walks. The nearest moves the most.
const Layer = ({ depth, children }) => (
  <g style={{ transform: `translate(calc(var(--drift, 0) * ${depth * 0.35 - 105}px), calc((1 - var(--in, 0)) * ${depth}px))` }}>{children}</g>
)

// Repeats the ground and rooftops, mirrored, past both edges of the drawing.
const Wings = ({ id, children }) => (
  <>
    <g id={id}>{children}</g>
    <use href={`#${id}`} transform="translate(-40 0) scale(-1 1)" />
    <use href={`#${id}`} transform="translate(2920 0) scale(-1 1)" />
  </>
)

const lights = (list, fill) =>
  list.map(([x, y], i) => (
    <rect key={i} x={x} y={y} width="4" height="6" fill={fill} style={{ animation: `twinkle ${4 + (i % 5)}s ease-in-out ${-i}s infinite` }} />
  ))

function Palm({ x, y, s = 1, fill }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M-4 0q6-50 0-96h7q5 48 2 96z" />
      <path d="M0-96q-34-26-58 2 30-14 58-2zM0-96q34-26 58 2-30-14-58-2zM0-96q-42-4-50 34 18-28 50-34zM0-96q42-4 50 34-18-28-50-34zM0-96q-10-34-36-34 22 10 36 34zM0-96q10-34 36-34-22 10-36 34z" />
    </g>
  )
}

export function Qatar() {
  return (
    <Scene label="Doha at sunset: the West Bay towers, the Museum of Islamic Art, a dhow and sand dunes">
      <Layer depth={260}>
        <g fill="#7a1c33">
          <path d="M300 410V300h44v110zM352 410V262l30-18v166zM392 410V320h40v90z" />
          <path d="M452 410V228q0-10 10-14l26-10v206z" />
          <path d="M508 410V250h16V236h18v14h16v160z" />
          <path d="M604 410q26-92 0-176h70q-26 84 0 176z" />
          <path d="M716 410V262q0-58 29-78 29 20 29 78v148z" />
          <path d="M743 188l2-44 2 44z" />
          <path d="M800 410V240l22-20v190zM830 410V220l22 20v170z" />
          <path d="M876 410V286h46v124zM936 410V250q22-22 44 0v160z" />
          <path d="M1000 410V310h40v100zM1052 410V276l34 16v118zM1098 410V334h52v76z" />
        </g>
        <g>
          {lights(
            [[312, 320], [330, 344], [364, 290], [402, 340], [466, 250], [474, 290], [520, 276], [540, 310], [634, 270], [644, 320], [630, 360], [738, 250], [750, 290], [742, 330], [810, 270], [840, 300], [890, 310], [906, 344], [952, 280], [964, 330], [1012, 330], [1066, 310]],
            '#ffb45e',
          )}
        </g>
      </Layer>
      <Layer depth={150}>
        <rect x="-1500" y="408" width="4440" height="120" fill="#4d1022" />
        <g stroke="#ff8a6b" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round">
          <path d="M560 424h70M690 420h110M760 434h60M420 438h54M920 428h80M620 444h46M1060 440h70M250 430h60" />
        </g>
        <g fill="#2c0a14">
          <path d="M1010 420v-30h26v-22h24v-22h22v-18h28v18h22v22h24v22h26v30z" />
        </g>
        <g transform="translate(330 0)">
          <g style={{ animation: 'bob 5s ease-in-out infinite', transformOrigin: '520px 440px' }}>
          <path d="M452 430q8 24 34 26h66q26-4 42-34-30 12-70 12-40 0-72-4z" fill="#2c0a14" />
          <path d="M520 434V336" stroke="#2c0a14" strokeWidth="4" />
          <path d="M486 420q10-60 76-96-16 60-6 92-36-8-70 4z" fill="#f4e9e4" />
          </g>
        </g>
      </Layer>
      <Layer depth={70}>
        <Wings id="dunes">
          <path d="M-20 470q200-46 420-10t420-8 640-22v100H-20z" fill="#2a0b13" />
        </Wings>
        <Palm x={300} y={468} s={1.25} fill="#2a0b13" />
        <Palm x={1180} y={452} s={1.5} fill="#2a0b13" />
        <Palm x={1250} y={452} s={1.05} fill="#2a0b13" />
      </Layer>
      <Wings id="shore">
        <path d="M-20 498q260-34 560-12t920-10v60H-20z" fill={NIGHT} />
      </Wings>
    </Scene>
  )
}

function Minar({ x }) {
  return (
    <g transform={`translate(${x} 412)`}>
      <path d="M-25 0l5-104h40l5 104zM-18-110l4-74h28l4 74zM-13-190l3-50h20l3 50zM-9-246l2-32h14l2 32zM-6-284l1-20h10l1 20z" />
      <path d="M-24-112h48v8h-48zM-18-192h36v8h-36zM-13-248h26v8h-26zM-9-286h18v7h-18z" />
      <path d="M-5-304q5-14 10 0z" />
    </g>
  )
}

export function India() {
  return (
    <Scene label="Delhi at dusk: India Gate, the Qutub Minar, the Lotus Temple, rooftops, kites and an auto rickshaw">
      <Layer depth={260}>
        <g fill="#96341f">
          <path
            fillRule="evenodd"
            d="M632 412V236h-8v-14h12v-16h14v-12h140v12h14v16h12v14h-8v176zM682 412h76V290q0-38-38-38t-38 38z"
          />
          <Minar x={930} />
          <g transform="translate(484 412)">
            <path d="M0 0q-22-70 0-122 22 52 0 122z" />
            <path d="M-6 0q-52-46-44-104 40 34 44 104zM6 0q52-46 44-104-40 34-44 104z" />
            <path d="M-14 0q-74-22-82-74 62 14 82 74zM14 0q74-22 82-74-62 14-82 74z" />
            <path d="M-20 0q-60-6-94-36 60-8 94 36zM20 0q60-6 94-36-60-8-94 36z" />
          </g>
        </g>
      </Layer>
      <g fill="none" stroke="#f4e9e4" strokeOpacity="0.45">
        <path d="M824 150q40 90 10 250M590 110q-30 120 20 300" strokeWidth="1" />
      </g>
      <g style={{ animation: 'bob 4s ease-in-out infinite', transformOrigin: '824px 130px' }}>
        <path d="M824 108l20 24-20 26-20-26z" fill="#ff5147" />
      </g>
      <g style={{ animation: 'bob 5s ease-in-out infinite', transformOrigin: '590px 90px' }}>
        <path d="M590 74l16 19-16 20-16-20z" fill="#ffb45e" />
      </g>
      <Layer depth={150}>
        <Wings id="roofs">
        <path
          d="M-20 540V420h90v-34h110v26h70v-46h96v40h60v-20h100v28h110v-34h84v22h120v-30h90v40h80v-52h104v44h90v-24h120v38h100v-26h170v150z"
          fill="#4e161a"
        />
        <g fill="#4e161a">
          <path d="M130 386v-22h34v22zM350 366v-20h30v20zM1010 366v-22h34v22zM1290 390v-20h30v20z" />
        </g>
        {lights(
          [[90, 440], [150, 410], [270, 392], [310, 420], [470, 412], [500, 440], [580, 432], [700, 404], [716, 430], [820, 420], [900, 396], [960, 430], [1020, 392], [1050, 420], [1130, 420], [1210, 410], [1330, 420]],
          '#ffcf8a',
        )}
        <path d="M-20 360q185 40 370 0t370 0 370 0 370 0" fill="none" stroke="#2b0c10" strokeWidth="2" />
        </Wings>
      </Layer>
      <Layer depth={70}>
        <g fill="#2a0b10">
          <path d="M-1500 480h4440v60h-4440z" />
          <path d="M170 480v-60q-54-6-50-52 4-40 48-44 16-34 56-22 44-8 52 32 40 18 18 56-18 34-76 30v60z" />
          <path d="M1240 480v-54q-48-4-46-46 4-36 42-38 16-30 52-20 40-6 48 30 34 16 16 50-18 28-68 26v52z" />
        </g>
        <g transform="translate(980 484)">
          <path d="M0 0v-40q2-36 34-40h54q30 4 34 40l14 10V0z" fill="#ffb45e" />
          <path d="M-2-46q4-38 36-42h54q30 4 34 40z" fill="#1c1a12" />
          <path d="M14-44h34v24H14zM60-44h34l12 24H60z" fill="#4e161a" />
          <circle cx="22" cy="0" r="13" fill="#0b0405" />
          <circle cx="112" cy="0" r="13" fill="#0b0405" />
          <circle cx="22" cy="0" r="5" fill="#b79f9a" />
          <circle cx="112" cy="0" r="5" fill="#b79f9a" />
        </g>
      </Layer>
      <path d="M-1500 496h4440v40h-4440z" fill={NIGHT} />
    </Scene>
  )
}

export function Uk() {
  const spokes = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2)
  return (
    <Scene label="England in the rain: Big Ben, the London Eye, Guildford Cathedral, terraced houses and a red bus" className="max-md:-translate-x-[45%]">
      <Layer depth={260}>
        <g fill="#5d1d39">
          <path d="M704 412V196h-6v-10h10V138l6-4 22-58 22 58 6 4v48h10v10h-6v216z" />
          <path d="M734 80l2-26 2 26z" />
          <path d="M770 412v-96h22v-16h10v16h30v-16h10v16h30v-16h10v16h28v96z" />
          <path d="M1000 412V262h14v-14h74v14h14v64h90l14 18v68z" />
          <path d="M1048 248l3-26 3 26z" />
        </g>
        <circle cx="736" cy="164" r="17" fill="#ffd9cf" />
        <path d="M736 164v-11M736 164l8 5" stroke="#5d1d39" strokeWidth="2.5" strokeLinecap="round" />
        <g stroke="#5d1d39" fill="none">
          <circle cx="520" cy="268" r="118" strokeWidth="7" />
          <g strokeWidth="1.5">
            {spokes.map((a) => (
              <path key={a} d={`M520 268L${520 + 118 * Math.cos(a)} ${268 + 118 * Math.sin(a)}`} />
            ))}
          </g>
          <path d="M520 268l-56 146M520 268l56 146" strokeWidth="8" />
        </g>
        <g fill="#ff8a7a">
          {spokes.map((a) => (
            <circle key={a} cx={520 + 126 * Math.cos(a)} cy={268 + 126 * Math.sin(a)} r="5" />
          ))}
        </g>
      </Layer>
      <Layer depth={150}>
        <Wings id="terraces">
        <g fill="#35101f">
          {Array.from({ length: 13 }, (_, i) => {
            const x = -20 + i * 114
            return (
              <path
                key={i}
                d={`M${x} 540V416l57-44 57 44v124zM${x + 80} 400v-46h20v62zM${x + 82} 354v-8h6v8zM${x + 92} 354v-8h6v8z`}
              />
            )
          })}
          <path d="M-20 420h1480v120H-20z" />
        </g>
        {lights(
          Array.from({ length: 24 }, (_, i) => [22 + i * 57 + (i % 3) * 4, 428 + (i % 2) * 14]),
          '#ffcf8a',
        )}
        </Wings>
      </Layer>
      <Layer depth={70}>
        <path d="M-1500 484h4440v50h-4440z" fill="#200a13" />
        <g transform="translate(930 488)">
          <rect y="-108" width="190" height="104" rx="10" fill="#e0262f" />
          <g fill="#ffd9a8">
            <path d="M12-98h32v26H12zM52-98h32v26H52zM92-98h32v26H92zM132-98h46v26h-46zM12-52h32v24H12zM52-52h32v24H52zM92-52h32v24H92z" />
          </g>
          <rect x="138" y="-54" width="22" height="48" rx="3" fill="#35101f" />
          <path d="M0-66h190v5H0z" fill="#8a1538" />
          <circle cx="42" r="15" cy="-4" fill="#0b0405" />
          <circle cx="146" r="15" cy="-4" fill="#0b0405" />
          <circle cx="42" r="6" cy="-4" fill="#b79f9a" />
          <circle cx="146" r="6" cy="-4" fill="#b79f9a" />
        </g>
        <g>
          <path d="M392 488V350h6v138z" fill="#0b0405" />
          <path d="M383 350l4-26h16l4 26z" fill="#ffcf8a" />
          <path d="M381 324h28l-14-12z" fill="#0b0405" />
          <circle cx="395" cy="338" r="44" fill="#ffcf8a" opacity="0.1" />
        </g>
      </Layer>
      <path d="M-1500 498h4440v40h-4440z" fill={NIGHT} />
      <g stroke="#f4e9e4" strokeOpacity="0.28" strokeWidth="1.5" strokeLinecap="round">
        {Array.from({ length: 90 }, (_, i) => {
          const x = ((i * 197) % 2900) - 700
          const y = ((i * 131) % 420) - 160
          return (
            <path key={i} d={`M${x} ${y}l-5 22`} style={{ animation: `rain ${0.9 + (i % 5) * 0.14}s linear ${-(i % 11) * 0.13}s infinite` }} />
          )
        })}
      </g>
    </Scene>
  )
}
