import { useCallback, useState } from 'react'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Hero from './sections/Hero'
import ProjectsRoom from './sections/ProjectsRoom'
import Brain from './sections/Brain'
import AboutChat from './sections/AboutChat'

export default function App() {
  // Lives here so brain nodes can open a project's panel too.
  const [activeProject, setActiveProject] = useState(null)
  const closeProject = useCallback(() => setActiveProject(null), [])

  return (
    <>
      <a
        href="#projects"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-ivory"
      >
        Skip to projects
      </a>
      <Nav />
      <main>
        <Hero />
        <ProjectsRoom activeId={activeProject} onOpen={setActiveProject} onClose={closeProject} />
        <Brain onOpenProject={setActiveProject} />
        <AboutChat />
      </main>
      <Footer />
    </>
  )
}
