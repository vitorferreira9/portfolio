/**
 * Coreografia dos agentes: traduz "vá até", "arraste" e "ligue A a B" em tweens
 * de uma timeline. Posições usam offsets (ignoram transforms) e são reavaliadas
 * a cada refresh do ScrollTrigger.
 */

type Root = HTMLElement

export type Anchor = {
  /** elemento ou seletor dentro da cena */
  el?: Element | string
  /** posição relativa ao elemento: 0 = esquerda/topo, 1 = direita/base */
  ax?: number
  ay?: number
  /** sem elemento: fração da cena */
  fx?: number
  fy?: number
  dx?: number
  dy?: number
}

const q = (root: Root, el: Element | string) =>
  (typeof el === 'string' ? root.querySelector(el) : el) as HTMLElement | null

export function relPos(el: HTMLElement, root: Root) {
  let x = 0
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== root) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x, y }
}

export function point(root: Root, a: Anchor) {
  if (a.el) {
    const el = q(root, a.el)
    if (el) {
      const p = relPos(el, root)
      return {
        x: p.x + el.offsetWidth * (a.ax ?? 0) + (a.dx ?? 0),
        y: p.y + el.offsetHeight * (a.ay ?? 0) + (a.dy ?? 0),
      }
    }
  }
  return { x: root.offsetWidth * (a.fx ?? 0) + (a.dx ?? 0), y: root.offsetHeight * (a.fy ?? 0) + (a.dy ?? 0) }
}

export function agentEl(root: Root, name: string) {
  return root.querySelector<HTMLElement>(`[data-agent="${name}"]`)!
}

export function move(tl: gsap.core.Timeline, root: Root, name: string, to: Anchor, at: number | string, duration = 1, ease = 'power2.inOut') {
  tl.to(agentEl(root, name), { x: () => point(root, to).x, y: () => point(root, to).y, duration, ease }, at)
}

export function enter(tl: gsap.core.Timeline, root: Root, name: string, from: Anchor, at: number | string, duration = 0.3) {
  const el = agentEl(root, name)
  tl.fromTo(
    el,
    { x: () => point(root, from).x, y: () => point(root, from).y, opacity: 0, scale: 0.6 },
    { opacity: 1, scale: 1, duration, ease: 'back.out(2)', immediateRender: false },
    at,
  )
}

export function leave(tl: gsap.core.Timeline, root: Root, name: string, at: number | string, duration = 0.3) {
  tl.to(agentEl(root, name), { opacity: 0, scale: 0.6, duration }, at)
}

export function say(tl: gsap.core.Timeline, root: Root, name: string, index: number, at: number | string) {
  const tasks = agentEl(root, name).querySelectorAll('[data-task]')
  tl.to(tasks, { opacity: (i) => (i === index ? 1 : 0), duration: 0.15, ease: 'none' }, at)
}

/** Agente e elemento partem de um deslocamento e chegam juntos; `grab` é onde o cursor segura. */
export function drag(
  tl: gsap.core.Timeline,
  root: Root,
  name: string,
  target: Element | string,
  offset: { dx: number; dy: number; rotate?: number },
  at: number | string,
  duration = 1,
  grab: { ax: number; ay: number } = { ax: 0.12, ay: 0.12 },
) {
  const el = q(root, target)
  if (!el) return
  const end = () => point(root, { el, ...grab })
  tl.fromTo(
    agentEl(root, name),
    { x: () => end().x + offset.dx, y: () => end().y + offset.dy },
    { x: () => end().x, y: () => end().y, duration, ease: 'power3.inOut', immediateRender: false },
    at,
  ).fromTo(
    el,
    { x: offset.dx, y: offset.dy, rotation: offset.rotate ?? 0, opacity: 0 },
    { x: 0, y: 0, rotation: 0, opacity: 1, duration, ease: 'power3.inOut', immediateRender: false },
    at,
  )
  tl.fromTo(el, { scale: 1.03 }, { scale: 1, duration: 0.25, ease: 'power2.out', immediateRender: false }, `>-0.05`)
}

function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const horizontal = Math.abs(dx) >= Math.abs(dy)
  const c1 = horizontal ? { x: a.x + dx * 0.5, y: a.y } : { x: a.x, y: a.y + dy * 0.5 }
  const c2 = horizontal ? { x: b.x - dx * 0.5, y: b.y } : { x: b.x, y: b.y - dy * 0.5 }
  return { d: `M${a.x},${a.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${b.x},${b.y}`, c2 }
}

function head(b: { x: number; y: number }, c2: { x: number; y: number }) {
  const ang = Math.atan2(b.y - c2.y, b.x - c2.x)
  const len = 9
  const s = 0.5
  const p1 = { x: b.x - Math.cos(ang - s) * len, y: b.y - Math.sin(ang - s) * len }
  const p2 = { x: b.x - Math.cos(ang + s) * len, y: b.y - Math.sin(ang + s) * len }
  return `M${p1.x},${p1.y} L${b.x},${b.y} L${p2.x},${p2.y}`
}

/** Desenha a seta `id` de A até B; com `by`, esse agente acompanha a ponta. */
export function connect(
  tl: gsap.core.Timeline,
  root: Root,
  id: string,
  from: Anchor,
  to: Anchor,
  at: number | string,
  duration = 0.8,
  by?: string,
) {
  const group = root.querySelector(`[data-arrow-group="${id}"]`)
  const path = root.querySelector(`[data-arrow="${id}"]`)
  const tip = root.querySelector(`[data-arrowhead="${id}"]`)
  if (!group || !path || !tip) return
  const geo = () => {
    const a = point(root, from)
    const b = point(root, to)
    return { a, b, ...curve(a, b) }
  }
  tl.set(group, { opacity: 1 }, at)
    .fromTo(path, { attr: { d: () => geo().d } }, { attr: { d: () => geo().d }, duration: 0.001, immediateRender: false }, at)
    .fromTo(tip, { attr: { d: () => head(geo().b, geo().c2) } }, { attr: { d: () => head(geo().b, geo().c2) }, duration: 0.001, immediateRender: false }, at)
    .fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration, ease: 'power1.inOut', immediateRender: false }, at)
    .fromTo(tip, { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, `>-0.05`)
  if (by) {
    tl.fromTo(
      agentEl(root, by),
      { x: () => geo().a.x, y: () => geo().a.y },
      { x: () => geo().b.x, y: () => geo().b.y, duration, ease: 'power1.inOut', immediateRender: false },
      at,
    )
  }
}
