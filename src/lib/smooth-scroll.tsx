import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { motionEnabled } from './motion'

const LenisContext = createContext<Lenis | null>(null)

/** Lenis dirigido pelo ticker do GSAP: um único loop para scroll e ScrollTrigger. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)

  useEffect(() => {
    if (!motionEnabled) return

    const instance = new Lenis({ duration: 1.15, wheelMultiplier: 0.95 })
    const tick = (time: number) => instance.raf(time * 1000)
    instance.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}

export function useLenis() {
  return useContext(LenisContext)
}

export function useScrollTo() {
  const lenis = useLenis()
  return (target: string | number) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6 })
    else if (typeof target === 'number') window.scrollTo({ top: target })
    else document.querySelector(target)?.scrollIntoView()
  }
}
