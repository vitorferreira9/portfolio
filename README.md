# Vitor Ferreira — Portfólio

Portfólio interativo de **Vitor Ferreira**, desenvolvedor Full Stack em Recife — PE.

A página é montada enquanto você rola: três "agentes" (`agent/layout`, `agent/copy` e `agent/motion`) desenham molduras, arrastam cards, ligam setas, conectam a stack e encaixam cada projeto numa vista explodida em 3D.

## Stack

- [Vite](https://vite.dev) + [React](https://react.dev) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [GSAP](https://gsap.com) + ScrollTrigger para as cenas guiadas por scroll
- [Lenis](https://lenis.darkroom.engineering) para o scroll suave
- [Lucide](https://lucide.dev) e [Simple Icons](https://simpleicons.org) para os ícones

Sem WebGL: os efeitos 3D usam apenas transforms do CSS.

## Rodando localmente

Requer Node.js 20+ e [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev        # servidor de desenvolvimento
pnpm build      # typecheck + build de produção em dist/
pnpm preview    # serve o build localmente
```

## Estrutura

```
src/
  App.tsx              # seções, capítulos e cor de fundo por capítulo
  components/          # Navbar, Agent, previews dos projetos, ícones
  data/profile.ts      # perfil, stack e projetos (fonte única de conteúdo)
  lib/
    agents.ts          # coreografia dos agentes (move, drag, connect, say…)
    motion.ts          # preferência de movimento e media queries
    smooth-scroll.tsx  # Lenis integrado ao ticker do GSAP
  sections/            # Hero, About, Stack, Projects, Contact
```

O conteúdo vem do perfil público [github.com/vitorferreira9](https://github.com/vitorferreira9). Para atualizar textos, projetos ou tecnologias, edite `src/data/profile.ts`.

## Acessibilidade e movimento

- Respeita `prefers-reduced-motion`: com movimento reduzido, o site abre numa versão estática completa.
- O visitante pode ligar ou desligar as animações pelo botão da navbar; a escolha fica salva no navegador.
- No desktop as cenas são fixadas e guiadas por scroll; no celular as animações são simplificadas.
