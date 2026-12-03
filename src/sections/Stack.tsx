import { useMemo, useRef, useState } from 'react'
import { gsap, MQ, useGSAP } from '../lib/gsap'
import { enter, leave, move, say } from '../lib/agents'
import { clusters, techs, type ClusterId } from '../data/profile'
import { useProfile } from '../context/ProfileContext'
import { Agent, agentMeta, type AgentId } from '../components/Agent'
import { TechIcon } from '../components/TechIcon'

/** O grafo é desenhado num quadro de 1000 × 640 e escalado para o container. */
const W = 1000
const H = 640
const CX = W / 2
const CY = H / 2

/** cada agente cuida de dois domínios */
const owner: Record<ClusterId, AgentId> = { lang: 'layout', back: 'layout', data: 'copy', front: 'copy', bots: 'motion', ops: 'motion' }

/** Órbitas: áreas no anel interno, ferramentas no externo, cada área com seu setor. */
const HUB = { rx: 210, ry: 148 }
const LEAF = { rx: 420, ry: 262 }
const GAP = 0.9 // espaço vazio entre setores, em "vagas" de ferramenta

const onRing = (ring: { rx: number; ry: number }, angle: number, k = 1) => ({
  x: CX + Math.cos(angle) * ring.rx * k,
  y: CY + Math.sin(angle) * ring.ry * k,
})

function useGraph() {
  return useMemo(() => {
    const slots = techs.length + GAP * clusters.length
    const unit = (Math.PI * 2) / slots
    let cursor = -Math.PI / 2 - (techs.filter((t) => t.cluster === clusters[0].id).length * unit) / 2

    const hubs = new Map<ClusterId, { x: number; y: number; angle: number }>()
    const nodes: { tech: (typeof techs)[number]; hub: { x: number; y: number; angle: number }; x: number; y: number; angle: number; ctrl: { x: number; y: number } }[] = []

    clusters.forEach((c) => {
      const items = techs.filter((t) => t.cluster === c.id)
      const center = cursor + (items.length * unit) / 2
      const hub = { angle: center, ...onRing(HUB, center) }
      hubs.set(c.id, hub)
      items.forEach((tech, k) => {
        const angle = cursor + (k + 0.5) * unit
        nodes.push({ tech, hub, angle, ...onRing(LEAF, angle), ctrl: onRing(HUB, angle, 1.45) })
      })
      cursor += (items.length + GAP) * unit
    })
    return { hubs, nodes }
  }, [])
}

const pct = (v: number, total: number) => `${(v / total) * 100}%`

export function Stack() {
  const profile = useProfile()
  const root = useRef<HTMLElement>(null)
  const { hubs, nodes } = useGraph()
  const [focus, setFocus] = useState<ClusterId | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.desktop, () => {
        const scene = root.current!
        const graph = scene.querySelector<HTMLElement>('[data-graph]')!
        gsap.set('[data-tech], [data-hub]', { opacity: 0 })
        gsap.set('[data-l1], [data-l2]', { strokeDashoffset: 1 })
        gsap.set('[data-flow], [data-orbit], [data-ring]', { opacity: 0 })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { id: 'stack', trigger: scene, start: 'top top', end: '+=230%', pin: true, scrub: 1, invalidateOnRefresh: true },
        })
        tl.fromTo('[data-st-head] > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.6 }, 0)
          .fromTo('[data-core-wire]', { scaleX: 1, opacity: 1 }, { scaleX: 0, opacity: 0, duration: 0.6 }, 0)
          .fromTo('[data-core]', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, 0.3)
          .fromTo('[data-ring]', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, stagger: 0.15, duration: 0.6, svgOrigin: `${CX} ${CY}`, ease: 'power2.out' }, 0.4)

        const core = { el: '[data-core]', ax: 0.5, ay: 0.5 }
        ;(['layout', 'copy', 'motion'] as AgentId[]).forEach((a, i) => enter(tl, scene, a, core, 0.55 + i * 0.08, 0.3))

        const step = 0.62
        clusters.forEach((c, i) => {
          const a = owner[c.id]
          const t0 = 0.8 + i * step
          const hubEl = scene.querySelector<HTMLElement>(`[data-hub="${c.id}"]`)!
          say(tl, scene, a, i % 2, t0)
          move(tl, scene, a, { el: hubEl, ax: 0.85, ay: 0.85 }, t0, 0.35)
          tl.fromTo(`[data-l1="${c.id}"]`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, immediateRender: false }, t0)
            .fromTo(hubEl, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2)', immediateRender: false }, t0 + 0.3)
            .fromTo(`[data-l2="${c.id}"]`, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.25, stagger: 0.03, immediateRender: false }, t0 + 0.35)

          const tiles = nodes.filter((n) => n.tech.cluster === c.id)
          tiles.forEach((n, k) => {
            const el = scene.querySelector<HTMLElement>(`[data-tech="${n.tech.name}"]`)!
            const dx = () => ((n.hub.x - n.x) / W) * graph.offsetWidth
            const dy = () => ((n.hub.y - n.y) / H) * graph.offsetHeight
            const at = t0 + 0.35 + k * 0.05
            tl.fromTo(el, { x: dx, y: dy, scale: 0.4, opacity: 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.22, ease: 'power2.out', immediateRender: false }, at)
          })
          const last = scene.querySelector<HTMLElement>(`[data-tech="${tiles[tiles.length - 1].tech.name}"]`)!
          move(tl, scene, a, { el: last, ax: 0.9, ay: 0.9 }, t0 + 0.4, 0.2)
        })

        const end = 0.8 + clusters.length * step
        tl.fromTo('[data-st-foot] > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.4 }, end)
        ;(['layout', 'copy', 'motion'] as AgentId[]).forEach((a, i) => {
          say(tl, scene, a, 2, end + i * 0.12)
          leave(tl, scene, a, end + 0.5 + i * 0.12)
        })
        tl.fromTo('[data-flow]', { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, end + 0.4)
          .fromTo('[data-orbit]', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', immediateRender: false }, end + 0.4)
        tl.addLabel('built', end + 1.1).to({}, { duration: 0.8 })
          .to('[data-graph]', { scale: 0.92, opacity: 0.2, xPercent: -8, duration: 1, ease: 'power2.in' })
          .to('[data-st-head], [data-st-foot]', { opacity: 0, y: -30, duration: 0.8, ease: 'power2.in' }, '<')

        gsap.to('[data-core-pulse]', { scale: 1.9, opacity: 0, duration: 2.2, repeat: -1, ease: 'power2.out' })
      })

      mm.add(MQ.mobile, () => {
        gsap.fromTo('[data-trace]', { scaleY: 0 }, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-mlist]', start: 'top 70%', end: 'bottom 70%', scrub: true },
        })
        gsap.utils.toArray<HTMLElement>('[data-mcluster]').forEach((el) => {
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 50%', scrub: true } })
            .fromTo(el, { x: 40, opacity: 0 }, { x: 0, opacity: 1, ease: 'none' })
            .fromTo(el.querySelectorAll('[data-mchip]'), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.08 }, 0.3)
        })
      })
    },
    { scope: root },
  )

  const dim = (c: ClusterId) => focus !== null && focus !== c

  return (
    <section ref={root} aria-labelledby="stack-title" className="relative overflow-hidden pin:h-svh pin:min-h-[680px]">
      <div aria-hidden className="bg-dots absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <span
        data-core-wire
        aria-hidden
        className="absolute left-0 top-1/2 hidden h-px w-full bg-gradient-to-r from-transparent via-violet to-transparent pin:block"
      />

      <div className="relative mx-auto flex h-full max-w-[1500px] flex-col px-5 pb-16 pt-24 md:px-10 md:pb-8 md:pt-28">
        <div data-st-head className="grid gap-4 md:grid-cols-[1fr_minmax(0,360px)] md:items-end">
          <div>
            <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-mute">
              <span className="text-violet">02</span> — stack
            </p>
            <h2 id="stack-title" className="text-[clamp(2.4rem,5vw,4.8rem)] font-extrabold leading-[0.9] tracking-[-0.04em]">
              As ferramentas <span className="font-serif font-normal italic text-lime">da construção</span>
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-paper/70 md:text-right">
            Linguagens, frameworks e bancos que uso nos meus projetos, agrupados por área.
          </p>
        </div>

        <div data-graph className="relative mt-2 hidden min-h-[560px] flex-1 md:block pin:min-h-0">
          <svg aria-hidden viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {[HUB, LEAF].map((ring, i) => (
              <ellipse
                key={i}
                data-ring
                cx={CX}
                cy={CY}
                rx={ring.rx}
                ry={ring.ry}
                fill="none"
                stroke="var(--color-paper)"
                strokeOpacity={i ? 0.07 : 0.1}
                strokeDasharray={i ? '2 6' : undefined}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {[...hubs.entries()].map(([id, h]) => (
              <path
                key={id}
                data-l1={id}
                d={`M${CX},${CY} L${h.x},${h.y}`}
                pathLength={1}
                strokeDasharray="1"
                fill="none"
                stroke="var(--color-violet)"
                strokeOpacity={dim(id) ? 0.1 : 0.45}
                strokeWidth="1"
                className="transition-[stroke-opacity] duration-300"
              />
            ))}
            {[...hubs.entries()].map(([id, h], i) => (
              <path
                key={`flow-${id}`}
                data-flow
                d={`M${CX},${CY} L${h.x},${h.y}`}
                pathLength={1}
                fill="none"
                stroke={i % 2 ? 'var(--color-lime)' : 'var(--color-violet-2)'}
                strokeWidth="2"
                strokeLinecap="round"
                strokeOpacity={dim(id) ? 0 : 1}
                className="flow motion-off:hidden"
                style={{ animationDelay: `${-i * 0.47}s` }}
              />
            ))}
            {nodes.map((n) => (
              <path
                key={n.tech.name}
                data-l2={n.tech.cluster}
                d={`M${n.hub.x},${n.hub.y} Q${n.ctrl.x},${n.ctrl.y} ${n.x},${n.y}`}
                fill="none"
                pathLength={1}
                strokeDasharray="1"
                stroke={focus === n.tech.cluster ? 'var(--color-violet-2)' : 'var(--color-paper)'}
                strokeOpacity={dim(n.tech.cluster) ? 0.03 : focus ? 0.6 : 0.12}
                strokeWidth="1"
                className="transition-[stroke-opacity,stroke] duration-300"
              />
            ))}
          </svg>

          <div data-core className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(CX, W), top: pct(CY, H) }}>
            <span data-core-pulse aria-hidden className="absolute inset-0 rounded-full border border-violet" />
            <span data-orbit aria-hidden className="absolute -inset-5 block">
              <span className="block size-full animate-[spin_9s_linear_infinite] rounded-full border border-dashed border-line">
                {(['layout', 'copy', 'motion'] as AgentId[]).map((a, i) => (
                  <span
                    key={a}
                    className="absolute left-1/2 top-1/2 -ml-1 -mt-1 size-2 rounded-full"
                    style={{ background: agentMeta[a].color, transform: `rotate(${i * 120}deg) translateY(-68px)` }}
                  />
                ))}
              </span>
            </span>
            <span className="relative block size-24 overflow-hidden rounded-full border-2 border-violet bg-ink shadow-[0_0_60px_-10px_var(--color-violet)]">
              <img src={profile.avatar} alt="" className="size-full object-cover" />
            </span>
            <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap rounded-full border border-line bg-ink px-2.5 py-0.5 font-mono text-[10px] text-paper/80">
              @{profile.handle}
            </span>
          </div>

          {clusters.map((c) => {
            const h = hubs.get(c.id)!
            return (
              <div
                key={c.id}
                data-hub={c.id}
                onMouseEnter={() => setFocus(c.id)}
                onMouseLeave={() => setFocus(null)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 text-center transition-[filter] duration-300 ${dim(c.id) ? 'brightness-50' : ''}`}
                style={{ left: pct(h.x, W), top: pct(h.y, H) }}
              >
                <span
                  title={c.hint}
                  className={`flex items-center gap-2 rounded-full border bg-ink/90 px-3 py-1 text-[13px] font-semibold tracking-tight backdrop-blur-sm transition-colors duration-300 ${
                    focus === c.id ? 'border-violet text-paper' : 'border-white/10 text-paper/85'
                  }`}
                >
                  <span className="size-1.5 rounded-full bg-violet" />
                  {c.label}
                </span>
              </div>
            )
          })}

          {nodes.map((n) => {
            const left = Math.cos(n.angle) < -0.05
            const on = focus === n.tech.cluster
            return (
              <div
                key={n.tech.name}
                data-tech={n.tech.name}
                onMouseEnter={() => setFocus(n.tech.cluster)}
                onMouseLeave={() => setFocus(null)}
                className={`absolute transition-opacity duration-300 ${dim(n.tech.cluster) ? 'opacity-30' : ''}`}
                style={{ left: pct(n.x, W), top: pct(n.y, H), translate: left ? 'calc(-100% + 16px) -50%' : '-16px -50%' }}
              >
                <span className={`flex items-center gap-2.5 ${left ? 'flex-row-reverse' : ''}`}>
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-full border bg-ink-3 transition-colors duration-300 ${
                      on ? 'border-violet-2/70' : 'border-white/10'
                    }`}
                  >
                    <TechIcon name={n.tech.name} size={15} />
                  </span>
                  <span className={`whitespace-nowrap text-[12px] font-medium transition-colors duration-300 ${on ? 'text-paper' : 'text-paper/75'}`}>
                    {n.tech.name}
                  </span>
                </span>
              </div>
            )
          })}
        </div>

        <div data-st-foot className="mt-3 hidden gap-6 font-mono text-[11px] text-mute md:flex">
          <span>
            <b className="text-paper">{techs.length}</b> ferramentas
          </span>
          <span>
            <b className="text-paper">{clusters.length}</b> domínios
          </span>
        </div>

        <div data-mlist className="relative mt-10 space-y-5 pl-6 md:hidden">
          <span data-trace aria-hidden className="absolute bottom-0 left-0 top-0 w-px origin-top bg-gradient-to-b from-violet via-lime to-transparent" />
          {clusters.map((c) => (
            <div key={c.id} data-mcluster className="relative rounded-2xl border border-line bg-ink-2/80 p-4">
              <span aria-hidden className="absolute -left-[29px] top-5 size-2.5 rounded-full border-2 border-violet bg-ink" />
              <div className="flex items-baseline justify-between">
                <h3 className="text-lg font-bold">{c.label}</h3>
                <span className="font-mono text-[10px] text-mute">{c.hint}</span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {techs
                  .filter((t) => t.cluster === c.id)
                  .map((t) => (
                    <li key={t.name} data-mchip className="flex items-center gap-2 rounded-xl border border-line bg-ink-3 py-1.5 pl-1.5 pr-3 text-[13px]">
                      <span className="grid size-7 place-items-center rounded-lg bg-ink">
                        <TechIcon name={t.name} size={15} />
                      </span>
                      {t.name}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <Agent id="layout" tasks={['plugando linguagens', 'plugando back-end', 'back-end no ar ✓']} />
      <Agent id="copy" tasks={['plugando dados', 'plugando front-end', 'interfaces prontas ✓']} />
      <Agent id="motion" tasks={['plugando bots', 'plugando ops', 'stack conectada ✓']} />
    </section>
  )
}
