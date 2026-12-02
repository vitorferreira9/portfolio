const STORAGE_KEY = 'motion'

export type MotionChoice = 'on' | 'off'

function readChoice(): MotionChoice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'on' || value === 'off' ? value : null
  } catch {
    return null
  }
}

export const motionChoice = readChoice()
export const systemPrefersReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * A escolha salva do visitante vence a preferência do sistema. A mesma regra
 * roda inline no index.html para aplicar `html.motion` antes do primeiro paint.
 */
export const motionEnabled = motionChoice ? motionChoice === 'on' : !systemPrefersReduce

document.documentElement.classList.toggle('motion', motionEnabled)

export function setMotion(choice: MotionChoice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // sem storage: a escolha vale só para este carregamento
  }
  if ((choice === 'on') !== motionEnabled) location.reload()
}

const NEVER = '(max-width: 0px)'
const motionQuery = motionEnabled ? '(min-width: 0px)' : NEVER

/** Media queries para gsap.matchMedia, já condicionadas à preferência de movimento. */
export const MQ = {
  desktop: `(min-width: 900px) and ${motionQuery}`,
  mobile: `(max-width: 899px) and ${motionQuery}`,
  wide: `(min-width: 1024px) and ${motionQuery}`,
  motion: motionQuery,
} as const
