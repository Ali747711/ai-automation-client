import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const signInWithPassword = vi.fn()
const signUp = vi.fn()
const signOut = vi.fn()
const signInWithOAuth = vi.fn()
const getSession = vi.fn()
const onAuthStateChange = vi.fn()
const unsubscribe = vi.fn()

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: (...args: unknown[]) => getSession(...args),
      onAuthStateChange: (...args: unknown[]) => onAuthStateChange(...args),
      signInWithPassword: (...args: unknown[]) => signInWithPassword(...args),
      signUp: (...args: unknown[]) => signUp(...args),
      signOut: (...args: unknown[]) => signOut(...args),
      signInWithOAuth: (...args: unknown[]) => signInWithOAuth(...args),
    },
  },
}))

const { useAuth } = await import('./use-auth')

afterEach(() => {
  vi.clearAllMocks()
})

function primeDefaults() {
  getSession.mockResolvedValue({ data: { session: null } })
  onAuthStateChange.mockImplementation(() => ({
    data: { subscription: { unsubscribe } },
  }))
  signInWithPassword.mockResolvedValue({ error: null })
  signUp.mockResolvedValue({ data: { session: null }, error: null })
  signOut.mockResolvedValue({ error: null })
  signInWithOAuth.mockResolvedValue({ error: null })
}

describe('useAuth', () => {
  it('resolves loading after session lookup', async () => {
    primeDefaults()
    const { result } = renderHook(() => useAuth())
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.session).toBeNull()
    expect(result.current.user).toBeNull()
  })

  it('calls signInWithPassword with credentials', async () => {
    primeDefaults()
    const { result } = renderHook(() => useAuth())
    await waitFor(() => expect(result.current.loading).toBe(false))
    await act(async () => {
      await result.current.signIn('user@example.com', 'secret123')
    })
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret123',
    })
  })

  it('surfaces signUp needsEmailConfirmation when session is null', async () => {
    primeDefaults()
    const { result } = renderHook(() => useAuth())
    await waitFor(() => expect(result.current.loading).toBe(false))
    let outcome: { needsEmailConfirmation: boolean } | undefined
    await act(async () => {
      outcome = await result.current.signUp('user@example.com', 'secret123')
    })
    expect(outcome).toEqual({ needsEmailConfirmation: true })
  })

  it('throws with the Supabase error message on failure', async () => {
    primeDefaults()
    signInWithPassword.mockResolvedValueOnce({ error: { message: 'Invalid login' } })
    const { result } = renderHook(() => useAuth())
    await waitFor(() => expect(result.current.loading).toBe(false))
    await expect(result.current.signIn('a@b.c', 'bad')).rejects.toThrow('Invalid login')
  })
})
