import type { PreviewKind, RepoData } from '../data/projects'

/** Previews esquemáticos com rotas, endpoints e estrutura reais de cada repositório. */
export function Preview({ kind, repo }: { kind: PreviewKind; repo: RepoData }) {
  switch (kind) {
    case 'generic':
      return <Generic repo={repo} />
    case 'callsystem':
      return <CallSystem />
    case 'marketx':
      return <MarketX />
    case 'fastify':
      return <Fastify />
    case 'usermgmt':
      return <UserMgmt />
    case 'tmdb':
      return <Tmdb />
    case 'community':
      return <Community />
  }
}

const Method = ({ m }: { m: string }) => {
  const color: Record<string, string> = {
    GET: 'text-lime',
    POST: 'text-violet-2',
    PUT: 'text-ember',
    DELETE: 'text-[#ff6b8b]',
  }
  return <span className={`inline-block w-12 ${color[m]}`}>{m}</span>
}

function CallSystem() {
  const routes = ['dashboard', 'chamados', 'meus-chamados', 'usuarios', 'perfil']
  const endpoints: [string, string][] = [
    ['POST', '/api/auth/login'],
    ['GET', '/api/auth/me'],
    ['POST', '/api/chamados'],
    ['PUT', '/api/chamados/:id/status'],
    ['GET', '/api/config/prioridades'],
  ]
  return (
    <div className="grid h-full grid-cols-[38%_1fr] text-[11px]">
      <aside className="space-y-1 border-r border-line p-3 font-mono">
        <p className="mb-2 text-[10px] uppercase tracking-widest text-mute">app/</p>
        {routes.map((r, i) => (
          <p key={r} data-pv className={`rounded-md px-2 py-1 ${i === 1 ? 'bg-violet/20 text-violet-2' : 'text-mute'}`}>
            /{r}
          </p>
        ))}
      </aside>
      <div className="flex flex-col gap-3 p-3">
        <div data-pv className="grid grid-cols-4 gap-2 font-mono text-[10px] text-mute">
          {['setor', 'categoria', 'prioridade', 'status'].map((h) => (
            <span key={h} className="border-b border-line pb-1">
              {h}
            </span>
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="skeleton h-2.5" style={{ width: `${55 + ((i * 17) % 40)}%` }} />
          ))}
        </div>
        <div data-pv className="mt-auto space-y-1 rounded-lg border border-line bg-ink p-2.5 font-mono">
          {endpoints.map(([m, p]) => (
            <p key={p} className="truncate">
              <Method m={m} />
              <span className="text-paper/80">{p}</span>
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}

function MarketX() {
  const releases = ['1.0.0', '1.0.1', '1.0.2', '1.0.3', '1.0.4', '1.0.5', '1.1.0']
  const lit = new Set([1, 4, 10, 12, 15, 21, 24])
  return (
    <div className="flex h-full flex-col gap-3 p-3 text-[11px]">
      <div className="flex gap-2 font-mono text-[10px]">
        {['Loja Global', 'Minha Loja', 'Resgate', 'Histórico'].map((t, i) => (
          <span key={t} data-pv className={`rounded-md border px-2 py-1 ${i === 0 ? 'border-lime/60 text-lime' : 'border-line text-mute'}`}>
            {t}
          </span>
        ))}
      </div>
      <div data-pv className="grid flex-1 grid-cols-9 gap-1 rounded-lg border-2 border-[#3b3550] bg-[#1b1826] p-2">
        {Array.from({ length: 27 }).map((_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[3px] border ${
              lit.has(i) ? 'border-violet/70 bg-violet/25 shadow-[inset_0_0_8px_rgba(152,109,255,.5)]' : 'border-black/40 bg-[#2a2638]'
            }`}
          />
        ))}
      </div>
      <div data-pv className="flex items-center justify-between rounded-lg border border-line bg-ink px-3 py-2 font-mono text-[10px]">
        <span className="text-mute">troca</span>
        <span className="text-paper">item ⇄ item</span>
        <span className="text-lime">✓ confirmar</span>
      </div>
      <div data-pv className="flex items-center gap-1 font-mono text-[9px] text-mute">
        {releases.map((r, i) => (
          <span key={r} className="flex flex-1 items-center gap-1">
            <span className={`size-1.5 shrink-0 rounded-full ${i === releases.length - 1 ? 'bg-lime' : 'bg-violet'}`} />
            <span className="hidden xl:inline">{r}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function Fastify() {
  const tree = [
    ['src/', 0],
    ['server.ts', 1],
    ['config/env.ts', 1],
    ['routes/', 1],
    ['index.ts', 2],
    ['products/', 2],
    ['products.get.ts', 3],
    ['products.post.ts', 3],
  ] as const
  return (
    <div className="grid h-full grid-cols-2 font-mono text-[11px]">
      <div className="border-r border-line p-3">
        {tree.map(([f, d]) => (
          <p key={f} data-pv className={f.endsWith('/') ? 'text-violet-2' : 'text-paper/80'} style={{ paddingLeft: d * 12 }}>
            {d > 0 && <span className="text-line">└ </span>}
            {f}
          </p>
        ))}
      </div>
      <div className="flex flex-col gap-1 bg-ink p-3 text-[10.5px]">
        <p data-pv>
          <span className="text-lime">$</span> npm run dev
        </p>
        <p data-pv className="text-mute">tsx watch src/server.ts</p>
        <p data-pv className="text-violet-2">✓ env validado (zod)</p>
        <p data-pv className="text-paper/80">PORT=3000 NODE_ENV=development</p>
        <p data-pv className="mt-auto text-lime">● Server listening</p>
      </div>
    </div>
  )
}

function UserMgmt() {
  const steps: [string, string][] = [
    ['POST', 'register'],
    ['POST', 'login'],
    ['PUT', 'password'],
    ['DELETE', 'account'],
  ]
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-4 font-mono text-[11px]">
      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        {steps.map(([m, s], i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <div data-pv className="flex-1 rounded-lg border border-line bg-ink p-2 text-center">
              <p className="text-[9px]">
                <Method m={m} />
              </p>
              <p className="mt-1 text-paper">{s}</p>
            </div>
            {i < steps.length - 1 && <span className="hidden text-line sm:inline">→</span>}
          </div>
        ))}
      </div>
      <div data-pv className="grid grid-cols-3 gap-2 text-center text-[10px]">
        <span className="rounded-md border border-violet/50 px-2 py-1.5 text-violet-2">JWT</span>
        <span className="rounded-md border border-line px-2 py-1.5 text-mute">bcrypt</span>
        <span className="rounded-md border border-lime/50 px-2 py-1.5 text-lime">rate-limit</span>
      </div>
      <p data-pv className="rounded-lg border border-dashed border-line p-2 text-center text-mute">
        localhost:3333/<span className="text-paper">api-docs</span> · swagger
      </p>
    </div>
  )
}

function Tmdb() {
  return (
    <div className="flex h-full flex-col gap-3 bg-[#1e1f26] p-4 text-[11px]">
      <p data-pv className="font-mono text-[10px] text-mute">
        <span className="text-violet-2">/buscar</span> nome: ███████
      </p>
      <div data-pv className="flex flex-1 gap-3 rounded-md border-l-4 border-violet bg-[#2a2b33] p-3">
        <div className="flex-1 space-y-2.5">
          {['Título', 'Sinopse', 'Lançamento', 'Avaliação'].map((f, i) => (
            <div key={f}>
              <p className="text-[10px] font-bold text-paper/90">{f}</p>
              <span className="skeleton mt-1 block h-2" style={{ width: `${[60, 95, 35, 25][i]}%` }} />
              {i === 1 && <span className="skeleton mt-1 block h-2 w-3/4" />}
            </div>
          ))}
        </div>
        <span className="skeleton hidden aspect-[2/3] w-20 shrink-0 sm:block" />
      </div>
      <p data-pv className="font-mono text-[9px] text-mute">fonte: API do TMDb</p>
    </div>
  )
}

function Community() {
  const flow = ['/configurar', 'boas-vindas', 'autorole', '/painel verificação', 'captcha', 'verificado ✓']
  return (
    <div className="grid h-full grid-cols-[1fr_auto] gap-4 p-4 font-mono text-[11px]">
      <ol className="relative space-y-2 border-l border-line pl-4">
        {flow.map((f, i) => (
          <li key={f} data-pv className={i === flow.length - 1 ? 'text-lime' : 'text-paper/80'}>
            <span className="absolute -left-[4.5px] mt-1.5 size-2 rounded-full bg-violet" />
            {f}
          </li>
        ))}
      </ol>
      <div data-pv className="flex flex-col items-center justify-center gap-2 rounded-lg border border-line bg-ink p-3">
        <span className="rounded bg-[#2a2638] px-3 py-2 text-lg tracking-[0.3em] text-violet-2 [font-style:italic] [text-decoration:line-through_rgba(255,255,255,.3)]">
          xK7p
        </span>
        <span className="text-[9px] text-mute">captcha-canvas</span>
      </div>
    </div>
  )
}

const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

function timeAgo(iso: string) {
  const days = Math.round((Date.parse(iso) - Date.now()) / 86_400_000)
  if (Math.abs(days) < 30) return rtf.format(days, 'day')
  if (Math.abs(days) < 365) return rtf.format(Math.round(days / 30), 'month')
  return rtf.format(Math.round(days / 365), 'year')
}

/** Preview para repos sem preview feito à mão: os dados reais do repositório. */
function Generic({ repo }: { repo: RepoData }) {
  const langs = repo.languages.length ? repo.languages : repo.language ? [repo.language] : []
  return (
    <div className="flex h-full flex-col gap-3 p-4 font-mono text-[11px]">
      <p data-pv className="text-mute">
        <span className="text-lime">$</span> gh repo view {repo.repo}
      </p>
      <p data-pv className="line-clamp-3 text-[12px] leading-relaxed text-paper/85">{repo.description ?? 'sem descrição'}</p>
      {langs.length > 0 && (
        <div data-pv className="space-y-1.5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-mute">linguagens</p>
          <div className="flex h-1.5 overflow-hidden rounded-full bg-line/60">
            {langs.map((l, i) => (
              <span key={l} className={['bg-violet', 'bg-lime', 'bg-ember', 'bg-violet-2', 'bg-mute', 'bg-paper'][i]} style={{ flex: 2 ** (langs.length - i) }} />
            ))}
          </div>
          <p className="text-paper/70">{langs.join(' · ')}</p>
        </div>
      )}
      {repo.topics.length > 0 && (
        <ul data-pv className="flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 8).map((t) => (
            <li key={t} className="rounded-full border border-violet/30 bg-violet/10 px-2 py-0.5 text-[10px] text-violet-2">
              {t}
            </li>
          ))}
        </ul>
      )}
      <div data-pv className="mt-auto flex items-center gap-4 rounded-lg border border-line bg-ink p-2.5 text-mute">
        <span>
          <span className="text-ember">★</span> {repo.stars}
        </span>
        <span>último push {timeAgo(repo.pushedAt)}</span>
        {repo.homepage && <span className="ml-auto text-lime">● no ar</span>}
      </div>
    </div>
  )
}
