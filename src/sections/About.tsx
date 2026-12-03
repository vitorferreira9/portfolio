import { useRef } from 'react'
import type { ReactNode } from 'react'
import { CalendarDays, FileCode2, GitBranch, MapPin } from 'lucide-react'
import { gsap, MQ, useGSAP } from '../lib/gsap'
import { connect, drag, enter, leave, move, say } from '../lib/agents'
import { Agent, Arrow, agentMeta } from '../components/Agent'
import type { Profile } from '../data/profile'
import { useProfile } from '../context/ProfileContext'

type Seg = { t: string; accent?: boolean }

const statement: Seg[] = [
  { t: 'Sou Vitor Ferreira, desenvolvedor Full Stack de Recife. Meu foco é o' },
  { t: 'back-end', accent: true },
  { t: '— APIs escaláveis e aplicações web modernas. Hoje estou explorando' },
  { t: 'arquitetura de software,', accent: true },
  { t: 'testes automatizados e' },
  { t: 'DevOps.', accent: true },
]

const LANG_SHORT: Record<string, string> = { TypeScript: 'TS', JavaScript: 'JS', Python: 'PY' }

const statsOf = (p: Profile) => [
  { icon: GitBranch, value: String(p.publicRepos), label: 'repositórios públicos' },
  { icon: CalendarDays, value: String(p.since), label: 'no GitHub desde' },
  { icon: MapPin, value: p.location.split(' — ')[0], label: p.location.split(' — ')[1] ? `base — ${p.location.split(' — ')[1]}` : 'base' },
  { icon: FileCode2, value: LANG_SHORT[p.mainLanguage] ?? p.mainLanguage, label: 'linguagem principal' },
]

const codeOf = (p: Profile): { k: string; v: ReactNode }[] => [
  { k: 'role', v: <Str>'{p.role}'</Str> },
  { k: 'base', v: <Str>'{p.location.replace(' — ', ', ')}'</Str> },
  { k: 'github', v: <Str>'@{p.handle}'</Str> },
  { k: 'since', v: <span className="text-ember">{p.since}</span> },
  { k: 'focus', v: <>[<Str>'back-end'</Str>, <Str>'APIs'</Str>, <Str>'web apps'</Str>]</> },
  { k: 'exploring', v: <>[<Str>'arquitetura'</Str>, <Str>'testes'</Str>, <Str>'devops'</Str>]</> },
]

function Str({ children }: { children: ReactNode }) {
  return <span className="text-lime">{children}</span>
}

function Words() {
  return (
    <>
      {statement.map((seg, si) =>
        seg.t.split(' ').map((w, wi) => (
          <span
            key={`${si}-${wi}`}
            data-word
            className={`inline-block ${seg.accent ? 'font-serif font-normal italic text-violet-2' : ''}`}
          >
            {w}&nbsp;
          </span>
        )),
      )}
    </>
  )
}

export function About() {
  const root = useRef<HTMLElement>(null)
  const profile = useProfile()
  const stats = statsOf(profile)
  const code = codeOf(profile)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.desktop, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            id: 'sobre',
            trigger: root.current,
            start: 'top top',
            end: '+=220%',
            pin: true,
            scrub: 1,
          },
        })

        const scene = root.current!
        const stmt = '[data-statement]'
        gsap.set('[data-stat], [data-code-panel], [data-corner], [data-idtext]', { opacity: 0 })
        gsap.set('[data-idcard]', { clipPath: 'inset(0% 100% 100% 0% round 24px)' })
        gsap.set('[data-avatar]', { clipPath: 'inset(0% 0% 100% 0%)' })

        tl.fromTo('[data-word]', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, duration: 0.4 }, 0)
        enter(tl, scene, 'copy', { el: stmt, ax: 0, ay: 0.12, dx: -12 }, 0)
        ;[
          { ax: 1, ay: 0.12 },
          { ax: 0, ay: 0.38 },
          { ax: 1, ay: 0.38 },
          { ax: 0, ay: 0.62 },
          { ax: 1, ay: 0.62 },
          { ax: 0, ay: 0.88 },
          { ax: 0.75, ay: 0.95 },
        ].forEach((p, i) => move(tl, scene, 'copy', { el: stmt, ...p }, 0.1 + i * 0.5, i % 2 ? 0.2 : 0.45, i % 2 ? 'power2.inOut' : 'none'))

        const card = '[data-idcard]'
        enter(tl, scene, 'layout', { el: card, ax: 0.5, ay: 1.4 }, 0.3)
        gsap.utils.toArray<HTMLElement>('[data-corner]').forEach((c, i) => {
          move(tl, scene, 'layout', { el: c, ax: 0.5, ay: 0.5 }, 0.4 + i * 0.3, 0.28)
          tl.fromTo(c, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(3)', immediateRender: false }, 0.65 + i * 0.3)
        })
        say(tl, scene, 'layout', 1, 1.6)
        tl.fromTo(card, { clipPath: 'inset(0% 100% 100% 0% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1, ease: 'power2.inOut', immediateRender: false }, 1.7)
        move(tl, scene, 'layout', { el: card, ax: 1, ay: 1 }, 1.7, 1, 'power2.inOut')
        tl.fromTo('[data-avatar]', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, immediateRender: false }, 2.4)
          .fromTo('[data-scan]', { top: '0%', opacity: 1 }, { top: '100%', opacity: 0, duration: 0.9, immediateRender: false }, 2.4)
          .fromTo('[data-idtext]', { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.5, immediateRender: false }, 2.9)

        const statEls = gsap.utils.toArray<HTMLElement>('[data-stat]')
        enter(tl, scene, 'motion', { fx: 1.02, fy: 0.1 }, 2.6)
        statEls.forEach((st, i) =>
          drag(tl, scene, 'motion', st, { dx: [-160, 180, -180, 160][i], dy: [-120, -60, 140, 120][i], rotate: i % 2 ? 8 : -8 }, 2.8 + i * 0.55, 0.55, { ax: 0.85, ay: 0.2 }),
        )
        say(tl, scene, 'motion', 1, 5)

        say(tl, scene, 'copy', 1, 3.6)
        drag(tl, scene, 'copy', '[data-code-panel]', { dx: 0, dy: 160 }, 3.7, 0.8, { ax: 0.9, ay: 0.1 })
        tl.fromTo('[data-code-line]', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', stagger: 0.15, duration: 0.4, immediateRender: false }, 4.3)
        say(tl, scene, 'copy', 2, 5.2)
        connect(tl, scene, 'a1', { el: '[data-code-panel]', ax: 1, ay: 0.3, dx: 6 }, { el: card, ax: 0, ay: 0.7, dx: -14 }, 5.2, 0.7, 'copy')
        connect(tl, scene, 'a2', { el: card, ax: 1, ay: 0.35, dx: 8 }, { el: statEls[1], ax: 0, ay: 0.5, dx: -8 }, 5.4, 0.6, 'motion')

        // agentes saem de cima do conteúdo e param nos espaços vazios
        move(tl, scene, 'copy', { el: '[data-code-panel]', ax: 1, ay: 1, dx: 24, dy: -10 }, 5.9, 0.5, 'power2.inOut')
        move(tl, scene, 'motion', { el: statEls[3], ax: 0.55, ay: 1, dy: 22 }, 6.0, 0.5, 'power2.inOut')

        tl.addLabel('built', 6.5).to('[data-about-arrows]', { opacity: 0, duration: 0.4 }, 6.5)
          .to('[data-about-grid]', { y: -30, duration: 1.2 }, 6.6)
        ;['copy', 'layout', 'motion'].forEach((a, i) => leave(tl, scene, a, 7.4 + i * 0.08))

        tl.to('[data-about-content]', { opacity: 0, scale: 0.97, duration: 0.8 }, 7.6)
          .fromTo(
            '[data-surface]',
            { clipPath: 'inset(0% 0% 0% 0%)' },
            { clipPath: 'inset(49.8% 0% 49.8% 0%)', duration: 1.2, ease: 'power3.in', immediateRender: false },
            7.9,
          )
          .fromTo('[data-wire]', { scaleX: 0 }, { scaleX: 1, duration: 0.6, immediateRender: false }, 8.7)
          .to({}, { duration: 0.3 })
      })

      mm.add(MQ.mobile, () => {
        gsap.fromTo(
          '[data-word]',
          { opacity: 0.15 },
          { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '[data-statement]', start: 'top 80%', end: 'bottom 45%', scrub: true } },
        )
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 50, opacity: 0, scale: 0.96 },
            { y: 0, opacity: 1, scale: 1, scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 60%', scrub: true } },
          )
        })
        gsap.fromTo(
          '[data-code-line]',
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', stagger: 0.15, ease: 'none', scrollTrigger: { trigger: '[data-code-panel]', start: 'top 85%', end: 'bottom 70%', scrub: true } },
        )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="about-title" className="relative pin:h-svh pin:min-h-[640px]">
      <div data-surface className="absolute inset-0 bg-ink-2" />
      <span
        data-wire
        aria-hidden
        className="absolute left-0 top-1/2 hidden h-px w-full origin-center scale-x-0 bg-gradient-to-r from-transparent via-violet to-transparent md:block"
      />

      <svg data-about-arrows aria-hidden className="pointer-events-none absolute inset-0 z-30 hidden size-full overflow-visible pin:block">
        <Arrow id="a1" color={agentMeta.copy.color} />
        <Arrow id="a2" color={agentMeta.motion.color} />
      </svg>
      <Agent id="copy" tasks={['escrevendo bio', 'montando identity.ts', 'ligando módulos']} />
      <Agent id="layout" tasks={['marcando grid', 'abrindo cartão']} />
      <Agent id="motion" tasks={['inserindo dados', 'dados prontos ✓']} />

      <div
        data-about-content
        className="relative mx-auto grid h-full max-w-[1400px] items-center gap-12 px-5 pb-20 pt-24 md:grid-cols-12 md:gap-10 md:px-10 md:pb-12 md:pt-28"
      >
        <div className="min-w-0 md:col-span-6">
          <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
            <span className="text-violet">01</span> — sobre
          </p>
          <h2 id="about-title" className="sr-only">
            Sobre Vitor Ferreira
          </h2>
          <p
            data-statement
            className="text-[clamp(1.6rem,2.5vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.025em]"
          >
            <Words />
          </p>

          <div
            data-code-panel
            data-reveal
            className="mt-10 max-w-xl overflow-hidden rounded-2xl border border-line bg-ink/80"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[11px] text-mute">
              <span>identity.ts</span>
              <span className="text-lime">ts</span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-6 md:text-[13px]">
              <code>
                <span data-code-line className="block">
                  <span className="text-violet">const</span> vitor = {'{'}
                </span>
                {code.map((l) => (
                  <span key={l.k} data-code-line className="block pl-5">
                    <span className="text-violet-2">{l.k}</span>: {l.v},
                  </span>
                ))}
                <span data-code-line className="block">
                  {'}'}
                </span>
              </code>
            </pre>
          </div>
        </div>

        <div data-about-grid className="grid min-w-0 grid-cols-2 gap-3 md:col-span-6 md:grid-cols-[1.15fr_1fr] md:grid-rows-4 md:gap-4">
          <div data-idcard-wrap className="relative col-span-2 mx-auto mb-4 w-[min(78%,300px)] md:col-span-1 md:row-span-4 md:m-0 md:w-full">
            {(['-left-3 -top-3 border-l border-t', '-right-3 -top-3 border-r border-t', '-left-3 -bottom-3 border-l border-b', '-right-3 -bottom-3 border-r border-b'] as const).map(
              (c) => (
                <span key={c} data-corner aria-hidden className={`absolute size-5 border-violet ${c}`} />
              ),
            )}
            <div data-idcard data-reveal className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-ink-3 p-3">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-ink md:aspect-auto md:flex-1">
                <img
                  data-avatar
                  src={profile.avatar}
                  alt={`Foto de perfil de ${profile.name} no GitHub`}
                  width={400}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover grayscale-[35%]"
                />
                <span
                  data-scan
                  aria-hidden
                  className="absolute inset-x-0 h-12 -translate-y-1/2 bg-gradient-to-b from-transparent via-violet/40 to-transparent opacity-0"
                />
              </div>
              <div className="flex flex-col gap-2 px-2 pb-1 pt-4">
                <div>
                  <p data-idtext className="text-xl font-bold tracking-tight">
                    {profile.name}
                  </p>
                  <p data-idtext className="font-mono text-[11px] text-mute">
                    @{profile.handle}
                  </p>
                </div>
                <span data-idtext className="w-fit whitespace-nowrap rounded-full border border-line bg-ink-3/70 px-2.5 py-1 font-mono text-[11px] tracking-wide text-lime">
                  {profile.role}
                </span>
              </div>
            </div>
          </div>

          {stats.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              data-stat
              data-reveal
              className="flex items-center gap-4 rounded-2xl border border-line bg-ink/85 p-4 backdrop-blur-md"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-ink-3">
                <Icon className="size-4 text-violet" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-2xl font-bold leading-none tracking-tight md:text-3xl">{value}</p>
                <p className="mt-1.5 font-mono text-[11px] leading-tight text-mute">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
