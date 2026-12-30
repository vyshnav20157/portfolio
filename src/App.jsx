import { useEffect, useRef, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Brain from './sections/Brain'
import Journey from './sections/Journey'
import AskMe from './sections/AskMe'
import brain from './data/brain-nodes.json'
import { filled, useReducedMotion } from './lib/content'
import { createSplash } from './lib/splash'
import { loadScene } from './scene/load'

const nodes = brain.nodes.filter((n) => filled(n.title) && filled(n.body))
const splash = createSplash()

export default function App() {
  const canvasRef = useRef(null)
  const listeners = useRef(new Set())
  const reduced = useReducedMotion()
  const [stage, setStage] = useState(null)
  const [question, setQuestion] = useState(null)
  const [opened, setOpened] = useState(null)

  // One canvas sits behind the whole page. The brain and the journey both use it.
  useEffect(() => {
    let live = true
    let made
    loadScene(splash.progress)
      .then(({ createStage, data }) => {
        if (!live) return
        made = createStage(canvasRef.current, data, {
          reduced,
          hubs: nodes,
          onFrame: (f) => listeners.current.forEach((fn) => fn(f)),
        })
        setStage(made)
        made.run(true)
        splash.awake.then(() => made.reveal())
      })
      // No WebGL or no network: the site still works, the thoughts are a list.
      .catch((err) => console.warn('3D scene unavailable:', err))
      .finally(() => {
        splash.progress(1)
        splash.done()
      })
    return () => {
      live = false
      made?.dispose()
    }
  }, [reduced])

  return (
    <>
      <a
        href="#ask"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-bone focus:px-3 focus:py-2 focus:text-night"
      >
        Skip to the chatbot
      </a>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-x-0 top-0 h-lvh w-full" aria-hidden="true" />
      <Nav onProjects={() => setOpened({ mode: 'projects' })} />
      <main className="relative overflow-x-clip">
        <Brain nodes={nodes} stage={stage} listeners={listeners} opened={opened} onAsk={(q) => setQuestion({ q })} />
        <Journey stage={stage} listeners={listeners} reduced={reduced} />
        <AskMe
          question={question}
          onProject={(id) => {
            setOpened({ mode: 'projects', id })
            window.scrollTo(0, 0)
          }}
        />
      </main>
      <Footer />
      <Analytics />
      <SpeedInsights />
    </>
  )
}
