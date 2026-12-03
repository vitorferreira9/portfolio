import { useState } from 'react'
import { motionChoice, motionEnabled, setMotion, systemPrefersReduce } from '../lib/motion'
import { agentIds, agentMeta } from './Agent'

export function MotionToggle({ showLabel = false, bare = false }: { showLabel?: boolean; bare?: boolean }) {
  return (
    <button
      onClick={() => setMotion(motionEnabled ? 'off' : 'on')}
      aria-pressed={motionEnabled}
      aria-label={motionEnabled ? 'Desligar animações' : 'Ligar animações'}
      title={motionEnabled ? 'Desligar animações' : 'Ligar animações'}
      className={
        bare
          ? 'flex h-11 items-center justify-center gap-2 rounded-full px-3 transition-colors hover:bg-white/[0.06]'
          : 'flex items-center gap-2 rounded-full border border-line/80 bg-ink/70 px-3 py-3 backdrop-blur-xl transition-colors hover:border-violet/60'
      }
    >
      <span className="flex -space-x-1">
        {agentIds.map((id) => (
          <span
            key={id}
            className="size-2.5 rounded-full ring-2 ring-ink"
            style={{ background: agentMeta[id].color, opacity: motionEnabled ? 1 : 0.25 }}
          />
        ))}
      </span>
      <span className={`font-mono text-[10px] text-mute ${showLabel || (bare && !motionEnabled) ? '' : bare ? 'sr-only' : 'hidden xl:inline'}`}>
        animações {motionEnabled ? 'on' : 'off'}
      </span>
    </button>
  )
}

/** Aparece uma vez quando o sistema pede menos movimento e o visitante ainda não escolheu. */
export function MotionNotice() {
  const [visible, setVisible] = useState(systemPrefersReduce && motionChoice === null)
  if (!visible) return null

  const keepStatic = () => {
    setMotion('off')
    setVisible(false)
  }

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-50 flex w-[min(92vw,520px)] -translate-x-1/2 flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-ink-2/95 px-5 py-4 shadow-2xl backdrop-blur-xl"
    >
      <p className="min-w-[200px] flex-1 text-sm text-paper/80">
        Seu sistema está com animações reduzidas, então o site abriu na versão estática.
      </p>
      <div className="flex gap-2">
        <button onClick={keepStatic} className="rounded-full px-3 py-2 text-[13px] text-mute hover:text-paper">
          Manter
        </button>
        <button
          onClick={() => setMotion('on')}
          className="rounded-full bg-paper px-4 py-2 text-[13px] font-semibold text-ink hover:bg-violet-2"
        >
          Ativar animações
        </button>
      </div>
    </div>
  )
}
