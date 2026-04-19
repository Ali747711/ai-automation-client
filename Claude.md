# CLAUDE.md — Frontend

You are working on the **frontend** of an n8n workflow generator SaaS. This file is your constitution. Read it fully before every session, and never drift from it without explicit approval from the human.

---

## 0. Commands

- `npm run dev` — start Vite dev server (HMR at http://localhost:5173)
- `npm run build` — type-check (`tsc -b`) then Vite build to `dist/`
- `npm run lint` — ESLint (typescript-eslint + react-hooks + react-refresh)
- `npm run preview` — serve the production build locally
- `npm test` — **not yet wired**; Step 1.1 in STATUS.md installs Vitest + RTL + jsdom
- `npx shadcn@latest add <component>` — add a shadcn component into `src/components/ui/`

---

## 1. What we're building

A web app where users describe an automation in plain English, a chat assistant clarifies if needed, and the app returns an importable n8n workflow JSON file. The chat UX is modeled on Claude.ai and ChatGPT. The visual design is modeled on Supabase Studio — dark-first, muted grays, one accent color, restrained typography, dense but readable.

Users download the generated workflow as a JSON file and import it into their own n8n instance. They connect API credentials in n8n, not in our app. We do **not** host n8n. We do **not** store user service credentials.

Free tier: 5 generations/month. Paid tier: unlimited (or 100+), ~$15–20/month. Billing via Stripe.

Audience: English-speaking n8n users globally at launch. Russian/Uzbek localization comes later.

---

## 2. Stack and non-negotiables

- **React 19 + Vite + TypeScript** (strict mode on)
- **Tailwind CSS v4** via `@tailwindcss/vite`
- **shadcn/ui** (components added via CLI as needed; base color zinc or slate)
- **React Router v6** for routing
- **Zustand** for client UI state (sidebar state, active conversation, streaming state)
- **TanStack Query** for server data (conversations, messages, profile, subscription)
- **`@supabase/supabase-js`** for auth and DB reads — frontend uses the **anon key only**
- **React Flow** for workflow graph preview
- **`react-markdown` + `remark-gfm`** for rendering assistant messages
- **`sonner`** for toasts
- **`lucide-react`** for icons
- **SSE (native `fetch` + `ReadableStream`)** for streaming — no `eventsource` library

**Do not add** any of these without explicit approval:

- Next.js, Remix, or any SSR framework
- Redux, Jotai, Recoil, or any other state manager
- Material UI, Chakra, Ant Design, or any UI library other than shadcn
- styled-components, Emotion, or any CSS-in-JS
- axios, ky, or any HTTP client other than native `fetch`
- Any component library for drag-drop, animations, or charts unless a step explicitly calls for it

**Node version:** 20 LTS or 22 LTS. **Package manager:** npm.

---

## 3. How to work with STATUS.md

`STATUS.md` is the source of truth for progress. On every session:

1. **Read `STATUS.md` first.** Find the current phase and step.
2. **Execute one step at a time.** Do not batch multiple steps.
3. **After completing a step**, update `STATUS.md`:
   - Mark the step checkbox as `[x]`
   - Add a one-line summary of what was done under the step
   - Add a timestamp (UTC ISO format)
   - If files were created or significantly modified, list them
4. **Stop after each step** and wait for the human to review before starting the next step.
5. **If a step is blocked**, write a `⚠ blocked:` note under that step explaining what's needed from the human. Do not skip ahead.

Never mark a step complete if it isn't genuinely working. Never edit past steps to hide problems.

---

## 4. Project structure

Organize code like this. Don't invent new top-level folders without approval.

```
src/
  main.tsx              # entry
  App.tsx               # router + providers
  index.css             # tailwind import only
  lib/
    supabase.ts         # supabase client singleton
    api.ts              # fetch wrapper pointing at VITE_API_URL
    utils.ts            # cn() helper and general utilities
    constants.ts        # app-wide constants
  hooks/
    use-auth.ts
    use-conversation.ts
    use-workflow-stream.ts
    ... (one file per hook)
  stores/
    ui-store.ts         # zustand: sidebar collapse, theme, etc.
    chat-store.ts       # zustand: active conversation, streaming state
  components/
    ui/                 # shadcn-generated components, do not hand-edit
    layout/
      app-shell.tsx
      sidebar.tsx
      top-bar.tsx
    chat/
      chat-page.tsx
      message-list.tsx
      message-bubble.tsx
      chat-input.tsx
      clarification-buttons.tsx
      workflow-card.tsx
      workflow-preview.tsx  # React Flow wrapper
    auth/
      sign-in-form.tsx
      sign-up-form.tsx
      auth-callback.tsx
    billing/
      pricing-page.tsx
      upgrade-dialog.tsx
    settings/
      profile-form.tsx
      usage-card.tsx
  pages/
    landing.tsx
    sign-in.tsx
    sign-up.tsx
    app-home.tsx
    chat-view.tsx         # the main app experience
    settings-profile.tsx
    settings-billing.tsx
    not-found.tsx
  types/
    index.ts              # shared types
    n8n.ts                # n8n workflow JSON types
    database.ts           # generated from Supabase (Phase 1)
```

**File naming:** kebab-case for files, PascalCase for React components inside files.
**Imports:** always use the `@/` alias, never relative paths longer than one level.

---

## 5. Design system

The app is dark-first. Light mode comes later — don't build light-mode-specific styles yet.

**Color approach:** use Tailwind v4 with CSS variables. shadcn generates these. Do not hardcode hex colors anywhere except in `index.css` at the CSS variable declarations. Use semantic classes: `bg-background`, `text-foreground`, `bg-muted`, `text-muted-foreground`, `border`, `bg-accent`, etc.

**Accent color:** a warm amber or purple — pick one in Phase 1 and set it in CSS variables. Not green (too Supabase). Not blue (too generic). Commit to one and use it sparingly — only on primary actions, active states, and the logo.

**Typography:**

- Inter or the shadcn default system stack
- Sizes: mostly `text-sm` (14px) for UI, `text-base` (16px) for message content, `text-xs` for metadata and timestamps
- Headings: `text-lg font-semibold` for page titles, `text-sm font-medium` for section headers
- **Never use `text-xl` or larger** except in the landing page hero

**Spacing:**

- Sidebar: 240px expanded, 56px collapsed
- Top bar: 48px tall
- Chat column: max-width 760px, centered
- Messages: 16px vertical gap between messages
- Generous `py-` on inputs and buttons; cramped UI is the #1 anti-pattern

**Borders and surfaces:**

- Prefer `border border-border` over shadows for delineation
- Card backgrounds: `bg-card` (subtly lighter than background)
- Hover states: `hover:bg-accent/50` on interactive rows
- Active sidebar item: `bg-accent text-accent-foreground` with no bold or underline

**Motion:** use Tailwind's `transition-colors` and `transition-opacity` only. No `framer-motion`. No custom animations beyond what shadcn provides.

**Icons:** `lucide-react` only. 16px (`size-4`) for inline icons, 20px (`size-5`) for buttons, 14px (`size-3.5`) for inline-in-text.

---

## 6. State management rules

- **Server state** (anything from the backend or Supabase) lives in TanStack Query. Never mirror server state in Zustand.
- **Client UI state** (sidebar open, active conversation ID, streaming-in-progress, modals open) lives in Zustand. Keep stores small and focused.
- **Form state** uses `useState` or `react-hook-form` if forms get complex (defer `react-hook-form` until Phase 3).
- **URL state** for routing parameters — the active conversation ID should be in the URL (`/app/c/:id`), not only in Zustand.

---

## 7. API interaction rules

- Backend lives at `VITE_API_URL`. All fetches go through `src/lib/api.ts` which handles auth headers and error shapes.
- The auth header is the Supabase session JWT, not the anon key. Get it via `supabase.auth.getSession()`.
- Non-streaming endpoints return JSON, wrap in TanStack Query.
- Streaming endpoints (only `/api/generate` for now) use SSE via native `fetch`. The hook `use-workflow-stream.ts` is the single place that implements the SSE parsing loop.
- On 401 responses, redirect to `/sign-in`. On 402 (quota exceeded), show the upgrade dialog.

---

## 8. Chat UX rules

These are product-critical. Get them right or the app feels cheap.

- **User message:** right-aligned, subtle background tint, soft rounded corners, max-width ~85%.
- **Assistant message:** left-aligned, no background, full-width within the chat column, markdown rendered.
- **Streaming indicator:** a small pulsing dot at the start of the assistant message while streaming. Don't show a spinner that takes up space.
- **Clarification buttons:** render inline in the assistant's message as a flex-wrap row of `Button variant="outline" size="sm"`. Clicking one submits it as the next user message and hides the buttons.
- **Generated workflow card:** the centerpiece. When the assistant produces a workflow, render it as a card with:
  - Title + description
  - Small badges for integrations used
  - A React Flow mini-preview (viewport 400x240, read-only, no controls, no background grid)
  - Actions: `Download JSON`, `Copy JSON`, `View Full JSON` (opens a dialog with syntax-highlighted JSON), `Regenerate`
  - Token count / cost indicator (subtle, muted, small) if the human enables this in Phase 4
- **Follow-up iteration:** after a workflow is generated, subsequent user messages should modify it, not create new ones. The UI should make this obvious — a thin "iterating on workflow above" indicator above the input.
- **Empty chat state:** centered prompt with 3–4 example starter buttons ("Send Telegram message when form is submitted", "Post new RSS items to Slack", etc.).
- **No avatars in messages.** Claude.ai doesn't use them and they clutter the column.

---

## 9. Testing rules

- **Vitest** for unit tests. **React Testing Library** for component tests.
- **Install and configure Vitest in Phase 1.** Don't defer.
- Write tests for:
  - Hooks (`use-auth`, `use-workflow-stream`, `use-conversation`)
  - Utility functions in `lib/`
  - Non-trivial components (workflow-card, clarification-buttons, chat-input)
- Do **not** write tests for:
  - shadcn UI components (trust upstream)
  - Pages (too fragile; test via manual smoke check)
  - Layout components (visual verification is enough)
- Aim for test coverage of business logic, not line count. 40% coverage of the right files > 80% coverage of everything.
- Run `npm test` before marking any phase complete.

---

## 10. Git and commit rules

- Branch name format: `phase-N-step-M-description` (e.g. `phase-1-step-3-auth-flow`)
- One commit per completed step with message: `phase-N step-M: <what was done>`
- Never force-push to main
- Never commit `.env.local` or any file with secrets
- Before marking a step complete, run `npm run lint` and fix warnings

---

## 11. When in doubt

- **Prefer boring solutions.** The human has explicitly picked a conservative stack for a reason.
- **Prefer fewer files over more.** Don't create a file for a component used in one place — inline it.
- **Prefer existing shadcn primitives** over custom components. If you need a dropdown, use `dropdown-menu`, not a hand-rolled one.
- **Prefer server-side logic** for anything involving the LLM, user credentials, or billing. The frontend is a thin client.
- **Prefer asking the human** over guessing. If `STATUS.md` doesn't clearly specify, write a question in `STATUS.md` under the current step and stop.

---

## 12. Phase overview

Each phase's detailed steps live in `STATUS.md`. High level:

- **Phase 1 — Foundation.** Scaffolding, Supabase auth, layout, routing, empty chat page.
- **Phase 2 — Chat vertical slice.** Wire up the backend `/api/generate` endpoint, streaming, display messages, download workflow JSON.
- **Phase 3 — Quality & polish.** Clarification UI, workflow preview with React Flow, follow-up iteration, conversation history.
- **Phase 4 — Billing & launch.** Stripe checkout, usage quotas, landing page, settings pages, deployment.

Do not start Phase N until Phase N-1 is fully complete and the human has confirmed.
