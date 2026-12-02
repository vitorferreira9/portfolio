import { useRef, useState, type ComponentType } from 'react'
import { gsap, ScrollTrigger, useGSAP } from './lib/gsap'
import { SmoothScroll } from './lib/smooth-scroll'
import type { ChapterId } from './data/profile'
import { Navbar } from './components/Navbar'
import { Hero } from './sections/Hero'
import { About } from './sections/About'
import { Stack } from './sections/Stack'
import { Projects } from './sections/Projects'
import { Contact } from './sections/Contact'

const sections: { id: ChapterId; glow: string; Component: ComponentType }[] = [
  { id: 'inicio', glow: '#986dff', Component: Hero },
  { id: 'sobre', glow: '#7c5cff', Component: About },
  { id: 'stack', glow: '#d4ff5c', Component: Stack },
  { id: 'projetos', glow: '#986dff', Component: Projects },
  { id: 'contato', glow: '#ff8a4c', Component: Contact },
]

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<ChapterId>('inicio')

  // roda depois dos efeitos das seções, então os pins já estão medidos
  useGSAP(
    () => {
      sections.forEach(({ id, glow }) => {
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => {
            if (!self.isActive) return
            setActive(id)
            gsap.to(document.documentElement, { '--glow': glow, duration: 1.2, ease: 'power2.out' })
          },
        })
      })
      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    },
    { scope: root },
  )

  return (
    <SmoothScroll>
      <div ref={root} className="grain relative">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute -top-1/3 left-1/2 h-[90vh] w-[90vw] -translate-x-1/2 rounded-full opacity-[0.08] blur-[120px] [background:var(--glow)]" />
          <div className="absolute -bottom-1/2 -right-1/4 h-[70vh] w-[60vw] rounded-full opacity-[0.08] blur-[120px] [background:var(--glow)]" />
        </div>

        <a
          href="#conteudo"
          className="sr-only z-[80] rounded bg-paper px-3 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Pular para o conteúdo
        </a>

        <Navbar active={active} />

        <main id="conteudo">
          {sections.map(({ id, Component }) => (
            <div key={id} id={id}>
              <Component />
            </div>
          ))}
        </main>
      </div>
    </SmoothScroll>
  )
}
