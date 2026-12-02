import type { ReactNode } from 'react'

export function WindowChrome({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex h-10 shrink-0 items-center gap-3 border-b border-line px-4 font-mono text-[11px] text-mute">
      <span className="flex gap-1.5" aria-hidden>
        <i className="size-2.5 rounded-full bg-[#ff5f57]/80" />
        <i className="size-2.5 rounded-full bg-[#febc2e]/80" />
        <i className="size-2.5 rounded-full bg-[#28c840]/80" />
      </span>
      <span className="truncate">{title}</span>
      {right && <span className="ml-auto">{right}</span>}
    </div>
  )
}
