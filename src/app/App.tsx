import { useState } from "react"
import { MotionConfig } from "motion/react"
import { Cursor } from "./components/Cursor"
import { Loader } from "./components/Loader"
import { Navbar } from "./components/Navbar"
import { PluckableString } from "./components/PluckableString"
import { ScrollProgress } from "./components/ScrollProgress"
import { ScrollScrubBand } from "./components/Reveal"
import { ToastProvider } from "./components/ToastProvider"
import { CommandPalette } from "./components/CommandPalette"
import { ProjectDrawer } from "./components/ProjectDrawer"
import { Hero } from "./components/sections/Hero"
import { LanyardBadge } from "./components/sections/LanyardBadge"
import { About } from "./components/sections/About"
import { Experience } from "./components/sections/Experience"
import { Projects } from "./components/sections/Projects"
import { Skills } from "./components/sections/Skills"
import { Contact } from "./components/sections/Contact"
import { ZeroGravityToggle } from "./components/ZeroGravityToggle"
import { ProjectItem } from "./data/portfolio"
import { useLenis } from "./lib/useLenis"
import { playWhoosh } from "./utils/sound"

export default function App() {
  const [loaded, setLoaded] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null)
  const [zeroGravity, setZeroGravity] = useState(false)

  useLenis()

  const handleOpenProject = (project: ProjectItem) => {
    playWhoosh()
    setSelectedProject(project)
  }

  const handleCommandChange = (next: boolean) => {
    if (next !== commandOpen) playWhoosh()
    setCommandOpen(next)
  }

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <div className="min-h-screen font-[Inter] selection:bg-[#D97706]/30 selection:text-[#F8F7F4] bg-[#0D0D10] text-[#F8F7F4]">
          <Cursor />
          <ScrollProgress />
          {!loaded && <Loader onDone={() => setLoaded(true)} />}

          <Navbar onOpenCommand={() => handleCommandChange(true)} />
          <ZeroGravityToggle
            active={zeroGravity}
            onToggle={() => setZeroGravity((v) => !v)}
          />

          <CommandPalette
            open={commandOpen}
            onOpenChange={handleCommandChange}
            onSelectProject={handleOpenProject}
          />

          <ProjectDrawer
            project={selectedProject}
            onClose={() => {
              playWhoosh()
              setSelectedProject(null)
            }}
          />

          <main className="relative">
            <Hero
              onOpenCommand={() => handleCommandChange(true)}
              onSelectProject={handleOpenProject}
              zeroGravity={zeroGravity}
            />
            <PluckableString bg="#0D0D10" strokeColor="#F59E0B" idleColor="rgba(245, 158, 11, 0.3)" />
            <LanyardBadge />
            <ScrollScrubBand
              topText="SOFTWARE · AI WORKFLOWS · SYSTEMS · DATA"
              bottomText="SFIT 9.24 CGPA · IIT MADRAS BS · MUMBAI, INDIA"
            />
            <About />
            <Experience />
            <PluckableString bg="#0D0D10" strokeColor="#DC2626" idleColor="rgba(220, 38, 38, 0.32)" />
            <Projects onSelectProject={handleOpenProject} />
            <Skills />
            <PluckableString bg="#0D0D10" strokeColor="#F59E0B" idleColor="rgba(245, 158, 11, 0.32)" />
            <Contact />
          </main>
        </div>
      </ToastProvider>
    </MotionConfig>
  )
}
