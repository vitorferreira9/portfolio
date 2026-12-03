import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { ScrollTrigger } from '../lib/gsap'
import { fallbackProfile, type Profile } from '../data/profile'
import { githubService, topLanguage } from '../services/github.service'
import { discordService } from '../services/discord.service'

type ProfileState = { profile: Profile; status: 'loading' | 'ready' | 'partial' }

const ProfileContext = createContext<ProfileState>({ profile: fallbackProfile, status: 'loading' })

/**
 * Busca GitHub e Discord uma vez e distribui para as seções. Começa com o
 * fallback para não piscar, e cada fonte que falhar mantém o valor anterior.
 */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProfileState>({ profile: fallbackProfile, status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    Promise.allSettled([
      githubService.getUser(signal),
      githubService.getRepos(signal),
      discordService.isConfigured ? discordService.getPresence(signal) : Promise.reject(new Error('discord off')),
    ]).then(([user, repos, discord]) => {
      if (signal.aborted) return
      const next: Profile = { ...fallbackProfile }

      if (user.status === 'fulfilled') {
        const u = user.value
        next.name = u.name
        next.handle = u.login
        next.github = u.url
        next.avatar = `${u.avatarUrl}&s=400`
        next.publicRepos = u.publicRepos
        next.since = u.since
      }
      if (repos.status === 'fulfilled') next.mainLanguage = topLanguage(repos.value) ?? next.mainLanguage
      if (discord.status === 'fulfilled') {
        next.discord = discord.value.username
        next.discordStatus = discord.value.status
      }

      const failed = [user, repos].filter((r) => r.status === 'rejected')
      if (import.meta.env.DEV) failed.forEach((r) => console.warn('[profile]', (r as PromiseRejectedResult).reason))

      setState({ profile: next, status: failed.length ? 'partial' : 'ready' })
      // textos mudaram de largura: as cenas fixadas precisam medir de novo
      requestAnimationFrame(() => ScrollTrigger.refresh())
    })

    return () => controller.abort()
  }, [])

  return <ProfileContext.Provider value={state}>{children}</ProfileContext.Provider>
}

export const useProfile = () => useContext(ProfileContext).profile
export const useProfileStatus = () => useContext(ProfileContext).status
