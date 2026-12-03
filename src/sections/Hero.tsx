import { useRef } from 'react'
import { ArrowDown, ArrowUpRight, Check, Loader2 } from 'lucide-react'
import { gsap, MQ, useGSAP } from '../lib/gsap'
import { agentEl, connect, drag, enter, leave, move, say } from '../lib/agents'
import { useScrollTo } from '../lib/smooth-scroll'
import { useProfile } from '../context/ProfileContext'
import type { TechName } from '../data/icons'
import { Agent, Arrow, agentMeta, type AgentId } from '../components/Agent'
import { WindowChrome } from '../components/WindowChrome'
import { TechIcon } from '../components/TechIcon'
import { GithubIcon } from '../components/icons'

const mainStack: TechName[] = ['TypeScript', 'Node.js', 'Express', 'React', 'Next.js', 'PostgreSQL', 'MongoDB', 'Docker']

const jobs: { id: AgentId; task: string }[] = [
  { id: 'layout', task: 'estruturando hero' },
  { id: 'copy', task: 'escrevendo apresentação' },
  { id: 'motion', task: 'conectando scroll' },
]

function Chars({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`mask-line ${className}`} aria-hidden>
      {text.split('').map((c, i) => (
        <span key={i} data-char-out className="inline-block">
          <span data-char className="inline-block will-change-transform">
            {c}
          </span>
        </span>
      ))}
    </span>
  )
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const scrollTo = useScrollTo()
  const profile = useProfile()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile, wide: MQ.wide }, (ctx) => {
        const { desktop, wide } = ctx.conditions as Record<'desktop' | 'mobile' | 'wide', boolean>
        const scene = root.current!

        // intro: os agentes montam o hero
        const hidden = ['[data-sel]', '[data-tagline]', '[data-cta] > *', '[data-meta]', '[data-hint]']
        if (wide) hidden.push('[data-profile]', '[data-log]', '[data-stackcard]', '[data-logrow]')
        gsap.set(hidden, { opacity: 0 })
        gsap.set('[data-bar-fill]', { scaleX: 0 })

        const intro = gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
        intro
          .fromTo('[data-char]', { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.04 }, 0)
          .to('[data-meta]', { opacity: 1, duration: 0.6 }, 0.2)

        enter(intro, scene, 'layout', { el: '[data-namebox]', ax: 1.1, ay: 1.25 }, 0.35)
        intro.fromTo('[data-sel]', { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' }, 0.55)
        move(intro, scene, 'layout', { el: '[data-namebox]', ax: 1, ay: 1, dx: 8, dy: 6 }, 0.55, 0.6)
        say(intro, scene, 'layout', 1, 1.1)

        enter(intro, scene, 'copy', { el: '[data-tagline]', ax: 0, ay: 0.5, dx: -10 }, 0.9)
        intro.set('[data-tagline]', { opacity: 1 }, 0.9)
        intro.fromTo(
          '[data-tagline]',
          { clipPath: 'inset(0% 100% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power1.inOut' },
          1,
        )
        move(intro, scene, 'copy', { el: '[data-tagline]', ax: 1, ay: 0.9 }, 1, 1.1, 'power1.inOut')
        intro.fromTo('[data-cta] > *', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, 2)
        say(intro, scene, 'copy', 1, 2.1)
        move(intro, scene, 'copy', { el: '[data-cta]', ax: 0.95, ay: 0.7 }, 2.05, 0.6)

        if (wide) {
          intro.fromTo('[data-profile]', { opacity: 0, y: -18, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1 }, 0.4)
          intro.set(agentEl(scene, 'motion'), { opacity: 1 }, 0.6)
          drag(intro, scene, 'motion', '[data-log]', { dx: 160, dy: 90, rotate: 4 }, 0.6, 1.1, { ax: 0.08, ay: 0.06 })
          intro.to('[data-logrow]', { opacity: 1, duration: 0.4, stagger: 0.15 }, 1.5)
          intro.to('[data-bar-fill]', { scaleX: (i) => [1, 0.86, 0.42][i], duration: 1.2, stagger: 0.15, ease: 'power2.out' }, 1.6)
          say(intro, scene, 'motion', 1, 1.8)
          drag(intro, scene, 'motion', '[data-stackcard]', { dx: 60, dy: 140, rotate: -3 }, 1.8, 0.9, { ax: 0.9, ay: 0.1 })
          connect(intro, scene, 'h1', { el: '[data-namebox]', ax: 1, ay: 0.35, dx: 18 }, { el: '[data-log]', ax: 0, ay: 0.3, dx: -8 }, 2.4, 0.7, 'layout')
          say(intro, scene, 'layout', 2, 2.4)
          move(intro, scene, 'layout', { el: '[data-namebox]', ax: 1, ay: 0.72, dx: 12 }, 3.2, 0.6)
          move(intro, scene, 'motion', { el: '[data-stackcard]', ax: 0.62, ay: 1, dy: 18 }, 2.9, 0.7)
          intro.to('[data-hint]', { opacity: 1, duration: 0.6 }, 2.8)
        } else {
          leave(intro, scene, 'layout', 2.6)
          leave(intro, scene, 'copy', 2.8)
          intro.to('[data-hint]', { opacity: 1, duration: 0.6 }, 2.4)
        }

        // scroll: o hero sai e os agentes constroem a janela do próximo capítulo
        const frame = scene.querySelector<HTMLElement>('[data-frame]')!
        const fx = desktop ? 0.1 : 0.05
        const fy = desktop ? 0.14 : 0.18
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: scene, start: 'top top', end: desktop ? '+=190%' : '+=130%', pin: true, scrub: 1, invalidateOnRefresh: true },
        })

        tl.fromTo('[data-char-out]', { yPercent: 0, opacity: 1 }, { yPercent: -120, opacity: 0, stagger: { each: 0.06, from: 'random' }, duration: 1.3, ease: 'power2.in', immediateRender: false }, 0)
          .fromTo('[data-hl-out]', { y: 0, opacity: 1 }, { y: -60, opacity: 0, stagger: 0.06, duration: 1.1, ease: 'power2.in', immediateRender: false }, 0)
          .fromTo('[data-hr]', { x: 0, opacity: 1 }, { x: 120, opacity: 0, duration: 1.2, ease: 'power2.in', immediateRender: false }, 0.1)
          .fromTo('[data-namebox]', { opacity: 1 }, { opacity: 0, duration: 0.9, immediateRender: false }, 0.3)
          .fromTo('[data-intro-agents], [data-hero-arrows]', { opacity: 1 }, { opacity: 0, duration: 0.6, immediateRender: false }, 0)

        const w = frame.offsetWidth
        const h = frame.offsetHeight
        const per = 2 * (w + h)
        const D = 2.4
        const corner = (ax: number, ay: number) => ({ el: frame, ax, ay })
        enter(tl, scene, 's-layout', { fx: 0.5, fy: 1.05 }, 0.6)
        move(tl, scene, 's-layout', corner(0, 0), 0.6, 1, 'power2.inOut')
        tl.fromTo('[data-frame-rect]', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: D, ease: 'none', immediateRender: false }, 1.6)
        let t = 1.6
        ;[corner(1, 0), corner(1, 1), corner(0, 1), corner(0, 0)].forEach((c, i) => {
          const d = ((i % 2 === 0 ? w : h) / per) * D
          move(tl, scene, 's-layout', c, t, d, 'none')
          t += d
        })

        tl.fromTo('[data-frame-chrome]', { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.5, immediateRender: false }, 4)
          .fromTo(frame, { backgroundColor: 'rgba(13,12,20,0)' }, { backgroundColor: 'rgba(13,12,20,1)', duration: 0.8, immediateRender: false }, 4)
        say(tl, scene, 's-layout', 1, 4)
        move(tl, scene, 's-layout', { el: '[data-frame-chrome]', ax: 0.3, ay: 0.6 }, 4, 0.6)

        enter(tl, scene, 's-copy', { fx: 0.02, fy: 0.5 }, 4.1)
        drag(tl, scene, 's-copy', '[data-sk-title]', { dx: -260, dy: 80 }, 4.2, 0.9, { ax: 0.9, ay: 0.5 })
        tl.fromTo('[data-sk-line]', { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, stagger: 0.12, duration: 0.5, immediateRender: false }, 4.8)
        move(tl, scene, 's-copy', { el: '[data-sk-title]', ax: 0.55, ay: 2.4 }, 5.1, 0.5)

        enter(tl, scene, 's-motion', { fx: 0.98, fy: 0.85 }, 4.4)
        const cards = gsap.utils.toArray<HTMLElement>('[data-sk-card]').filter((c) => c.offsetParent)
        cards.forEach((c, i) => drag(tl, scene, 's-motion', c, { dx: 200 + i * 40, dy: 150 }, 4.6 + i * 0.5, 0.6, { ax: 0.5, ay: 0.3 }))
        say(tl, scene, 's-motion', 1, 4.6 + cards.length * 0.5)
        tl.fromTo('[data-frame-label]', { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, 6.2)

        ;['s-layout', 's-copy', 's-motion'].forEach((a, i) => leave(tl, scene, a, 6.9 + i * 0.08))
        tl.to('[data-sk-wrap]', { opacity: 0, scale: 0.97, duration: 0.8 }, 7)
          .fromTo(
            frame,
            {
              top: () => scene.offsetHeight * fy,
              bottom: () => scene.offsetHeight * fy,
              left: () => scene.offsetWidth * fx,
              right: () => scene.offsetWidth * fx,
              borderRadius: 20,
            },
            { top: 0, left: 0, right: 0, bottom: 0, borderRadius: 0, duration: 2, ease: 'power3.inOut', immediateRender: false },
            7.2,
          )
          .to('[data-frame-border]', { opacity: 0, duration: 0.8 }, 8.2)
          .to({}, { duration: 0.3 })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative h-svh min-h-[620px] overflow-hidden">
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_40%_45%,black_30%,transparent_80%)]" />
      <div aria-hidden className="absolute -right-[10%] -top-[20%] h-[70vh] w-[55vw] rounded-full bg-violet/10 blur-[110px]" />

      <svg data-hero-arrows aria-hidden className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible">
        <Arrow id="h1" color={agentMeta.layout.color} />
      </svg>

      <div data-frame aria-hidden className="motion-off:hidden absolute inset-x-[5%] inset-y-[18%] rounded-[20px] md:inset-x-[10%] md:inset-y-[14%]">
        <svg data-frame-border className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible">
          <rect
            data-frame-rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            rx="20"
            pathLength={1}
            fill="none"
            stroke="var(--color-violet)"
            strokeWidth="1.5"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
        </svg>
        <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
          <div data-frame-chrome className="opacity-0">
            <WindowChrome title="vitor-ferreira — identity.tsx" right={<span className="text-lime">● agentes trabalhando</span>} />
          </div>
          <div data-sk-wrap className="absolute inset-x-0 bottom-0 top-10 flex flex-col gap-4 p-4 md:p-7">
            <span data-sk-title className="skeleton h-10 w-3/5 opacity-0 md:h-16" />
            <span data-sk-line className="skeleton h-3 w-1/2" style={{ transform: 'scaleX(0)' }} />
            <span data-sk-line className="skeleton h-3 w-1/3" style={{ transform: 'scaleX(0)' }} />
            <div className="grid flex-1 grid-cols-2 gap-4 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <span key={i} data-sk-card className={`rounded-xl border border-line bg-ink-3 opacity-0 ${i === 2 ? 'hidden md:block' : ''}`} />
              ))}
            </div>
            <span data-frame-label className="font-mono text-[11px] text-mute opacity-0">
              {'// interface montada — carregando identidade'}
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid h-full max-w-[1500px] content-center gap-10 px-5 pt-16 md:px-10 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-14">
        <div>
          <p data-hl-out className="mb-8">
            <span data-meta className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-mute">
              <span className="h-px w-8 bg-violet" />
              {profile.role} · {profile.location}
            </span>
          </p>

          <div data-namebox className="relative w-fit">
            <span data-sel aria-hidden className="pointer-events-none absolute -inset-x-4 -inset-y-2 border border-violet/70">
              {['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1'].map((c) => (
                <i key={c} className={`absolute size-2 border border-violet bg-ink ${c}`} />
              ))}
              <span className="absolute -top-6 left-0 rounded-sm bg-violet px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink">h1 · nome</span>
            </span>
            <h1 id="hero-title" className="font-display font-extrabold leading-[0.84] tracking-[-0.05em]">
              <span className="sr-only">{profile.name}</span>
              <Chars text="Vitor" className="text-[clamp(4.2rem,13.5vw,12.5rem)]" />
              <Chars text="Ferreira" className="-mt-[0.04em] pr-[0.1em] font-serif text-[clamp(4rem,13vw,12rem)] font-normal italic tracking-[-0.02em] text-violet-2" />
            </h1>
          </div>

          <p data-hl-out className="mt-9 max-w-xl">
            <span data-tagline className="block text-lg leading-snug text-paper/75 md:text-xl">
              Desenvolvedor full stack em Recife, com foco em <span className="text-paper">back-end</span>: APIs, bancos de
              dados e os painéis que conversam com eles.
            </span>
          </p>

          <div data-cta data-hl-out className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollTo('#projetos')}
              className="group inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-violet-2"
            >
              Ver projetos <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
            </button>
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-semibold transition-colors hover:border-paper"
            >
              <GithubIcon className="size-4" /> GitHub <ArrowUpRight className="size-4 text-mute transition-colors group-hover:text-paper" />
            </a>
          </div>

          <div data-hl-out className="mt-8 lg:hidden">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mute">{profile.focus}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {profile.specialties.map((s) => (
                <li key={s} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[12px] text-paper/80">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div data-hr className="hidden flex-col gap-4 lg:flex">
          <div data-profile className="glass rounded-2xl p-5">
            <div className="flex items-center gap-4">
              <span className="relative shrink-0">
                <img
                  src={profile.avatar}
                  alt={`Foto de ${profile.name}`}
                  width={64}
                  height={64}
                  className="size-16 rounded-2xl object-cover ring-1 ring-white/15"
                />
                <span aria-hidden className="absolute -inset-1 -z-10 rounded-[20px] bg-violet/30 blur-lg" />
              </span>
              <div className="min-w-0">
                <p className="flex items-baseline gap-2">
                  <span className="text-lg font-semibold tracking-tight">{profile.name}</span>
                  <span className="truncate font-mono text-[11px] text-mute">@{profile.handle}</span>
                </p>
                <p className="text-sm text-paper/80">{profile.headline}</p>
                <p className="mt-0.5 text-sm text-mute">
                  {profile.focus} · {profile.location}
                </p>
              </div>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
              {profile.specialties.map((s) => (
                <li key={s} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[12px] text-paper/80">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div data-log className="overflow-hidden rounded-2xl border border-line bg-ink-2/90 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] backdrop-blur-md">
            <WindowChrome title="agents.log" right={<span className="text-mute">build #01</span>} />
            <ul className="space-y-4 p-5">
              {jobs.map((j, i) => (
                <li key={j.id} data-logrow className="font-mono text-[12px]">
                  <div className="flex items-center gap-2">
                    <span className="size-2 shrink-0 rounded-full" style={{ background: agentMeta[j.id].color }} />
                    <span className="text-paper">{agentMeta[j.id].label}</span>
                    <span className="truncate text-mute">— {j.task}</span>
                    <span className="ml-auto">
                      {i < 2 ? <Check className="size-3.5 text-lime" /> : <Loader2 className="size-3.5 animate-spin text-ember" />}
                    </span>
                  </div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-line/60">
                    <div data-bar-fill className="h-full origin-left rounded-full" style={{ background: agentMeta[j.id].color }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div data-stackcard className="rounded-2xl border border-line bg-ink-2/90 p-5 backdrop-blur-md">
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-mute">stack principal</p>
            <ul className="flex flex-wrap gap-2">
              {mainStack.map((t) => (
                <li key={t} title={t} className="grid size-11 place-items-center rounded-xl border border-line bg-ink-3">
                  <TechIcon name={t} size={20} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div data-hl-out className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
        <span data-hint className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-mute">
          role para construir <ArrowDown className="size-3.5 animate-bounce" />
        </span>
      </div>

      <div data-intro-agents className="pointer-events-none absolute inset-0 z-40">
        <Agent id="layout" tasks={['entrando', 'selecionando h1', 'ligando painel']} />
        <Agent id="copy" tasks={['escrevendo copy', 'adicionando CTAs']} />
        <Agent id="motion" tasks={['arrastando painel', 'soltando stack']} />
      </div>
      <Agent id="layout" name="s-layout" tasks={['desenhando janela', 'abrindo identity.tsx']} />
      <Agent id="copy" name="s-copy" tasks={['inserindo título']} />
      <Agent id="motion" name="s-motion" tasks={['posicionando cards', 'layout pronto ✓']} />
    </section>
  )
}
