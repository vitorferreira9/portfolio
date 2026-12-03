import type { TechName } from './icons'
import type { DiscordStatus } from '../services/discord.service'
import { env } from '../config/env'

/**
 * Perfil exibido no site. Os campos marcados como "API" são sobrescritos em
 * tempo de execução (ver src/context/ProfileContext.tsx); os valores aqui são
 * só o primeiro paint e o fallback se a API falhar. O resto é texto editorial.
 */
export type Profile = {
  name: string // API GitHub
  handle: string // .env
  role: string
  headline: string
  focus: string
  specialties: readonly string[]
  location: string
  since: number // API GitHub
  publicRepos: number // API GitHub
  mainLanguage: string // API GitHub (linguagem mais usada nos repos)
  avatar: string // API GitHub
  github: string // API GitHub
  linkedin: string | null // .env
  email: string | null // .env
  discord: string | null // API Lanyard, fallback .env
  discordStatus: DiscordStatus | null // API Lanyard
}

export const fallbackProfile: Profile = {
  name: 'Vitor Ferreira',
  handle: env.github.username,
  role: 'Full Stack Developer',
  headline: 'Desenvolvedor Full Stack',
  focus: 'Back-end com Node.js e TypeScript',
  specialties: ['APIs REST', 'React', 'Next.js', 'PostgreSQL'],
  location: 'Recife — PE',
  since: 2021,
  publicRepos: 12,
  mainLanguage: 'TypeScript',
  avatar: '/avatar.webp',
  github: `https://github.com/${env.github.username}`,
  linkedin: env.linkedinUrl,
  email: env.contactEmail,
  discord: env.discord.username,
  discordStatus: null,
}

/** Capítulos da página; o id é também a âncora da seção. */
export type ChapterId = 'inicio' | 'sobre' | 'stack' | 'projetos' | 'contato'

export const chapters: { id: ChapterId; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'sobre', label: 'Sobre' },
  { id: 'stack', label: 'Stack' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'contato', label: 'Contato' },
]

export const chapterIndex = (i: number) => String(i).padStart(2, '0')

export type ClusterId = 'lang' | 'back' | 'data' | 'front' | 'bots' | 'ops'

export const clusters: { id: ClusterId; label: string; hint: string }[] = [
  { id: 'lang', label: 'Linguagens', hint: 'base de tudo' },
  { id: 'back', label: 'Back-end', hint: 'APIs & serviços' },
  { id: 'data', label: 'Dados', hint: 'persistência' },
  { id: 'front', label: 'Front-end', hint: 'interfaces' },
  { id: 'bots', label: 'Bots & Plugins', hint: 'comunidades' },
  { id: 'ops', label: 'Ops', hint: 'fluxo & entrega' },
]

export type Tech = { name: TechName; cluster: ClusterId }

export const techs: Tech[] = [
  { name: 'TypeScript', cluster: 'lang' },
  { name: 'JavaScript', cluster: 'lang' },
  { name: 'Python', cluster: 'lang' },
  { name: 'Node.js', cluster: 'back' },
  { name: 'Express', cluster: 'back' },
  { name: 'Fastify', cluster: 'back' },
  { name: 'Zod', cluster: 'back' },
  { name: 'JWT', cluster: 'back' },
  { name: 'Swagger', cluster: 'back' },
  { name: 'PostgreSQL', cluster: 'data' },
  { name: 'Supabase', cluster: 'data' },
  { name: 'MongoDB', cluster: 'data' },
  { name: 'SQLite', cluster: 'data' },
  { name: 'React', cluster: 'front' },
  { name: 'Next.js', cluster: 'front' },
  { name: 'Tailwind', cluster: 'front' },
  { name: 'Radix UI', cluster: 'front' },
  { name: 'discord.js', cluster: 'bots' },
  { name: 'Spigot / Paper', cluster: 'bots' },
  { name: 'Docker', cluster: 'ops' },
  { name: 'Git', cluster: 'ops' },
]
