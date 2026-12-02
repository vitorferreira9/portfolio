export type AgentId = 'layout' | 'copy' | 'motion'

export const agentIds: AgentId[] = ['layout', 'copy', 'motion']

export const agentMeta: Record<AgentId, { label: string; color: string; text: string }> = {
  layout: { label: 'agent/layout', color: '#986dff', text: '#07070b' },
  copy: { label: 'agent/copy', color: '#d4ff5c', text: '#07070b' },
  motion: { label: 'agent/motion', color: '#ff8a4c', text: '#07070b' },
}

type Props = {
  id: AgentId
  /** uma tarefa visível por vez, trocada pela timeline (ver `say`) */
  tasks?: string[]
  /** identificador quando o mesmo agente aparece mais de uma vez na cena */
  name?: string
}

/** Cursor decorativo posicionado em (0,0) da cena e movido via x/y pela timeline. */
export function Agent({ id, tasks = [], name }: Props) {
  const meta = agentMeta[id]
  return (
    <div
      data-agent={name ?? id}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-40 opacity-0 will-change-transform motion-off:hidden"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" className="drop-shadow-[0_4px_12px_rgba(0,0,0,.6)]">
        <path
          d="M4 2.5 20 11l-7.2 1.9L9.6 20z"
          fill={meta.color}
          stroke="#07070b"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <div className="ml-4 -mt-1.5 flex flex-col items-start gap-1">
        <span
          className="whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
          style={{ background: meta.color, color: meta.text }}
        >
          {meta.label}
        </span>
        {tasks.length > 0 && (
          <span className="grid rounded-md border border-line bg-ink/90 px-2 py-1 font-mono text-[10px] text-paper/85 backdrop-blur">
            {tasks.map((t, i) => (
              <span key={t} data-task={i} className="whitespace-nowrap [grid-area:1/1]" style={{ opacity: i === 0 ? 1 : 0 }}>
                {t}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  )
}

/** Seta cujo traçado (`d`) é calculado pela timeline (ver `connect`). */
export function Arrow({ id, color = 'var(--color-violet)' }: { id: string; color?: string }) {
  return (
    <g data-arrow-group={id} opacity={0} className="motion-off:hidden">
      <path
        data-arrow={id}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
      />
      <path data-arrowhead={id} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}
