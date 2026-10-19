import { useRef, useState } from 'react'
import site from '../data/site.json'
import { asset, useReducedMotion } from '../lib/content'
import { ReplayIcon } from '../components/Icons'

const stops = [
  { place: 'Qatar', note: 'where I grew up' },
  { place: 'India', note: 'where I studied' },
  { place: 'UK', note: 'where I am now' },
]

function Title({ visible = true }) {
  return (
    <div className={`transition-opacity duration-600 ease-out ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">{site.name}</h1>
      <p className="mt-4 text-lg text-stone sm:text-xl">{site.title}</p>
    </div>
  )
}

function ScrollCue() {
  return (
    <a
      href="#projects"
      className="group mt-12 inline-flex items-center gap-3 text-sm text-stone hover:text-olive transition-colors duration-300"
    >
      <span className="flex h-9 w-6 justify-center rounded-full border border-sand pt-2">
        <span className="h-2 w-px bg-current transition-transform duration-500 ease-out group-hover:translate-y-2" />
      </span>
      Step into the projects
    </a>
  )
}

// Phase 1: a still, typographic version of the journey.
function TextHero() {
  return (
    <div className="mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-center px-4 pt-16 sm:px-6">
      <ol className="mb-14 flex max-w-xl items-start" aria-label="My journey">
        {stops.map((s, i) => (
          <li
            key={s.place}
            className="animate-fade-up relative flex-1"
            style={{ animationDelay: `${i * 350}ms` }}
          >
            {i < stops.length - 1 && (
              <span className="absolute left-3 right-0 top-[7px] h-px bg-sand" aria-hidden />
            )}
            <span
              className={`relative block h-[15px] w-[15px] rounded-full border-2 ${
                i === stops.length - 1 ? 'border-olive bg-olive' : 'border-sand bg-ivory'
              }`}
              aria-hidden
            />
            <span className="mt-3 block font-serif text-lg">{s.place}</span>
            <span className="block text-xs text-stone">{s.note}</span>
          </li>
        ))}
      </ol>
      <div className="animate-fade-up" style={{ animationDelay: '1100ms' }}>
        <Title />
        <p className="mt-6 max-w-xl text-stone">{site.tagline}</p>
        <ScrollCue />
      </div>
    </div>
  )
}

// Later phase: the pre-rendered Blender journey.
function VideoHero() {
  const reduced = useReducedMotion()
  const videoRef = useRef(null)
  const [showTitle, setShowTitle] = useState(reduced)
  const [ended, setEnded] = useState(false)
  const mobile = window.matchMedia('(max-width: 767px)').matches
  const h = site.hero

  const replay = () => {
    setEnded(false)
    setShowTitle(false)
    videoRef.current.currentTime = 0
    videoRef.current.play()
  }

  return (
    <div className="relative min-h-[100svh] overflow-hidden pt-16">
      {reduced ? (
        <img
          src={asset(h.finalFrame)}
          alt={`${site.name} waving in the UK, after a journey from Qatar through India`}
          className="h-[calc(100svh-4rem)] w-full object-cover"
        />
      ) : (
        <video
          ref={videoRef}
          className="h-[calc(100svh-4rem)] w-full object-cover"
          poster={asset(h.poster)}
          autoPlay
          muted
          playsInline
          preload="auto"
          aria-label={`Animated journey from Qatar to India to the UK, ending with ${site.name} waving`}
          onTimeUpdate={(e) => e.currentTarget.currentTime > 7 && setShowTitle(true)}
          onEnded={() => {
            setEnded(true)
            setShowTitle(true)
          }}
        >
          <source src={asset(mobile ? h.mobileWebm : h.webm)} type="video/webm" />
          <source src={asset(mobile ? h.mobileMp4 : h.mp4)} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-x-0 bottom-[12%] mx-auto max-w-6xl px-4 sm:px-6">
        <Title visible={showTitle} />
        {showTitle && <ScrollCue />}
      </div>
      {ended && (
        <button
          onClick={replay}
          className="absolute bottom-6 right-6 rounded-full border border-sand bg-ivory/80 p-2.5 text-stone hover:text-olive"
          aria-label="Replay the journey"
        >
          <ReplayIcon />
        </button>
      )}
    </div>
  )
}

export default function Hero() {
  return <section id="top">{site.hero.video ? <VideoHero /> : <TextHero />}</section>
}
