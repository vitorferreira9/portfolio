import { useRef } from 'react'
import { ArrowUpRight, Globe } from 'lucide-react'
import { gsap, MQ, useGSAP } from '../lib/gsap'
import { drag, enter, leave, move, say } from '../lib/agents'
import { Agent, agentIds } from '../components/Agent'
import { TechIcon } from '../components/TechIcon'
import { projects, projectsSource, type Project } from '../data/projects'
import { env } from '../config/env'
import { Preview } from '../components/Previews'
import { WindowChrome } from '../components/WindowChrome'
import { GithubIcon } from '../components/icons'

/** Profundidade (px) de cada camada na vista explodida. */
const depth = { info: 110, title: 80, icons: 150, links: 220, preview: 360 }
const exploded = { rotationX: 56, rotationZ: -30, scale: 0.66, yPercent: 16 }

function LayerTag({ n, label, className }: { n: string; label: string; className: string }) {
  return (
    <span
      data-tag
      aria-hidden
      className={`pointer-events-none absolute z-10 hidden items-center gap-1.5 whitespace-nowrap font-mono text-[10px] text-violet-2 pin:flex ${className}`}
    >
      <span className="rounded bg-violet px-1 text-ink">{n}</span>
      {label}
    </span>
  )
}

function ModuleCard({ p, i }: { p: Project; i: number }) {
  return (
    <article
      data-module
      aria-labelledby={`${p.id}-title`}
      className="relative flex w-full shrink-0 flex-col md:h-[min(72vh,600px)] md:min-h-[480px] pin:w-[min(1000px,72vw)] pin:[perspective:1800px]"
    >
      <div
        data-body
        className="relative grid h-full overflow-hidden rounded-[22px] border border-line bg-ink-2 md:grid-cols-[1fr_1.15fr] pin:overflow-visible pin:rounded-none pin:border-0 pin:bg-transparent pin:[transform-style:preserve-3d]"
      >
        <span data-plate aria-hidden className="bg-grid absolute inset-0 hidden border border-violet/50 bg-ink-2 pin:block">
          <LayerTag n="00" label="base" className="-top-6 left-0" />
        </span>

        <div data-layer="info" className="relative order-2 flex flex-col gap-5 p-5 md:order-1 md:p-9 pin:[transform-style:preserve-3d]">
          <LayerTag n="01" label="conteúdo" className="left-9 top-3" />
          <p data-in className="font-mono text-[11px] text-mute">
            <span className="text-violet">{p.index}</span> · {p.kicker}
          </p>
          <h3
            data-in
            data-title
            id={`${p.id}-title`}
            className="text-[clamp(2.2rem,3.8vw,3.8rem)] font-extrabold leading-[0.92] tracking-[-0.035em]"
          >
            {p.name}
          </h3>
          <p data-in className="max-w-md text-[15px] leading-relaxed text-paper/70">
            {p.description}
          </p>

          <ul data-layer="icons" className="relative mt-auto flex flex-wrap gap-2" aria-label="Tecnologias">
            <LayerTag n="02" label="stack" className="-top-6 left-0" />
            {p.stack.map((t) => (
              <li key={t} data-chip title={t} className="grid size-11 place-items-center rounded-xl border border-line bg-ink-3">
                <TechIcon name={t} />
              </li>
            ))}
          </ul>

          <div data-layer="links" className="relative flex flex-wrap gap-2">
            {p.links.map((r) => (
              <a
                key={r.url}
                data-in
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-ink px-4 py-2 font-mono text-xs transition-colors hover:border-violet hover:bg-violet hover:text-ink"
              >
                {r.kind === 'site' ? <Globe className="size-3.5" /> : <GithubIcon className="size-3.5" />}
                {r.label}
                <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        </div>

        <div className="order-1 p-3 md:order-2 md:p-4 md:pl-0 pin:[transform-style:preserve-3d]">
          <div data-layer="preview" className="relative h-56 sm:h-64 md:h-full">
            <LayerTag n="03" label="preview" className="-top-6 right-0" />
            <div data-preview className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-ink-3">
              <WindowChrome title={`preview — ${p.id}`} right={<span className="text-lime">compiled ✓</span>} />
              <div className="min-h-0 flex-1">
                <Preview kind={p.preview} repo={p.repo} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <Agent
        id={agentIds[i % agentIds.length]}
        name={`m-${p.id}`}
        tasks={['lendo a planta', 'encaixando camadas', 'escrevendo conteúdo', 'publicando repo', 'módulo pronto ✓']}
      />
    </article>
  )
}

const agentName = (card: HTMLElement) => card.querySelector<HTMLElement>('[data-agent]')!.dataset.agent!

/** Celular: o agente revela o módulo, arrasta o preview, escreve e publica. */
function assembleFlat(card: HTMLElement) {
  const q = gsap.utils.selector(card)
  const name = agentName(card)
  const tl = gsap.timeline({ defaults: { ease: 'none' } })

  enter(tl, card, name, { el: card, ax: -0.02, ay: -0.04 }, 0, 0.15)
  tl.fromTo(q('[data-body]'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, immediateRender: false }, 0.1)
  say(tl, card, name, 1, 0.3)
  drag(tl, card, name, q('[data-preview]')[0], { dx: 140, dy: 60, rotate: 3 }, 0.35, 0.5, { ax: 0.08, ay: 0.08 })
  tl.fromTo(q('[data-pv]'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, stagger: 0.03, duration: 0.2, immediateRender: false }, 0.8)
  say(tl, card, name, 2, 0.85)
  move(tl, card, name, { el: q('[data-title]')[0], ax: 1, ay: 0.8 }, 0.85, 0.35)
  tl.fromTo(q('[data-in]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.3, immediateRender: false }, 0.9)
  move(tl, card, name, { el: q('[data-layer="icons"]')[0], ax: 1, ay: 0.6, dx: 10 }, 1.2, 0.3)
  tl.fromTo(q('[data-chip]'), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, stagger: 0.04, duration: 0.2, ease: 'back.out(2)', immediateRender: false }, 1.25)
  say(tl, card, name, 3, 1.5)
  move(tl, card, name, { el: q('[data-layer="links"]')[0], ax: 0.6, ay: 0.7 }, 1.5, 0.3)
  say(tl, card, name, 4, 1.8)
  leave(tl, card, name, 2.1)
  return tl
}

/**
 * Desktop: o módulo chega em vista explodida (camadas separadas em Z, placa em
 * isométrica) e o agente encaixa as camadas até o card ficar plano. As posições
 * do agente são calculadas no plano final do card.
 */
function assembleExploded(card: HTMLElement) {
  const q = gsap.utils.selector(card)
  const name = agentName(card)
  const tl = gsap.timeline({ defaults: { ease: 'none' } })
  const layers: [string, number][] = [
    ['[data-layer="preview"]', depth.preview],
    ['[data-layer="links"]', depth.links],
    ['[data-layer="icons"]', depth.icons],
    ['[data-title]', depth.title],
    ['[data-layer="info"]', depth.info],
  ]

  gsap.set(q('[data-body]'), exploded)
  layers.forEach(([sel, z]) => gsap.set(q(sel), { z }))

  enter(tl, card, name, { el: card, ax: 0.02, ay: -0.06 }, 0, 0.15)
  move(tl, card, name, { el: card, ax: 0.5, ay: 0.45 }, 0.15, 0.45)
  say(tl, card, name, 1, 0.45)

  tl.fromTo(
    q('[data-body]'),
    exploded,
    { rotationX: 0, rotationZ: 0, scale: 1, yPercent: 0, duration: 1.2, ease: 'power2.inOut', immediateRender: false },
    0.3,
  )
  layers.forEach(([sel, z], k) => {
    tl.fromTo(q(sel), { z }, { z: 0, duration: 0.55, ease: 'power3.inOut', immediateRender: false }, 0.55 + k * 0.14)
  })
  tl.fromTo(q('[data-tag]'), { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, 1.25).fromTo(
    q('[data-plate]'),
    { borderColor: 'rgba(152,109,255,.5)' },
    { borderColor: 'rgba(38,34,54,1)', duration: 0.3, immediateRender: false },
    1.35,
  )

  say(tl, card, name, 2, 1.55)
  move(tl, card, name, { el: q('[data-title]')[0], ax: 1, ay: 0.8 }, 1.5, 0.3)
  move(tl, card, name, { el: q('[data-layer="icons"]')[0], ax: 1, ay: 0.6, dx: 10 }, 1.8, 0.25)
  tl.fromTo(q('[data-chip]'), { scale: 1 }, { scale: 1.12, duration: 0.08, yoyo: true, repeat: 1, stagger: 0.03, immediateRender: false }, 1.85)
  say(tl, card, name, 3, 2.05)
  move(tl, card, name, { el: q('[data-layer="links"]')[0], ax: 0.6, ay: 0.7 }, 2.05, 0.25)
  say(tl, card, name, 4, 2.3)
  leave(tl, card, name, 2.6)
  return tl
}

export function Projects() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.desktop, () => {
        const section = root.current!
        const track = section.querySelector<HTMLElement>('[data-track]')!
        const distance = () => track.scrollWidth - window.innerWidth
        const horizontal = (): ScrollTrigger.Vars => ({ trigger: section, start: 'top top', end: () => `+=${distance()}`, scrub: 1, invalidateOnRefresh: true })

        const scroller = gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { ...horizontal(), pin: true } })
        gsap.fromTo('[data-bus]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: horizontal() })

        gsap.utils.toArray<HTMLElement>('[data-module]').forEach((card, i) => {
          // o 1º módulo já está visível quando o pin começa: monta no início do trilho
          const trigger: ScrollTrigger.Vars =
            i === 0
              ? { trigger: section, start: 'top top', end: () => `+=${window.innerWidth * 0.55}`, scrub: 1, invalidateOnRefresh: true }
              : { trigger: card, containerAnimation: scroller, start: 'left 75%', end: 'left 15%', scrub: 1 }
          gsap.timeline({ scrollTrigger: trigger }).add(assembleExploded(card))

          gsap.fromTo(card.querySelector('[data-preview]'), { xPercent: 6 }, {
            xPercent: -4,
            ease: 'none',
            scrollTrigger: { trigger: card, containerAnimation: scroller, start: 'left right', end: 'right left', scrub: true },
          })
        })

        gsap.fromTo(
          '[data-pj-intro] > *',
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: section, start: 'top 80%', end: 'top top', scrub: 1 } },
        )
      })

      mm.add(MQ.mobile, () => {
        gsap.utils.toArray<HTMLElement>('[data-module]').forEach((card) => {
          gsap.set(card.querySelector('[data-body]'), { clipPath: 'inset(0% 100% 0% 0%)' })
          gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 85%', end: 'top 15%', scrub: 0.8 } }).add(assembleFlat(card))
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="projects-title" className="relative pin:h-svh pin:overflow-hidden">
      <div
        data-track
        className="relative mx-auto flex h-full max-w-[1100px] flex-col gap-8 px-5 pb-20 pt-24 md:gap-14 md:px-10 pin:mx-0 pin:w-max pin:max-w-none pin:flex-row pin:items-center pin:gap-[6vw] pin:px-[6vw] pin:pb-0 pin:pt-16"
      >
        <span
          data-bus
          aria-hidden
          className="absolute left-0 top-[calc(50%+min(37vh,320px)+28px)] hidden h-px w-full origin-left bg-gradient-to-r from-violet via-violet-2 to-lime pin:block"
        />

        <header data-pj-intro className="flex shrink-0 flex-col justify-center pin:w-[34vw] pin:max-w-[520px]">
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
            <span className="text-violet">03</span> — projetos
          </p>
          <h2 id="projects-title" className="text-[clamp(2.6rem,5.5vw,5.6rem)] font-extrabold leading-[0.88] tracking-[-0.045em]">
            Projetos como <span className="font-serif font-normal italic text-violet-2">módulos</span> de um ecossistema
          </h2>
          <p className="mt-6 max-w-sm leading-relaxed text-paper/70">
            {projectsSource === 'pinned' ? 'Os projetos fixados no meu GitHub' : 'Os projetos mais populares do meu GitHub'} — de APIs e painéis a bots e templates.
          </p>
          <p className="mt-6 font-mono text-[11px] text-mute">
            <span className="text-lime">→</span> {projects.length} módulos · role para montar
          </p>
        </header>

        {projects.map((p, i) => (
          <ModuleCard key={p.id} p={p} i={i} />
        ))}

        <div className="flex shrink-0 flex-col items-start justify-center gap-4 pin:w-[26vw]">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-mute">fim da pipeline</p>
          <p className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
            Todos os módulos <span className="text-lime">compilados.</span>
          </p>
          <a
            href={`https://github.com/${env.github.username}?tab=repositories`}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 font-mono text-xs text-mute transition-colors hover:text-paper"
          >
            ver todos os repositórios <ArrowUpRight className="size-3.5" />
          </a>
        </div>
      </div>
    </section>
  )
}
