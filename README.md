# Vitor Ferreira — Portfolio

**🔗 Live: [vitorferreira.vercel.app](https://vitorferreira.vercel.app)**

Interactive portfolio of **Vitor Ferreira**, Full Stack developer based in Recife, Brazil.

The page builds itself as you scroll: three "agents" (`agent/layout`, `agent/copy` and `agent/motion`) draw frames, drag cards, link arrows, connect the stack and snap each project into a 3D exploded view.

## Stack

- [Vite](https://vite.dev) + [React](https://react.dev) + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [GSAP](https://gsap.com) + ScrollTrigger for the scroll-driven scenes
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org) for icons

No WebGL: the 3D effects use CSS transforms only.

## Running locally

Requires Node.js 20+ and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev        # development server
pnpm build      # typecheck + production build in dist/
pnpm preview    # serves the build locally
```

## Structure

```
src/
  App.tsx              # sections, chapters and per-chapter background color
  components/          # Navbar, Agent, project previews, icons
  data/profile.ts      # profile, stack and projects (single source of content)
  lib/
    agents.ts          # agent choreography (move, drag, connect, say…)
    motion.ts          # motion preference and media queries
    smooth-scroll.tsx  # Lenis wired into the GSAP ticker
  sections/            # Hero, About, Stack, Projects, Contact
```

Content comes from the public profile [github.com/vitorferreira9](https://github.com/vitorferreira9). To update copy, projects or technologies, edit `src/data/profile.ts`.

## Accessibility and motion

- Respects `prefers-reduced-motion`: with reduced motion, the site opens as a complete static version.
- Visitors can turn animations on or off from the navbar button; the choice is saved in the browser.
- On desktop, scenes are pinned and scroll-driven; on mobile, animations are simplified.
