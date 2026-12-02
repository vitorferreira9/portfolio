import { iconColor, techIcons, type TechName } from '../data/icons'

export function TechIcon({ name, size = 20 }: { name: TechName; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={name} fill={iconColor(name)}>
      <path d={techIcons[name].path} />
    </svg>
  )
}
