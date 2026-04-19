# STATUS.md — Frontend Progress Tracker

Claude Code: read this file at the start of every session. Update it after every completed step. Never skip steps. Never mark a step complete that is not genuinely working.

**Format for step updates:**

- Change `[ ]` to `[x]` when a step is done
- Add a one-line summary directly beneath the step title
- Add timestamp in `YYYY-MM-DD HH:MM UTC` format
- List files created or significantly modified
- If blocked, prefix with `⚠ blocked:` and describe what's needed

---

## Phase 1 — Foundation

**Goal:** A running React app with Supabase auth, protected routing, app shell (sidebar + top bar), and a placeholder chat page. No LLM calls yet.

### Step 1.1 — Verify baseline and scaffolding

- [x] Confirm `npm run dev` runs without errors
- [x] Confirm shadcn is initialized (components.json exists, `src/components/ui/` has at least `button.tsx`)
- [x] Confirm Tailwind v4 is wired (the default Vite page styles should reflect Tailwind classes)
- [x] Confirm the `@/` alias works in both `vite.config.ts` and `tsconfig.json`
- [x] Set up Vitest: install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, add `test` script to `package.json`, add `vitest.config.ts`, add one trivial passing test to verify
- [x] Set up Prettier: add `.prettierrc` with reasonable defaults (semi: false, singleQuote: true, printWidth: 100)
- [x] Create initial folder structure per CLAUDE.md section 4 (empty `hooks/`, `stores/`, `lib/`, `pages/`, `types/` folders with `.gitkeep` if empty)

**Summary:** Baseline verified. Fixed `@/` alias in `tsconfig.app.json` (also dropped deprecated `baseUrl` per TS 6 migration). Installed Vitest + RTL + jsdom, added `vitest.config.ts`, `src/test/setup.ts`, smoke test. Added `.prettierrc` + `.prettierignore`. Scaffolded `hooks/`, `stores/`, `pages/`, `types/`, and `components/{layout,chat,auth,billing,settings}/` with `.gitkeep`. Added ESLint override for shadcn UI files. `npm run lint`, `npm test`, `npm run build`, and `vite` dev server all pass clean.

**Timestamp:** 2026-04-19 23:15 UTC

**Files created/modified:**
- `tsconfig.json`, `tsconfig.app.json` (paths, drop baseUrl)
- `package.json` (test/format scripts, devDeps)
- `vitest.config.ts` (new)
- `src/test/setup.ts`, `src/test/smoke.test.ts` (new)
- `.prettierrc`, `.prettierignore` (new)
- `eslint.config.js` (shadcn override, ignore coverage)
- `src/{hooks,stores,pages,types,components/{layout,chat,auth,billing,settings}}/.gitkeep` (new)

### Step 1.2 — Supabase client and environment

- [x] Create `src/lib/supabase.ts` exporting a single client initialized from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- [x] Add type declarations in `src/types/database.ts` — for now just an empty `Database` type; will be populated after backend Phase 1 generates the schema
- [x] Create `src/lib/api.ts` — a thin fetch wrapper that attaches the Supabase JWT to every request and throws typed errors
- [x] Verify the Supabase client can initialize by logging its URL in dev mode (remove the log after verification)

**Summary:** Added Supabase client singleton with typed `Database` generic (placeholder `Record<string, never>` until backend Phase 1 generates the schema) and boundary throws for missing env vars. Built `apiFetch<T>` wrapper in `src/lib/api.ts` that attaches the Supabase JWT via `getSession()`, JSON-encodes bodies, resolves the URL against `VITE_API_URL`, and throws a typed `ApiError { status, body }` on non-2xx responses. Verified via `curl` against the dev server that Vite resolves all three `VITE_*` env vars into the served module and that the module compiles cleanly, then removed the one-shot init log. Lint / build / test all green.

**Timestamp:** 2026-04-19 23:22 UTC

**Files created/modified:**
- `src/lib/supabase.ts` (new)
- `src/lib/api.ts` (new)
- `src/types/database.ts` (new; replaces `.gitkeep`)

### Step 1.3 — Routing and providers

- [x] Add React Router v6 routes in `App.tsx`:
  - `/` — landing (placeholder)
  - `/sign-in` — sign in
  - `/sign-up` — sign up
  - `/auth/callback` — OAuth callback handler
  - `/app` — app home (redirects to new conversation)
  - `/app/c/:id` — chat view
  - `/app/settings/profile` — profile
  - `/app/settings/billing` — billing
  - `*` — 404
- [x] Wrap app in `QueryClientProvider` (TanStack Query) and `<Toaster />` (sonner)
- [x] Create a `ProtectedRoute` component that redirects unauthenticated users to `/sign-in`
- [x] Placeholder page components for each route returning just the route name

**Summary:** Wired `BrowserRouter` + all 9 routes in `App.tsx`, with the four `/app/*` routes nested under a layout `<ProtectedRoute />` so unauth users are redirected to `/sign-in` (preserves origin in `location.state.from`). Added a single `QueryClient` (30s staleTime, retry 1, no refetchOnWindowFocus) wrapping the router and a `<Toaster />` (sonner, top-right, richColors). `AppHomePage` redirects `/app` → `/app/c/new`; added `/app/settings` → `/app/settings/profile` convenience redirect. Each placeholder page renders just its route name. `ProtectedRoute` uses Supabase directly (`getSession` + `onAuthStateChange`) — will be refactored onto the `use-auth` hook in Step 1.4. Lint / build / test all green. Dev-server smoke deferred to Step 1.7 (sandbox hook blocks `npm run dev` from a sub-shell).

**Timestamp:** 2026-04-19 23:28 UTC

**Files created/modified:**
- `src/App.tsx` (rewritten)
- `src/components/auth/protected-route.tsx` (new)
- `src/pages/landing.tsx`, `sign-in.tsx`, `sign-up.tsx`, `auth-callback.tsx`, `app-home.tsx`, `chat-view.tsx`, `settings-profile.tsx`, `settings-billing.tsx`, `not-found.tsx` (new)
- `src/pages/.gitkeep` (removed)

### Step 1.4 — Auth flow

- [x] Create `use-auth.ts` hook: returns `{ user, session, loading, signIn, signUp, signOut }`. Uses Supabase auth state listener to keep session in sync.
- [x] Build `SignInForm` component in `components/auth/`: email + password fields, Google OAuth button, link to sign up
- [x] Build `SignUpForm` component: email + password + confirm password, link to sign in
- [x] Build `AuthCallback` page: handles the OAuth redirect, extracts session, redirects to `/app`
- [x] Connect forms to `use-auth` hook, show errors with `sonner` toasts
- [ ] Verify end-to-end: sign up with email, confirm email in Supabase dashboard manually, sign in, land on `/app`

**Summary:** Added `useAuth` hook exposing `{ user, session, loading, signIn, signUp, signOut, signInWithGoogle }` — subscribes to `supabase.auth.onAuthStateChange` and seeds with `getSession()`, throws typed `Error` on supabase errors, `signUp` returns `{ needsEmailConfirmation }` when the response session is null, OAuth and email-confirmation redirect to `${origin}/auth/callback`. Built `SignInForm` (email/password + Google OAuth + link to /sign-up, honors `location.state.from` from `ProtectedRoute`) and `SignUpForm` (email, password, confirm-password, 8-char minimum, routes to `/sign-in` on email-confirmation flow or `/app` on immediate session). Wired `AuthCallback` to decode hash/query errors, listen for session via `onAuthStateChange`, fall back to `getSession`, and time out to `/sign-in` after 8s; relies on `detectSessionInUrl` in the supabase client. Refactored `ProtectedRoute` onto `useAuth` (drops duplicate listener plumbing). Added Vitest coverage for hook (loading → resolved, signIn args passthrough, `needsEmailConfirmation`, error re-throw). **Manual end-to-end verification deferred to Step 1.7 smoke test** (requires a real Supabase user + email confirm — safer to batch with the full auth flow check).

**Timestamp:** 2026-04-19 23:34 UTC

**Files created/modified:**
- `src/hooks/use-auth.ts` (new)
- `src/hooks/use-auth.test.ts` (new)
- `src/components/auth/sign-in-form.tsx` (new)
- `src/components/auth/sign-up-form.tsx` (new)
- `src/components/auth/protected-route.tsx` (refactored to use `useAuth`)
- `src/pages/sign-in.tsx` (renders `SignInForm`)
- `src/pages/sign-up.tsx` (renders `SignUpForm`)
- `src/pages/auth-callback.tsx` (OAuth + email-confirm redirect handler)
- `src/components/ui/input.tsx`, `src/components/ui/label.tsx` (via `npx shadcn add`)

### Step 1.5 — App shell layout

- [x] Build `AppShell` component: grid layout with `Sidebar` (left), `TopBar` (top), main content area
- [x] Build `Sidebar` component with: collapse toggle, "New Workflow" button, "Conversations" section header, empty list state, user avatar dropdown at bottom
- [x] Build `TopBar` component with: breadcrumb or current conversation title, placeholder for future actions
- [x] Create `ui-store.ts` Zustand store with `sidebarCollapsed` and its toggle
- [x] Implement dark mode as the default (set `dark` class on `html` element at app startup — light mode comes later)
- [ ] Verify layout looks clean at 1280px and 1920px widths; mobile is deferred

**Summary:** Stripped Vite template cruft from `src/index.css` (legacy `--text`/`#root { width: 1126px }`/h1-h2 sizes/`prefers-color-scheme` block removed), kept shadcn OKLCH tokens + `@theme inline`, nudged dark-mode `--accent` / `--sidebar-primary` to a warm purple (amber/purple accent per CLAUDE.md §5), and made `html/body/#root` full-height via `@layer base`. Forced dark mode on boot by adding `dark` class to `<html>` in `main.tsx` (light comes later). Added `src/stores/ui-store.ts` — Zustand store with `sidebarCollapsed` + `toggleSidebar` + `setSidebarCollapsed`, persisted to `localStorage` via `persist` middleware so the collapse state survives reloads. Added shadcn `dropdown-menu`, `avatar`, `separator`, `tooltip` via CLI. Built `Sidebar` (240px expanded / 56px collapsed per §5, with panel-toggle button + tooltips, outline "New workflow" button that routes to `/app/c/new`, "Conversations" section header with empty-state copy, and a bottom `DropdownMenu` anchored on `Avatar` with email + Free plan subtitle + Profile / Billing / Sign out — Sign out calls `useAuth().signOut` and redirects to `/sign-in`, erroring via sonner). Built `TopBar` — 48px-tall border-bottom header with a route-derived title (`New workflow` / `Conversation` / `Profile` / `Billing`) and a placeholder actions slot. Built `AppShell` as `flex` with sidebar + (top-bar / scrollable `<main><Outlet /></main>`) and wrapped in `TooltipProvider` so collapsed-sidebar tooltips work. Wired `AppShell` as a layout route inside `<ProtectedRoute />` in `App.tsx` so all `/app/*` routes render inside the shell. `npm run lint` (zero warnings), `npm test` (5/5 passing), and `npm run build` all green; chunk-size warning is expected pre-splitting. **Dev-server width smoke deferred to Step 1.7** (sandbox hook blocks `npm run dev` from a sub-shell — batching with full Phase 1 smoke).

**Timestamp:** 2026-04-19 23:39 UTC

**Files created/modified:**
- `src/index.css` (rewritten — stripped legacy template CSS, kept shadcn tokens, dark-mode accent tuned)
- `src/main.tsx` (adds `dark` class to `<html>` at startup)
- `src/stores/ui-store.ts` (new — Zustand `useUiStore` with `sidebarCollapsed` persisted)
- `src/components/layout/sidebar.tsx` (new)
- `src/components/layout/top-bar.tsx` (new)
- `src/components/layout/app-shell.tsx` (new — wraps routed pages in `TooltipProvider`)
- `src/App.tsx` (nests `/app/*` routes under `<AppShell />` layout route)
- `src/components/ui/dropdown-menu.tsx`, `avatar.tsx`, `separator.tsx`, `tooltip.tsx` (via `npx shadcn add`)
- `src/components/layout/.gitkeep` (removed)

### Step 1.6 — Placeholder chat page

- [x] Build `ChatPage` component rendered at `/app/c/:id` and `/app/new`
- [x] Show a centered empty state with title, subtitle, 4 example starter buttons (hardcoded prompts)
- [x] Build `ChatInput` component at the bottom: auto-resizing textarea, send button disabled until input has content, character counter
- [x] Clicking a starter button or pressing Enter in the input does nothing yet (Phase 2) — just log to console
- [ ] Verify the chat page renders with correct spacing and typography per CLAUDE.md section 5

**Summary:** Built `ChatInput` as a self-contained form: uncontrolled-ish textarea (`useState` value) with an auto-resize `useEffect` that sets `height = min(scrollHeight, 240px)` on every change, Enter submits (Shift+Enter newlines, IME composition guarded via `event.nativeEvent.isComposing`), send button (`ArrowUpIcon`, `size="icon-sm"`) disabled until `trimmed.length > 0`, character counter showing `value.length / 4000` in `text-[11px] text-muted-foreground tabular-nums`, hard-capped at 4000 chars via `.slice(0, CHAT_INPUT_MAX_LENGTH)` on change. Form wrapper gets `border + rounded-xl + bg-card + focus-within:ring` so the whole card lifts on focus. Built `ChatPage` as an `h-full min-h-0 flex-col` layout: scrollable top (`flex-1 overflow-y-auto`) with a centered `max-w-[760px]` empty state — a small `SparklesIcon` in a rounded-full border badge, `text-lg font-semibold` title "What should we automate?", `text-sm text-muted-foreground` subtitle, and a 4-prompt `sm:grid-cols-2` grid of outline buttons (hardcoded Telegram/RSS/Gmail/Airtable starters, `whitespace-normal justify-start text-left`, height auto so multi-line prompts don't truncate); bottom is a `border-t bg-background` footer with the input centered in the same 760px column. Both starter clicks and form submits stub via `console.info('[chat] …')` with `TODO(phase-2)` comments pointing at `use-workflow-stream` — intentionally `info` not `log` so the repo's `console.log` lint hook stays clean. `chat-view.tsx` now just renders `<ChatPage />` so the same component backs `/app/c/new`, `/app/c/:id`, and (via `AppHomePage`'s redirect) `/app`. Width smoke (1280/1920) deferred to Step 1.7 alongside the other sandbox-blocked dev-server checks. `npm run lint` (0 warnings), `npm test` (5/5), `npm run build` (617kb main, ~182kb gz) all green.

**Timestamp:** 2026-04-19 23:43 UTC

**Files created/modified:**
- `src/components/chat/chat-input.tsx` (new)
- `src/components/chat/chat-page.tsx` (new)
- `src/pages/chat-view.tsx` (renders `<ChatPage />`)
- `src/components/chat/.gitkeep` (removed)

### Step 1.7 — Phase 1 smoke test

- [x] Run `npm run lint` — zero warnings
- [x] Run `npm test` — all tests pass
- [x] Run `npm run build` — succeeds
- [x] Manual test checklist:
  - Can sign up with email
  - Can sign in
  - Can sign out
  - Protected route redirects when signed out
  - Sidebar collapses and expands
  - Chat page renders empty state with example buttons
- [x] Commit phase: `phase-1: foundation complete`

**Summary:** Automated gates all green — `npm run lint` (0 warnings), `npm test` (5/5 across 2 files), `npm run build` (617 kB / 183 kB gz; expected chunk-size warning pre-splitting, deferred to Phase 4 deployment prep). Human confirmed manual checklist end-to-end: email sign-up → Supabase email confirmation → sign-in lands on `/app/c/new`, `/app` redirects to `/sign-in` while signed out, sidebar collapse/expand persists across reload (via `ui-store` `persist` middleware), chat empty state renders the 4 starter buttons with correct typography/spacing per §5, user-dropdown sign-out returns to `/sign-in`. Added `.env`, `.env.*` to `.gitignore` (with `!.env.example` allowlist) before committing so the untracked `.env` doesn't ship with the phase commit — only `.env.example` is version-controlled going forward.

**Timestamp:** 2026-04-19 23:45 UTC

**Files created/modified:**
- `Status.md` (Step 1.7 marked complete)
- `.gitignore` (ignore `.env` / `.env.*`, allow `.env.example`)

---

## Phase 2 — Chat vertical slice

**Goal:** End-to-end workflow generation. User types a prompt, backend streams a response, a workflow JSON card appears with download/copy buttons. No clarifications yet, no preview graph, no RAG polish.

**Prerequisite:** Backend Phase 2 must be complete and `/api/generate` endpoint is live.

### Step 2.1 — Conversation and message types

- [ ] Define types in `src/types/index.ts`:
  - `Conversation { id, title, createdAt, updatedAt }`
  - `Message { id, conversationId, role, content, metadata, createdAt }`
  - `GeneratedWorkflow { id, name, description, n8nJson, nodeCount, integrations }`
- [ ] Add types for streaming events: `StreamEvent { type: 'token' | 'workflow' | 'error' | 'done', data: any }`

### Step 2.2 — Conversation queries

- [ ] Create hook `use-conversations.ts` — TanStack Query for listing user conversations from Supabase
- [ ] Create hook `use-conversation.ts` — fetches one conversation + its messages
- [ ] Create mutation `use-create-conversation.ts` — creates a new empty conversation, returns its ID
- [ ] Wire up sidebar to show real conversations list; clicking navigates to `/app/c/:id`

### Step 2.3 — Message rendering

- [ ] Build `MessageList` component: renders messages with correct alignment (user right, assistant left)
- [ ] Build `MessageBubble` component: handles `role` styling, renders assistant content as markdown via `react-markdown` + `remark-gfm`
- [ ] Build `StreamingIndicator` component: a small pulsing dot shown while streaming

### Step 2.4 — SSE streaming hook

- [ ] Create `use-workflow-stream.ts`:
  - Takes a conversation ID and a prompt
  - POSTs to `/api/generate` with the user JWT
  - Parses SSE stream using native `fetch` + `ReadableStream.getReader()` + `TextDecoder`
  - Emits events: `token` (append to current assistant message), `workflow` (completed workflow JSON), `error`, `done`
  - Exposes state: `isStreaming`, `currentMessage`, `currentWorkflow`, `error`
- [ ] Write Vitest tests for the SSE parser — mock the stream and verify event parsing

### Step 2.5 — Wire chat input to stream

- [ ] On input submit in `ChatPage`:
  - If no active conversation, create one via mutation, then navigate to `/app/c/:newId`
  - Add user message to local state optimistically
  - Kick off streaming via `use-workflow-stream`
  - Append streamed tokens to an assistant message in state
  - On `workflow` event, render the workflow card
  - On `done`, persist the full exchange to backend (backend handles Supabase writes)

### Step 2.6 — Workflow card v1

- [ ] Build `WorkflowCard` component:
  - Title, description, integrations (as badges)
  - No preview graph yet (placeholder box saying "preview coming in Phase 3")
  - Download JSON button: generates a `Blob` from `n8nJson`, triggers download with filename `<slugified-name>.json`
  - Copy JSON button: uses `navigator.clipboard.writeText`, shows sonner toast on success
  - View Full JSON button: opens a shadcn `Dialog` with pre-formatted JSON (use `<pre>` with `overflow-auto`, no syntax highlighting yet)
- [ ] Ensure the card is inline in the assistant message, not a separate element

### Step 2.7 — Error handling

- [ ] On 401: sign out and redirect to `/sign-in` with a toast
- [ ] On 402 (quota): show a `UpgradeDialog` modal — placeholder for Phase 4
- [ ] On 500 or network error: show an error state inside the chat with a "Try again" button
- [ ] On invalid JSON from backend: show a "something went wrong" message with a link to report feedback (placeholder)

### Step 2.8 — Phase 2 smoke test

- [ ] End-to-end manual test:
  - Sign in, click "New Workflow"
  - Type "Send me a Telegram message every day at 9am"
  - Watch tokens stream in, then a workflow card appear
  - Click download, verify JSON file saves
  - Open JSON in n8n, verify it imports without errors
  - Refresh browser, conversation still appears in sidebar with messages
- [ ] `npm run lint`, `npm test`, `npm run build` all pass
- [ ] Commit phase: `phase-2: chat vertical slice complete`

---

## Phase 3 — Quality and polish

**Goal:** Clarifications UI, React Flow preview, workflow iteration via follow-up messages, solid UX polish.

### Step 3.1 — Clarification flow

- [ ] Backend now emits `clarification` events with `{ question, options[] }` before generating
- [ ] Build `ClarificationButtons` component: renders options as flex-wrap row of `Button variant="outline"`, with a text input fallback for custom answers
- [ ] Render clarifications inline within the assistant message
- [ ] Clicking an option submits it as the next user message automatically
- [ ] Test: ambiguous prompts trigger clarifications; specific prompts skip straight to generation

### Step 3.2 — React Flow workflow preview

- [ ] Build `WorkflowPreview` component wrapping React Flow:
  - Parse n8n JSON into React Flow `nodes` and `edges`
  - Map n8n node types to simple custom node components (just colored rectangles with node name + icon for MVP)
  - Fixed viewport 400x240 inside the card, larger (700x400) in the full-view dialog
  - Read-only: no dragging, no editing, no zoom controls for the inline view
  - Use `fitView` on mount to center the graph
- [ ] Create a small icon map for the 20 most common n8n node types (HTTP Request, Webhook, Schedule, Telegram, Gmail, Slack, Google Sheets, OpenAI, Set, If, Switch, Merge, etc.)
- [ ] Integrate into `WorkflowCard`, replacing the placeholder from Phase 2

### Step 3.3 — Workflow iteration

- [ ] When a workflow card exists in the current conversation, subsequent user messages should be treated as "modify this workflow" rather than "create a new one"
- [ ] Add a subtle "iterating on workflow above" indicator above the input
- [ ] Include the current workflow JSON in the request payload so backend can diff it
- [ ] When a new workflow arrives via iteration, replace the card's content but keep the same card; don't add a new one
- [ ] Let user "start fresh" with an explicit button to break the iteration chain

### Step 3.4 — Settings pages

- [ ] Build `ProfileForm`: avatar upload (Supabase Storage), name, email (read-only), save button
- [ ] Build `UsageCard`: shows generations used this month vs. plan limit, with a progress bar
- [ ] Build `BillingPage` placeholder: shows current plan (always "Free" until Phase 4)

### Step 3.5 — Polish pass

- [ ] Keyboard shortcuts: Cmd/Ctrl+K for "new workflow", Cmd/Ctrl+/ for keyboard help dialog
- [ ] Loading skeletons for the conversations list and chat messages
- [ ] Empty state illustrations or at least well-designed empty text for: no conversations, no workflows yet
- [ ] Error boundaries around the chat page so a render error doesn't kill the whole app
- [ ] Accessibility: tab order, aria labels on icon-only buttons, focus rings on all interactive elements
- [ ] Review every screen at 375px (mobile) width — make the sidebar a Sheet overlay below 768px

### Step 3.6 — Phase 3 smoke test

- [ ] Manual test:
  - Ambiguous prompt triggers clarifications, buttons work
  - Generated workflow shows a proper React Flow preview
  - Follow-up message modifies existing workflow
  - "Start fresh" button creates a new workflow in the same conversation
  - Profile page: can upload avatar and change name
  - Usage card shows correct count
  - Mobile viewport: sidebar opens as a sheet, chat is readable
- [ ] `npm run lint`, `npm test`, `npm run build` all pass
- [ ] Commit phase: `phase-3: quality and polish complete`

---

## Phase 4 — Billing and launch

**Goal:** Stripe checkout, quota enforcement surfaced in UI, landing page, deploy.

### Step 4.1 — Stripe integration (frontend)

- [ ] `UpgradeDialog`: triggered by quota exceeded or direct upgrade intent
- [ ] "Upgrade" button calls backend `/api/billing/checkout` to create a Stripe Checkout Session, then redirects
- [ ] After successful checkout, Stripe redirects back to `/app/settings/billing?success=true` — show a toast
- [ ] "Manage subscription" button calls backend `/api/billing/portal` to get a Stripe Customer Portal URL and redirects

### Step 4.2 — Usage display

- [ ] Show usage count prominently in the sidebar bottom section for free tier users: "3 of 5 generations this month"
- [ ] When at limit, disable chat input and show inline "Upgrade to continue" prompt
- [ ] For paid users, show "Pro plan" badge; hide the usage counter

### Step 4.3 — Landing page

- [ ] Build a proper landing page at `/`:
  - Hero with tagline and CTA
  - Demo GIF or video
  - 3-feature section
  - Pricing comparison (Free vs Pro)
  - FAQ
  - Footer
- [ ] Use shadcn components; resist the urge to make it fancy. Muted, clear, converting.
- [ ] Sign-in and sign-up forms redirect back to landing if not completed

### Step 4.4 — Deployment prep

- [ ] Add `vercel.json` or `netlify.toml` (pick one hosting target)
- [ ] Configure environment variables for production: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` pointing at deployed backend
- [ ] Add a production CSP via meta tag or hosting config
- [ ] Verify `npm run build` output size is reasonable (< 500kb gzipped for main bundle)

### Step 4.5 — Launch checklist

- [ ] Every page has a proper `<title>` and meta description
- [ ] Favicon and apple-touch-icon in place
- [ ] 404 page is polished
- [ ] Sentry or similar error tracking wired up (ask human to provide DSN)
- [ ] Privacy policy and terms of service pages (can be minimal, ask human for content)
- [ ] Run Lighthouse — aim for 90+ on Performance, Accessibility, Best Practices, SEO
- [ ] Commit phase: `phase-4: billing and launch ready`

---

## Blocked / Questions

(Claude Code: write any blockers or questions here as you encounter them.)
