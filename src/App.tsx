import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'

import { ProtectedRoute } from '@/components/auth/protected-route'
import { AppShell } from '@/components/layout/app-shell'
import AppHomePage from '@/pages/app-home'
import AuthCallbackPage from '@/pages/auth-callback'
import ChatViewPage from '@/pages/chat-view'
import LandingPage from '@/pages/landing'
import NotFoundPage from '@/pages/not-found'
import SettingsBillingPage from '@/pages/settings-billing'
import SettingsProfilePage from '@/pages/settings-profile'
import SignInPage from '@/pages/sign-in'
import SignUpPage from '@/pages/sign-up'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/app" element={<AppHomePage />} />
              <Route path="/app/c/:id" element={<ChatViewPage />} />
              <Route path="/app/settings/profile" element={<SettingsProfilePage />} />
              <Route path="/app/settings/billing" element={<SettingsBillingPage />} />
              <Route
                path="/app/settings"
                element={<Navigate to="/app/settings/profile" replace />}
              />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  )
}

export default App
