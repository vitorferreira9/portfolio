/** Lê e normaliza as variáveis `VITE_*`. Tudo aqui é público (vai no bundle). */

function read(key: keyof ImportMetaEnv): string {
  return (import.meta.env[key] ?? '').trim()
}

function required(key: keyof ImportMetaEnv): string {
  const value = read(key)
  if (!value) throw new Error(`[env] ${key} não definido. Copie .env.example para .env e preencha.`)
  return value
}

const cacheMinutes = Number(read('VITE_API_CACHE_MINUTES') || 60)

export const env = {
  github: {
    username: required('VITE_GITHUB_USERNAME'),
  },
  discord: {
    userId: read('VITE_DISCORD_USER_ID') || null,
    username: read('VITE_DISCORD_USERNAME') || null,
  },
  linkedinUrl: read('VITE_LINKEDIN_URL') || null,
  contactEmail: read('VITE_CONTACT_EMAIL') || null,
  cacheTtlMs: (Number.isFinite(cacheMinutes) && cacheMinutes >= 0 ? cacheMinutes : 60) * 60_000,
} as const
