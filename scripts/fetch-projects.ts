/**
 * Gera src/data/projects.generated.json na hora do build.
 *
 * Ordem: repositórios fixados no perfil (GraphQL, precisa de GITHUB_TOKEN)
 * -> se não houver fixados, os mais populares -> sem token, REST pública por estrelas.
 * Se tudo falhar, mantém o JSON que já existe para o build nunca quebrar.
 *
 * O token fica só aqui (Node, sem prefixo VITE_) e nunca vai para o bundle.
 * Rodar: pnpm projects
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const OUT = resolve(import.meta.dirname, '../src/data/projects.generated.json')
const LIMIT = 6

const username = process.env.VITE_GITHUB_USERNAME?.trim()
const token = process.env.GITHUB_TOKEN?.trim()

type Repo = {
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

type Output = { source: 'pinned' | 'popular' | 'popular-rest'; username: string; generatedAt: string; repos: Repo[] }

const REPO_FIELDS = `
  name description url homepageUrl stargazerCount pushedAt isFork isArchived
  primaryLanguage { name }
  languages(first: 6, orderBy: { field: SIZE, direction: DESC }) { nodes { name } }
  repositoryTopics(first: 12) { nodes { topic { name } } }
`

type GqlRepo = {
  name: string
  description: string | null
  url: string
  homepageUrl: string | null
  stargazerCount: number
  pushedAt: string
  isFork: boolean
  isArchived: boolean
  primaryLanguage: { name: string } | null
  languages: { nodes: { name: string }[] }
  repositoryTopics: { nodes: { topic: { name: string } }[] }
}

const fromGql = (r: GqlRepo): Repo => ({
  repo: r.name,
  description: r.description,
  url: r.url,
  homepage: r.homepageUrl || null,
  stars: r.stargazerCount,
  pushedAt: r.pushedAt,
  language: r.primaryLanguage?.name ?? null,
  languages: r.languages.nodes.map((n) => n.name),
  topics: r.repositoryTopics.nodes.map((n) => n.topic.name),
})

async function graphql<T>(query: string): Promise<T> {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-build' },
    body: JSON.stringify({ query, variables: { login: username } }),
  })
  const body = (await res.json()) as { data?: T; errors?: { message: string }[]; message?: string }
  if (!res.ok || body.errors || !body.data) {
    throw new Error(body.errors?.map((e) => e.message).join('; ') ?? body.message ?? `HTTP ${res.status}`)
  }
  return body.data
}

async function fromToken(): Promise<Output> {
  type Data = {
    user: {
      pinnedItems: { nodes: GqlRepo[] }
      repositories: { nodes: GqlRepo[] }
    }
  }
  const data = await graphql<Data>(`
    query($login: String!) {
      user(login: $login) {
        pinnedItems(first: ${LIMIT}, types: REPOSITORY) { nodes { ... on Repository { ${REPO_FIELDS} } } }
        repositories(first: 30, ownerAffiliations: OWNER, privacy: PUBLIC, orderBy: { field: STARGAZERS, direction: DESC }) {
          nodes { ${REPO_FIELDS} }
        }
      }
    }
  `)
  const pinned = data.user.pinnedItems.nodes.map(fromGql)
  if (pinned.length) return output('pinned', pinned)

  const popular = data.user.repositories.nodes.filter((r) => !r.isFork && !r.isArchived && isProject(r.name)).map(fromGql)
  return output('popular', byPopularity(popular).slice(0, LIMIT))
}

async function fromRest(): Promise<Output> {
  type RestRepo = {
    name: string
    description: string | null
    html_url: string
    homepage: string | null
    stargazers_count: number
    pushed_at: string
    language: string | null
    topics?: string[]
    fork: boolean
    archived: boolean
  }
  const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&type=owner`, {
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-build' },
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const repos = ((await res.json()) as RestRepo[])
    .filter((r) => !r.fork && !r.archived && isProject(r.name))
    .map<Repo>((r) => ({
      repo: r.name,
      description: r.description,
      url: r.html_url,
      homepage: r.homepage || null,
      stars: r.stargazers_count,
      pushedAt: r.pushed_at,
      language: r.language,
      languages: r.language ? [r.language] : [],
      topics: r.topics ?? [],
    }))
  return output('popular-rest', byPopularity(repos).slice(0, LIMIT))
}

/** O repo com o nome do usuário é o README do perfil, não um projeto. */
const isProject = (name: string) => name.toLowerCase() !== username!.toLowerCase()

/** Estrelas primeiro; no empate (comum em contas pessoais), o push mais recente. */
const byPopularity = (repos: Repo[]) =>
  [...repos].sort((a, b) => b.stars - a.stars || Date.parse(b.pushedAt) - Date.parse(a.pushedAt))

const output = (source: Output['source'], repos: Repo[]): Output => ({
  source,
  username: username!,
  generatedAt: new Date().toISOString(),
  repos,
})

async function main() {
  if (!username) throw new Error('VITE_GITHUB_USERNAME não definido (.env)')
  if (!token) console.warn('[projects] GITHUB_TOKEN ausente: sem fixados, usando REST pública por estrelas')

  const result = token ? await fromToken() : await fromRest()
  writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n')
  console.log(`[projects] ${result.repos.length} repos (${result.source}): ${result.repos.map((r) => r.repo).join(', ')}`)
}

main().catch((err: Error) => {
  if (existsSync(OUT) && readFileSync(OUT, 'utf8').trim()) {
    console.warn(`[projects] falhou (${err.message}); mantendo o JSON atual`)
    return
  }
  console.error(`[projects] falhou e não há JSON anterior: ${err.message}`)
  process.exit(1)
})
