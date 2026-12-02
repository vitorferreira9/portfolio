import {
  siTypescript,
  siJavascript,
  siPython,
  siNodedotjs,
  siExpress,
  siFastify,
  siZod,
  siJsonwebtokens,
  siSwagger,
  siPostgresql,
  siSupabase,
  siMongodb,
  siSqlite,
  siReact,
  siNextdotjs,
  siTailwindcss,
  siRadixui,
  siDiscorddotjs,
  siSpigotmc,
  siDocker,
  siGit,
  siAxios,
  siTanstack,
  type SimpleIcon,
} from 'simple-icons'

export const techIcons = {
  TypeScript: siTypescript,
  JavaScript: siJavascript,
  Python: siPython,
  'Node.js': siNodedotjs,
  Express: siExpress,
  Fastify: siFastify,
  Zod: siZod,
  JWT: siJsonwebtokens,
  Swagger: siSwagger,
  PostgreSQL: siPostgresql,
  Supabase: siSupabase,
  MongoDB: siMongodb,
  SQLite: siSqlite,
  React: siReact,
  'Next.js': siNextdotjs,
  Tailwind: siTailwindcss,
  'Radix UI': siRadixui,
  'discord.js': siDiscorddotjs,
  'Spigot / Paper': siSpigotmc,
  Docker: siDocker,
  Git: siGit,
  Axios: siAxios,
  TanStack: siTanstack,
} satisfies Record<string, SimpleIcon>

export type TechName = keyof typeof techIcons

/** Marcas escuras demais para o fundo usam a cor do texto. */
export function iconColor(name: TechName) {
  const hex = techIcons[name].hex
  const n = parseInt(hex, 16)
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum < 0.28 ? '#f2efe8' : `#${hex}`
}
