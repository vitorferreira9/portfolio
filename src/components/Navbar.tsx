import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { gsap, MQ, ScrollTrigger, useGSAP } from '../lib/gsap'
import { useLenis, useScrollTo } from '../lib/smooth-scroll'
import { chapterIndex, chapters, profile, type ChapterId } from '../data/profile'
import { MotionNotice, MotionToggle } from './MotionControls'

/** Foto com anel que enche conforme o progresso de scroll da página. */
function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Voltar ao início"
      className="group flex items-center gap-3 rounded-full border border-line/80 bg-ink/70 p-1 backdrop-blur-xl transition-colors hover:border-violet/60 sm:pr-5"
    >
      <span className="relative grid size-10 shrink-0 place-items-center">
        <AvatarRing />
        <img
          src={profile.avatar}
          alt=""
          width={32}
          height={32}
          className="size-8 rounded-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </span>
      <span className="hidden text-left leading-tight sm:block">
        <span className="block text-sm font-semibold tracking-tight">{profile.name}</span>
        <span className="hidden font-mono text-[10px] text-mute xl:block">
          {profile.role} · {profile.location}
        </span>
      </span>
    </button>
  )
}

function AvatarRing() {
  return (
    <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
      <defs>
        <linearGradient id="logo-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-violet)" />
          <stop offset="1" stopColor="var(--color-lime)" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="none" stroke="var(--color-line)" strokeWidth="2" />
      <circle
        data-ring
        cx="20"
        cy="20"
        r="18"
        fill="none"
        stroke="url(#logo-ring)"
        strokeWidth="2"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
      />
    </svg>
  )
}

/**
 * Destino de um capítulo: se a cena é fixada e marcou o label `built`, vai direto
 * ao ponto em que ela já está montada; senão, à âncora da seção.
 */
function chapterTarget(id: ChapterId): string | number {
  const trigger = ScrollTrigger.getById(id)
  const timeline = trigger?.animation as gsap.core.Timeline | undefined
  return trigger && timeline?.labels.built !== undefined ? trigger.labelToScroll('built') : `#${id}`
}

function useActiveIndicator(active: ChapterId) {
  const listRef = useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const update = () => {
      const item = listRef.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`)
      if (item) setIndicator({ left: item.offsetLeft, width: item.offsetWidth })
    }
    update()
    document.fonts?.ready.then(update)
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [active])

  return { listRef, indicator }
}

export function Navbar({ active }: { active: ChapterId }) {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const { listRef, indicator } = useActiveIndicator(active)
  const scrollTo = useScrollTo()
  const lenis = useLenis()

  useEffect(() => {
    if (open) lenis?.stop()
    else lenis?.start()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, lenis])

  useGSAP(
    () => {
      gsap.to('[data-ring]', {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 0, end: 'max', scrub: 0.3 },
      })
      gsap.matchMedia().add(MQ.motion, () => {
        gsap.fromTo('[data-nav-in]', { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, delay: 0.8, ease: 'expo.out' })
      })
    },
    { scope: ref },
  )

  useGSAP(
    () => {
      if (!open) return
      gsap.fromTo('[data-sheet]', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.out' })
      gsap.fromTo('[data-sheet-item]', { yPercent: 100 }, { yPercent: 0, duration: 0.6, stagger: 0.05, delay: 0.1, ease: 'expo.out' })
    },
    { scope: ref, dependencies: [open] },
  )

  const go = (id: ChapterId) => {
    setOpen(false)
    scrollTo(chapterTarget(id))
  }

  return (
    <header ref={ref} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-5" aria-label="Navegação principal">
      <div className="relative mx-auto flex max-w-[1500px] items-center justify-between gap-3">
        <div data-nav-in>
          <Brand onClick={() => scrollTo(0)} />
        </div>

        <nav
          data-nav-in
          aria-label="Capítulos"
          className="absolute left-1/2 hidden -translate-x-1/2 rounded-full border border-line/80 bg-ink/70 p-1 backdrop-blur-xl lg:block"
        >
          <div ref={listRef} className="relative flex">
            <span
              aria-hidden
              className="absolute inset-y-0 rounded-full bg-paper transition-[left,width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={indicator}
            />
            {chapters.map((c, i) => {
              const on = c.id === active
              return (
                <button
                  key={c.id}
                  data-nav={c.id}
                  onClick={() => go(c.id)}
                  aria-current={on ? 'step' : undefined}
                  className={`relative z-10 rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${
                    on ? 'text-ink' : 'text-paper/60 hover:text-paper'
                  }`}
                >
                  <span className={`mr-1.5 font-mono text-[10px] ${on ? 'text-violet' : 'text-mute'}`}>{chapterIndex(i)}</span>
                  {c.label}
                </button>
              )
            })}
          </div>
        </nav>

        <div data-nav-in className="flex items-center gap-2">
          <div className="hidden lg:block">
            <MotionToggle />
          </div>
          <button
            onClick={() => go('contato')}
            className="group hidden items-center gap-1.5 rounded-full bg-paper px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-violet-2 sm:inline-flex"
          >
            Contato <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            className="grid size-11 place-items-center rounded-full border border-line/80 bg-ink/70 backdrop-blur-xl lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-mobile"
          data-sheet
          className="fixed inset-0 -z-10 flex flex-col justify-end bg-ink/95 px-6 pb-10 pt-24 backdrop-blur-xl lg:hidden"
        >
          <ul className="space-y-1">
            {chapters.map((c, i) => (
              <li key={c.id} className="overflow-hidden">
                <button
                  data-sheet-item
                  onClick={() => go(c.id)}
                  className="flex w-full items-baseline gap-4 py-1 text-left text-5xl font-extrabold tracking-[-0.04em]"
                >
                  <span className="font-mono text-xs text-violet">{chapterIndex(i)}</span>
                  <span className={c.id === active ? 'text-violet-2' : ''}>{c.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <MotionToggle showLabel />
          </div>
        </div>
      )}

      <MotionNotice />
    </header>
  )
}
