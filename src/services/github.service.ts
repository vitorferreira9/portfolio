import { env } from '../config/env'
import { ApiService } from './api.service'

/** Só os campos usados da API pública do GitHub. */
type GithubUserDto = {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  location: string | null
  public_repos: number
  followers: number
  created_at: string
}

type GithubRepoDto = {
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  fork: boolean
  archived: boolean
  pushed_at: string
}

export type GithubUser = {
  login: string
  name: string
  avatarUrl: string
  url: string
  bio: string | null
  location: string | null
  publicRepos: number
  followers: number
  since: number
}

export type GithubRepo = {
  name: string
  url: string
  description: string | null
  language: string | null
  stars: number
  pushedAt: string
}

const api = new ApiService('https://api.github.com', {
  headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
})

const user = encodeURIComponent(env.github.username)

export const githubService = {
  async getUser(signal?: AbortSignal): Promise<GithubUser> {
    const u = await api.get<GithubUserDto>(`/users/${user}`, { signal })
    return {
      login: u.login,
      name: u.name ?? u.login,
      avatarUrl: u.avatar_url,
      url: u.html_url,
      bio: u.bio,
      location: u.location,
      publicRepos: u.public_repos,
      followers: u.followers,
      since: new Date(u.created_at).getFullYear(),
    }
  },

  /** Repositórios próprios (sem forks nem arquivados), mais recentes primeiro. */
  async getRepos(signal?: AbortSignal): Promise<GithubRepo[]> {
    const repos = await api.get<GithubRepoDto[]>(`/users/${user}/repos?per_page=100&sort=pushed`, { signal })
    return repos
      .filter((r) => !r.fork && !r.archived)
      .map((r) => ({
        name: r.name,
        url: r.html_url,
        description: r.description,
        language: r.language,
        stars: r.stargazers_count,
        pushedAt: r.pushed_at,
      }))
  },
}

/** Linguagem que mais aparece nos repositórios. */
export function topLanguage(repos: GithubRepo[]): string | null {
  const count = new Map<string, number>()
  for (const r of repos) if (r.language) count.set(r.language, (count.get(r.language) ?? 0) + 1)
  return [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}
