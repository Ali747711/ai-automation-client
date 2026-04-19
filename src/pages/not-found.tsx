import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-2 p-8">
      <p className="text-sm text-muted-foreground">404 — not found</p>
      <Link to="/" className="text-sm underline">
        Back to home
      </Link>
    </div>
  )
}
