import { env } from '../config/env'
import { ApiService } from './api.service'

/** Resposta do Lanyard (https://github.com/Phineas/lanyard), só o que é usado. */
type LanyardDto = {
  success: boolean
  data: {
    discord_status: DiscordStatus
    discord_user: {
      id: string
      username: string
      global_name: string | null
      avatar: string | null
    }
  }
}

export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline'

export type DiscordPresence = {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
  status: DiscordStatus
}

const api = new ApiService('https://api.lanyard.rest/v1')

export const discordService = {
  isConfigured: Boolean(env.discord.userId),

  /** Presença ao vivo: sem cache longo, o status muda toda hora. */
  async getPresence(signal?: AbortSignal): Promise<DiscordPresence> {
    if (!env.discord.userId) throw new Error('VITE_DISCORD_USER_ID não definido')
    const { data } = await api.get<LanyardDto>(`/users/${env.discord.userId}`, { signal, cacheTtlMs: 60_000 })
    const u = data.discord_user
    return {
      id: u.id,
      username: u.username,
      displayName: u.global_name ?? u.username,
      avatarUrl: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=128` : null,
      status: data.discord_status,
    }
  },
}
