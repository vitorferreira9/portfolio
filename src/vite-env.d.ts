/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GITHUB_USERNAME: string
  readonly VITE_DISCORD_USER_ID?: string
  readonly VITE_DISCORD_USERNAME?: string
  readonly VITE_LINKEDIN_URL?: string
  readonly VITE_CONTACT_EMAIL?: string
  readonly VITE_API_CACHE_MINUTES?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
