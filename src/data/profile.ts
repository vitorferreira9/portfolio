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

export type PreviewKind = 'callsystem' | 'marketx' | 'fastify' | 'usermgmt' | 'tmdb' | 'community'

export type Project = {
  id: string
  index: string
  name: string
  kicker: string
  description: string
  stack: TechName[]
  repos: { label: string; url: string }[]
  preview: PreviewKind
}

const gh = (repo: string) => `https://github.com/${env.github.username}/${repo}`

export const projects: Project[] = [
  {
    id: 'callsystem',
    index: 'M/01',
    name: 'Technical Call System',
    kicker: 'Full stack · API + painel',
    description:
      'Sistema de chamados técnicos: API com autenticação por papéis e um painel para abrir, acompanhar e gerenciar chamados.',
    stack: ['TypeScript', 'Express', 'Supabase', 'JWT', 'Next.js', 'Radix UI', 'TanStack'],
    repos: [
      { label: 'back-end', url: gh('technical-call-system-api') },
      { label: 'front-end', url: gh('technical-call-system-web') },
    ],
    preview: 'callsystem',
  },
  {
    id: 'marketx',
    index: 'M/02',
    name: 'MarketX',
    kicker: 'Plugin · Minecraft Paper/Spigot',
    description:
      'Marketplace para servidores Minecraft: loja por jogador, loja global, venda por dinheiro e troca item ↔ item.',
    stack: ['Spigot / Paper'],
    repos: [{ label: 'releases', url: gh('marketx-releases') }],
    preview: 'marketx',
  },
  {
    id: 'fastify',
    index: 'M/03',
    name: 'Fastify Base API',
    kicker: 'Boilerplate · back-end',
    description:
      'Base mínima em Fastify + TypeScript para começar APIs rápido, com env validado e rotas organizadas.',
    stack: ['Fastify', 'TypeScript', 'Zod'],
    repos: [{ label: 'repositório', url: gh('simple-fastify-server') }],
    preview: 'fastify',
  },
  {
    id: 'usermgmt',
    index: 'M/04',
    name: 'User Management API',
    kicker: 'API REST · autenticação',
    description:
      'API REST de usuários: cadastro, login, troca de senha e exclusão de conta.',
    stack: ['Express', 'TypeScript', 'MongoDB', 'JWT', 'Swagger'],
    repos: [{ label: 'repositório', url: gh('user-management-api') }],
    preview: 'usermgmt',
  },
  {
    id: 'tmdb',
    index: 'M/05',
    name: 'TMDb Bot',
    kicker: 'Bot · Discord',
    description:
      'Bot de Discord que busca filmes e séries na API do TMDb direto no servidor.',
    stack: ['discord.js', 'TypeScript', 'MongoDB', 'Axios'],
    repos: [{ label: 'repositório', url: gh('TMDb-bot-discord') }],
    preview: 'tmdb',
  },
  {
    id: 'community',
    index: 'M/06',
    name: 'Bot Server Community',
    kicker: 'Bot · Discord',
    description:
      'Sistemas para servidores de Discord: boas-vindas, autorole e verificação com captcha.',
    stack: ['discord.js', 'JavaScript', 'SQLite'],
    repos: [{ label: 'repositório', url: gh('bot-server-community') }],
    preview: 'community',
  },
]
