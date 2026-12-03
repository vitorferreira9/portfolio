import { useId, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { gsap, MQ, useGSAP } from '../lib/gsap'
import { enter, leave, move, say } from '../lib/agents'
import { Agent } from '../components/Agent'
import { useScrollTo } from '../lib/smooth-scroll'
import { techs } from '../data/profile'
import { projects } from '../data/projects'
import { useProfile } from '../context/ProfileContext'
import type { DiscordStatus } from '../services/discord.service'
import { DiscordIcon, GithubIcon, LinkedinIcon } from '../components/icons'

const statusLabel: Record<DiscordStatus, { text: string; color: string }> = {
  online: { text: 'online', color: 'bg-lime' },
  idle: { text: 'ausente', color: 'bg-ember' },
  dnd: { text: 'não perturbe', color: 'bg-red-400' },
  offline: { text: 'offline', color: 'bg-mute' },
}

const rays = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2
  return { x: 80 + Math.cos(a) * 110, y: 50 + Math.sin(a) * 110 }
})

const RING_RADIUS = 38

function MailRing({ email }: { email: string }) {
  const id = useId()
  const label = 'escrever um e-mail · escrever um e-mail · '
  return (
    <a
      data-ring-cta
      href={`mailto:${email}`}
      aria-label={`Enviar e-mail para ${email}`}
      className="group relative grid size-28 shrink-0 place-items-center rounded-full bg-ember text-ink transition-transform duration-500 hover:scale-105"
    >
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full animate-[spin_14s_linear_infinite]">
        <defs>
          <path id={id} d={`M50,50 m-${RING_RADIUS},0 a${RING_RADIUS},${RING_RADIUS} 0 1,1 ${RING_RADIUS * 2},0 a${RING_RADIUS},${RING_RADIUS} 0 1,1 -${RING_RADIUS * 2},0`} />
        </defs>
        <text className="fill-ink font-mono text-[7.4px] font-semibold uppercase">
          <textPath href={`#${id}`} textLength={2 * Math.PI * RING_RADIUS} lengthAdjust="spacing">
            {label}
          </textPath>
        </text>
      </svg>
      <span className="grid size-12 place-items-center rounded-full bg-ink text-ember transition-transform duration-500 group-hover:rotate-45">
        <ArrowUpRight className="size-5" />
      </span>
    </a>
  )
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setDone(true)
          setTimeout(() => setDone(false), 1800)
        } catch {
          /* clipboard indisponível: o texto continua visível para cópia manual */
        }
      }}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-mute transition-colors hover:border-lime hover:text-lime"
      aria-label={done ? `${label} copiado` : `Copiar ${label}`}
    >
      {done ? <Check className="size-4 text-lime" /> : <Copy className="size-4" />}
    </button>
  )
}

export function Contact() {
  const profile = useProfile()
  const log = [
    { s: 'início', d: 'apresentação carregada' },
    { s: 'sobre', d: `${profile.role} · ${profile.location}` },
    { s: 'stack', d: `${techs.length} ferramentas conectadas` },
    { s: 'projetos', d: `${projects.length} módulos montados` },
  ]
  const root = useRef<HTMLElement>(null)
  const scrollTo = useScrollTo()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add(MQ.desktop, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { id: 'contato', trigger: root.current, start: 'top top', end: '+=140%', pin: true, scrub: 1 },
        })
        const scene = root.current!
        const C = { fx: 0.5, fy: 0.5 }
        enter(tl, scene, 'layout', { fx: 0.04, fy: 0.12 }, 0)
        enter(tl, scene, 'copy', { fx: 0.96, fy: 0.2 }, 0.05)
        enter(tl, scene, 'motion', { fx: 0.5, fy: 0.98 }, 0.1)
        ;(['layout', 'copy', 'motion'] as const).forEach((a, i) => move(tl, scene, a, C, 0.1 + i * 0.05, 0.9, 'power2.in'))
        tl.fromTo('[data-ray]', { strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, stagger: 0.04, duration: 1 }, 0)
          .fromTo('[data-dot]', { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, 0.9)
          .to('[data-ray]', { opacity: 0, duration: 0.6 }, 1.3)
          .to('[data-dot]', { scale: 60, opacity: 0, duration: 1.2, ease: 'power2.in' }, 1.4)
          .fromTo('[data-big] [data-line]', { yPercent: 110 }, { yPercent: 0, stagger: 0.15, duration: 0.8, ease: 'power3.out' }, 1.8)
          .fromTo('[data-ct]', { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.6 }, 2.4)
          .fromTo('[data-log]', { opacity: 0, x: -12 }, { opacity: 1, x: 0, stagger: 0.18, duration: 0.4 }, 2.8)

        say(tl, scene, 'layout', 1, 1.8)
        move(tl, scene, 'layout', { el: '[data-big]', ax: 0.02, ay: 0.02, dx: -6, dy: -18 }, 1.8, 0.7)
        tl.fromTo('[data-side] > *', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.6 }, 2.2)
          .fromTo('[data-ring-cta]', { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: 0.6, ease: 'back.out(1.6)' }, 2.4)
        move(tl, scene, 'layout', { el: '[data-ring-cta]', ax: 0.1, ay: 0.1 }, 2.4, 0.6)
        say(tl, scene, 'copy', 1, 2.4)
        move(tl, scene, 'copy', { el: '[data-ct]', ax: 0.7, ay: 0.12 }, 2.4, 0.8)
        say(tl, scene, 'motion', 1, 2.8)
        move(tl, scene, 'motion', { el: '[data-logbox]', ax: 1, ay: 1, dx: -150, dy: -30 }, 2.8, 0.8)
        tl.set('[data-deploy-done]', { display: 'inline' }, 3.6)
        say(tl, scene, 'motion', 2, 3.6)
        ;(['layout', 'copy', 'motion'] as const).forEach((a, i) => leave(tl, scene, a, 4.1 + i * 0.1))
        tl.addLabel('built', 4.6).to({}, { duration: 0.5 })
      })

      mm.add(MQ.mobile, () => {
        gsap.fromTo('[data-big] [data-line]', { yPercent: 110 }, {
          yPercent: 0,
          stagger: 0.12,
          scrollTrigger: { trigger: '[data-big]', start: 'top 85%', end: 'top 50%', scrub: 0.8 },
        })
        gsap.fromTo('[data-ct], [data-log]', { y: 30, opacity: 0 }, {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          scrollTrigger: { trigger: '[data-ct-wrap]', start: 'top 85%', end: 'bottom 75%', scrub: 0.8 },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-labelledby="contact-title" className="relative overflow-hidden pin:h-svh pin:min-h-[680px]">
      <svg aria-hidden viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 hidden size-full motion:md:block">
        {rays.map((r, i) => (
          <path
            key={i}
            data-ray
            d={`M${r.x},${r.y} L80,50`}
            fill="none"
            pathLength={1}
            strokeDasharray="1"
            stroke={i % 3 === 0 ? 'var(--color-ember)' : 'var(--color-violet)'}
            strokeOpacity={0.6}
            strokeWidth={0.12}
          />
        ))}
      </svg>
      <Agent id="layout" tasks={['voltando à base', 'título publicado ✓']} />
      <Agent id="copy" tasks={['voltando à base', 'canal aberto ✓']} />
      <Agent id="motion" tasks={['voltando à base', 'fazendo deploy', 'deploy concluído ✓']} />
      <span
        data-dot
        aria-hidden
        className="absolute left-1/2 top-1/2 -ml-2 -mt-2 hidden size-4 rounded-full bg-ember motion:md:block"
      />

      <div className="relative mx-auto flex h-full max-w-[1500px] flex-col px-5 pb-8 pt-24 md:px-10 md:pt-28">
        <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-mute md:mt-auto">
          <span className="text-ember">04</span> — contato
        </p>

        <div className="relative mt-6">
          <h2
            id="contact-title"
            data-big
            className="text-[clamp(2.8rem,6.6vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.045em]"
          >
            <span className="mask-line">
              <span data-line className="block">
                Vamos construir
              </span>
            </span>
            <span className="mask-line">
              <span data-line className="block">
                <span className="font-serif font-normal italic text-ember">algo</span> juntos?
              </span>
            </span>
          </h2>

          <div data-side className="mt-8 flex items-end gap-6 md:absolute md:bottom-0 md:right-0 md:mt-0">
            <p className="hidden max-w-[260px] text-pretty text-sm leading-relaxed text-paper/70 xl:block xl:text-right">
              Tem um projeto, uma vaga ou quer trocar ideia sobre back-end? Me chama por e-mail, LinkedIn ou Discord.
            </p>
            {profile.email && (
              <div>
                <MailRing email={profile.email} />
              </div>
            )}
          </div>
        </div>

        <div data-ct-wrap className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1.3fr_1fr] md:items-stretch">
          <ul className="grid gap-3 sm:grid-cols-2" aria-label="Contatos">
            {profile.email && (
            <li data-ct className="sm:col-span-2">
              <div className="group flex items-center gap-4 rounded-2xl border border-line bg-ink-2/80 p-4 transition-colors hover:border-ember md:p-5">
                <Mail className="size-5 shrink-0 text-ember" aria-hidden />
                <a href={`mailto:${profile.email}`} className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mute">e-mail</span>
                  <span className="block truncate text-lg font-semibold md:text-2xl">{profile.email}</span>
                </a>
                <CopyButton value={profile.email} label="e-mail" />
              </div>
            </li>
            )}
            <li data-ct>
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full items-center gap-3 rounded-2xl border border-line bg-ink-2/80 p-4 transition-colors hover:border-violet"
              >
                <GithubIcon className="size-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mute">github</span>
                  <span className="block truncate font-semibold">@{profile.handle}</span>
                </span>
                <ArrowUpRight className="size-4 text-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
              </a>
            </li>
            {profile.linkedin && (
            <li data-ct>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full items-center gap-3 rounded-2xl border border-line bg-ink-2/80 p-4 transition-colors hover:border-violet"
              >
                <LinkedinIcon className="size-5 shrink-0 text-violet-2" />
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mute">linkedin</span>
                  <span className="block truncate font-semibold">{profile.name}</span>
                </span>
                <ArrowUpRight className="size-4 text-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
              </a>
            </li>
            )}
            {profile.discord && (
            <li data-ct className="sm:col-span-2">
              <div className="flex h-full items-center gap-3 rounded-2xl border border-line bg-ink-2/80 p-4">
                <DiscordIcon className="size-5 shrink-0 text-violet-2" />
                <span className="min-w-0 flex-1">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-mute">discord</span>
                  <span className="flex items-center gap-2 truncate font-semibold">
                    {profile.discord}
                    {profile.discordStatus && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-normal text-mute">
                        <span className={`size-2 rounded-full ${statusLabel[profile.discordStatus].color}`} />
                        {statusLabel[profile.discordStatus].text}
                      </span>
                    )}
                  </span>
                </span>
                <CopyButton value={profile.discord} label="usuário do Discord" />
              </div>
            </li>
            )}
          </ul>

          <div
            data-logbox
            className="flex flex-col justify-center rounded-2xl border border-line bg-ink/85 p-4 font-mono text-[11px] leading-6 md:p-5"
            aria-label="Resumo do build"
          >
            {log.map((l) => (
              <p key={l.s} data-log className="flex gap-3">
                <span className="text-lime">✓</span>
                <span className="w-20 shrink-0 text-paper">{l.s}</span>
                <span className="truncate text-mute">{l.d}</span>
              </p>
            ))}
            <p data-log className="flex gap-3">
              <span className="animate-pulse text-ember">●</span>
              <span className="w-20 shrink-0 text-paper">deploy</span>
              <span className="text-mute">
                <span data-deploy-done className="hidden text-lime">no ar · </span>
                aguardando sua mensagem<span className="animate-pulse">_</span>
              </span>
            </p>
          </div>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 font-mono text-[11px] text-mute md:mt-auto md:pt-5">
          <span>© {new Date().getFullYear()} {profile.name} · {profile.location.replace(' — ', ', ')}</span>
          <span className="hidden md:inline">Vite · React · TypeScript · Tailwind · GSAP · Lenis</span>
          <button onClick={() => scrollTo(0)} className="inline-flex items-center gap-1.5 hover:text-paper">
            voltar ao início <ArrowUp className="size-3.5" />
          </button>
        </footer>
      </div>
    </section>
  )
}
