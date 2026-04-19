import { useLocation, useParams } from 'react-router-dom'

function titleFor(pathname: string, params: Record<string, string | undefined>): string {
  if (pathname.startsWith('/app/c/')) {
    return params.id && params.id !== 'new' ? 'Conversation' : 'New workflow'
  }
  if (pathname.startsWith('/app/settings/profile')) return 'Profile'
  if (pathname.startsWith('/app/settings/billing')) return 'Billing'
  return 'n8n.gen'
}

export function TopBar() {
  const location = useLocation()
  const params = useParams()
  const title = titleFor(location.pathname, params)

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b px-4">
      <h1 className="truncate text-sm font-medium">{title}</h1>
      <div className="flex items-center gap-1">{/* future actions */}</div>
    </header>
  )
}
