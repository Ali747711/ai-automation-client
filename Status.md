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

- [ ] Confirm `pnpm dev` runs without errors
- [ ] Confirm shadcn is initialized (components.json exists, `src/components/ui/` has at least `button.tsx`)
- [ ] Confirm Tailwind v4 is wired (the default Vite page styles should reflect Tailwind classes)
- [ ] Confirm the `@/` alias works in both `vite.config.ts` and `tsconfig.json`
- [ ] Set up Vitest: install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, add `test` script to `package.json`, add `vitest.config.ts`, add one trivial passing test to verify
- [ ] Set up Prettier: add `.prettierrc` with reasonable defaults (semi: false, singleQuote: true, printWidth: 100)
- [ ] Create initial folder structure per CLAUDE.md section 4 (empty `hooks/`, `stores/`, `lib/`, `pages/`, `types/` folders with `.gitkeep` if empty)

### Step 1.2 — Supabase client and environment

- [ ] Create `src/lib/supabase.ts` exporting a single client initialized from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- [ ] Add type declarations in `src/types/database.ts` — for now just an empty `Database` type; will be populated after backend Phase 1 generates the schema
- [ ] Create `src/lib/api.ts` — a thin fetch wrapper that attaches the Supabase JWT to every request and throws typed errors
- [ ] Verify the Supabase client can initialize by logging its URL in dev mode (remove the log after verification)

### Step 1.3 — Routing and providers

- [ ] Add React Router v6 routes in `App.tsx`:
  - `/` — landing (placeholder)
  - `/sign-in` — sign in
  - `/sign-up` — sign up
  - `/auth/callback` — OAuth callback handler
  - `/app` — app home (redirects to new conversation)
  - `/app/c/:id` — chat view
  - `/app/settings/profile` — profile
  - `/app/settings/billing` — billing
  - `*` — 404
- [ ] Wrap app in `QueryClientProvider` (TanStack Query) and `<Toaster />` (sonner)
- [ ] Create a `ProtectedRoute` component that redirects unauthenticated users to `/sign-in`
- [ ] Placeholder page components for each route returning just the route name

### Step 1.4 — Auth flow

- [ ] Create `use-auth.ts` hook: returns `{ user, session, loading, signIn, signUp, signOut }`. Uses Supabase auth state listener to keep session in sync.
- [ ] Build `SignInForm` component in `components/auth/`: email + password fields, Google OAuth button, link to sign up
- [ ] Build `SignUpForm` component: email + password + confirm password, link to sign in
- [ ] Build `AuthCallback` page: handles the OAuth redirect, extracts session, redirects to `/app`
- [ ] Connect forms to `use-auth` hook, show errors with `sonner` toasts
- [ ] Verify end-to-end: sign up with email, confirm email in Supabase dashboard manually, sign in, land on `/app`

### Step 1.5 — App shell layout

- [ ] Build `AppShell` component: grid layout with `Sidebar` (left), `TopBar` (top), main content area
- [ ] Build `Sidebar` component with: collapse toggle, "New Workflow" button, "Conversations" section header, empty list state, user avatar dropdown at bottom
- [ ] Build `TopBar` component with: breadcrumb or current conversation title, placeholder for future actions
- [ ] Create `ui-store.ts` Zustand store with `sidebarCollapsed` and its toggle
- [ ] Implement dark mode as the default (set `dark` class on `html` element at app startup — light mode comes later)
- [ ] Verify layout looks clean at 1280px and 1920px widths; mobile is deferred

### Step 1.6 — Placeholder chat page

- [ ] Build `ChatPage` component rendered at `/app/c/:id` and `/app/new`
- [ ] Show a centered empty state with title, subtitle, 4 example starter buttons (hardcoded prompts)
- [ ] Build `ChatInput` component at the bottom: auto-resizing textarea, send button disabled until input has content, character counter
- [ ] Clicking a starter button or pressing Enter in the input does nothing yet (Phase 2) — just log to console
- [ ] Verify the chat page renders with correct spacing and typography per CLAUDE.md section 5

### Step 1.7 — Phase 1 smoke test

- [ ] Run `pnpm lint` — zero warnings
- [ ] Run `pnpm test` — all tests pass
- [ ] Run `pnpm build` — succeeds
- [ ] Manual test checklist:
  - Can sign up with email
  - Can sign in
  - Can sign out
  - Protected route redirects when signed out
  - Sidebar collapses and expands
  - Chat page renders empty state with example buttons
- [ ] Commit phase: `phase-1: foundation complete`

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
- [ ] `pnpm lint`, `pnpm test`, `pnpm build` all pass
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
- [ ] `pnpm lint`, `pnpm test`, `pnpm build` all pass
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
- [ ] Verify `pnpm build` output size is reasonable (< 500kb gzipped for main bundle)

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
