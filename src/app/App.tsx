import { useRef, useState } from "react"
import { Cursor } from "./components/Cursor"
import { Loader } from "./components/Loader"
import { LiquidTear } from "./components/LiquidTear"
import { Hero } from "./components/sections/Hero"
import { About } from "./components/sections/About"
import { Experience } from "./components/sections/Experience"
import { Projects } from "./components/sections/Projects"
import { Skills } from "./components/sections/Skills"
import { Contact } from "./components/sections/Contact"
import { useLenis } from "./lib/useLenis"
import { useReveal } from "./lib/useReveal"

export default function App() {
  const [loaded, setLoaded] = useState(false)
  useLenis()
  const root = useRef<HTMLDivElement>(null!)
  useReveal(root)

  return (
    <div ref={root} className="min-h-screen font-[Plus_Jakarta_Sans] selection:bg-[#ff5b3a] selection:text-black" style={{ cursor: "none" }}>
      <Cursor />
      {!loaded && <Loader onDone={() => setLoaded(true)} />}
      <main className="relative">
        <Hero />
        <LiquidTear from="#0a0a0d" to="#f3f1ec" />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <LiquidTear from="#0a0a0d" to="#f3f1ec" flip />
        <Contact />
      </main>
    </div>
  )
}
