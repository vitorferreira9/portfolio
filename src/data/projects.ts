import generatedJson from './projects.generated.json'
import type { TechName } from './icons'

/**
 * Projetos exibidos na seção "Projetos".
 *
 * A LISTA vem do GitHub (fixados no perfil, ou os mais populares), gerada no
 * build por scripts/fetch-projects.ts. Os TEXTOS e previews feitos à mão ficam
 * em `overrides`, ligados pelo nome do repositório: o que não tem override usa
 * a descrição, linguagens e tópicos do próprio repo e um preview genérico.
 */

/** Formato escrito por scripts/fetch-projects.ts (tipado à mão: o JSON muda a cada build). */
export type RepoData = {
  repo: string
  description: string | null
  url: string
  homepage: string | null
  stars: number
  pushedAt: string
  language: string | null
  languages: string[]
  topics: string[]
}

const generated = generatedJson as {
  source: 'pinned' | 'popular' | 'popular-rest'
  username: string
  generatedAt: string
  repos: RepoData[]
}

export type PreviewKind = 'callsystem' | 'marketx' | 'fastify' | 'usermgmt' | 'tmdb' | 'community' | 'generic'

export type Project = {
  id: string
  index: string
  name: string
  kicker: string
  description: string
  stack: TechName[]
  links: { label: string; url: string; kind: 'github' | 'site' }[]
  preview: PreviewKind
  repo: RepoData
}

type Override = {
  id: string
  name: string
  kicker: string
  description: string
  stack: TechName[]
  preview: PreviewKind
  /** Rótulo do link do repo principal. */
  label?: string
  /** Outros repos que fazem parte do mesmo projeto (viram links no mesmo card). */
  merge?: { repo: string; label: string }[]
}

const overrides: Record<string, Override> = {
  'technical-call-system-api': {
    id: 'callsystem',
    name: 'Technical Call System',
    kicker: 'Full stack · API + painel',
    description:
      'Sistema de chamados técnicos: API com autenticação por papéis e um painel para abrir, acompanhar e gerenciar chamados.',
    stack: ['TypeScript', 'Express', 'Supabase', 'JWT', 'Next.js', 'Radix UI', 'TanStack'],
    preview: 'callsystem',
    label: 'back-end',
    merge: [{ repo: 'technical-call-system-web', label: 'front-end' }],
  },
  'marketx-releases': {
    id: 'marketx',
    name: 'MarketX',
    kicker: 'Plugin · Minecraft Paper/Spigot',
    description: 'Marketplace para servidores Minecraft: loja por jogador, loja global, venda por dinheiro e troca item ↔ item.',
    stack: ['Spigot / Paper'],
    preview: 'marketx',
    label: 'releases',
  },
  'simple-fastify-server': {
    id: 'fastify',
    name: 'Fastify Base API',
    kicker: 'Boilerplate · back-end',
    description: 'Base mínima em Fastify + TypeScript para começar APIs rápido, com env validado e rotas organizadas.',
    stack: ['Fastify', 'TypeScript', 'Zod'],
    preview: 'fastify',
  },
  'user-management-api': {
    id: 'usermgmt',
    name: 'User Management API',
    kicker: 'API REST · autenticação',
    description: 'API REST de usuários: cadastro, login, troca de senha e exclusão de conta.',
    stack: ['Express', 'TypeScript', 'MongoDB', 'JWT', 'Swagger'],
    preview: 'usermgmt',
  },
  'TMDb-bot-discord': {
    id: 'tmdb',
    name: 'TMDb Bot',
    kicker: 'Bot · Discord',
    description: 'Bot de Discord que busca filmes e séries na API do TMDb direto no servidor.',
    stack: ['discord.js', 'TypeScript', 'MongoDB', 'Axios'],
    preview: 'tmdb',
  },
  'bot-server-community': {
    id: 'community',
    name: 'Bot Server Community',
    kicker: 'Bot · Discord',
    description: 'Sistemas para servidores de Discord: boas-vindas, autorole e verificação com captcha.',
    stack: ['discord.js', 'JavaScript', 'SQLite'],
    preview: 'community',
  },
  'discord-bot-base': {
    id: 'discord-bot-base',
    name: 'Discord Bot Base',
    kicker: 'Boilerplate · Discord',
    description:
      'Base de bot de Discord em TypeScript: uma ou várias instâncias via .env, MongoDB opcional e comandos e eventos carregados automaticamente.',
    stack: ['discord.js', 'TypeScript', 'MongoDB'],
    preview: 'generic',
  },
  portfolio: {
    id: 'portfolio',
    name: 'Este portfólio',
    kicker: 'Front-end · animação',
    description: 'Portfólio que se monta enquanto você rola: agentes animados e uma vista explodida em 3D feita só com CSS.',
    stack: ['React', 'TypeScript', 'Tailwind'],
    preview: 'generic',
  },
}

/** Tópicos e linguagens do GitHub -> ícones disponíveis em data/icons.ts. */
const techAliases: Record<string, TechName> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  python: 'Python',
  nodejs: 'Node.js',
  node: 'Node.js',
  express: 'Express',
  fastify: 'Fastify',
  zod: 'Zod',
  jwt: 'JWT',
  swagger: 'Swagger',
  postgresql: 'PostgreSQL',
  postgres: 'PostgreSQL',
  supabase: 'Supabase',
  mongodb: 'MongoDB',
  mongoose: 'MongoDB',
  sqlite: 'SQLite',
  react: 'React',
  nextjs: 'Next.js',
  tailwindcss: 'Tailwind',
  'discord-js': 'discord.js',
  discordjs: 'discord.js',
  docker: 'Docker',
  axios: 'Axios',
}

function stackFrom(repo: RepoData): TechName[] {
  const names = [...repo.topics, ...repo.languages].map((t) => techAliases[t.toLowerCase().replace(/[.\s]/g, '')])
  return [...new Set(names.filter((n): n is TechName => Boolean(n)))].slice(0, 7)
}

/** "user-management-api" -> "User Management Api" */
const titleFrom = (repo: string) => repo.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

/** Repo -> repo principal, para cards que juntam vários repositórios. */
const mergedInto = new Map(
  Object.entries(overrides).flatMap(([main, o]) => (o.merge ?? []).map((m) => [m.repo, main] as const)),
)

const byName = new Map(generated.repos.map((r) => [r.repo, r]))
const ghUrl = (repo: string) => `https://github.com/${generated.username}/${repo}`

function buildProjects(): Project[] {
  const seen = new Set<string>()
  const list: Project[] = []

  for (const raw of generated.repos) {
    const mainName = mergedInto.get(raw.repo) ?? raw.repo
    if (seen.has(mainName)) continue
    seen.add(mainName)

    const repo = byName.get(mainName) ?? raw
    const o = overrides[mainName]
    const links: Project['links'] = [{ label: o?.label ?? 'repositório', url: repo.url || ghUrl(mainName), kind: 'github' }]
    for (const m of o?.merge ?? []) links.push({ label: m.label, url: byName.get(m.repo)?.url ?? ghUrl(m.repo), kind: 'github' })
    if (repo.homepage) links.push({ label: 'ver online', url: repo.homepage, kind: 'site' })

    list.push({
      id: o?.id ?? mainName.toLowerCase(),
      index: `M/${String(list.length + 1).padStart(2, '0')}`,
      name: o?.name ?? titleFrom(mainName),
      kicker: o?.kicker ?? ([repo.language, repo.topics[0]?.replace(/-/g, ' ')].filter(Boolean).join(' · ') || 'Repositório'),
      description: o?.description ?? repo.description ?? 'Sem descrição no repositório.',
      stack: o?.stack ?? stackFrom(repo),
      links,
      preview: o?.preview ?? 'generic',
      repo,
    })
  }
  return list
}

export const projects = buildProjects()
export const projectsSource = generated.source
