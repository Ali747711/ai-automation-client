import { SignUpForm } from '@/components/auth/sign-up-form'

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-lg font-semibold text-foreground">Create an account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Start generating n8n workflows in seconds.
          </p>
        </div>
        <SignUpForm />
      </div>
    </div>
  )
}
