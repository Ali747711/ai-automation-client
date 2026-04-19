import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { supabase } from '@/lib/supabase'

const CALLBACK_TIMEOUT_MS = 8000

function readCallbackError(): string | null {
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const queryParams = new URLSearchParams(window.location.search)
  const raw =
    hashParams.get('error_description') ??
    hashParams.get('error') ??
    queryParams.get('error_description') ??
    queryParams.get('error')
  return raw ? decodeURIComponent(raw.replace(/\+/g, ' ')) : null
}

export default function AuthCallbackPage() {
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    let settled = false

    const settle = (target: '/app' | '/sign-in') => {
      if (cancelled || settled) return
      settled = true
      navigate(target, { replace: true })
    }

    const callbackError = readCallbackError()
    if (callbackError) {
      toast.error(callbackError)
      settle('/sign-in')
      return
    }

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) settle('/app')
    })

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) settle('/app')
    })

    const timeout = window.setTimeout(() => {
      if (!settled) {
        toast.error('Sign in timed out. Please try again.')
        settle('/sign-in')
      }
    }, CALLBACK_TIMEOUT_MS)

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
      window.clearTimeout(timeout)
    }
  }, [navigate])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-muted-foreground">Completing sign in…</p>
    </div>
  )
}
