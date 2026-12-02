import type { TechName } from './icons'

/** Dados extraídos do perfil público e dos repositórios de github.com/vitorferreira9. */
export const profile = {
  name: 'Vitor Ferreira',
  handle: 'vitorferreira9',
  role: 'Full Stack Developer',
  location: 'Recife — PE',
  since: 2021,
  publicRepos: 11,
  avatar: '/avatar.webp',
  github: 'https://github.com/vitorferreira9',
  linkedin: 'https://www.linkedin.com/in/vitorferreira9-dev',
  email: 'vitorferreira1.dev@gmail.com',
  discord: 'vytuvlr',
} as const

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

const gh = (repo: string) => `https://github.com/vitorferreira9/${repo}`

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
      { label: 'back-end', url: gh('backend-technical-call-system') },
      { label: 'front-end', url: gh('frontend-technical-call-system') },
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
