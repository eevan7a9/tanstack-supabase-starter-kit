import { useForm } from '@tanstack/react-form'
import { UserKey, UserPen } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Separator } from '#/components/ui/separator'
import { Link } from '@tanstack/react-router'

type AuthMode = 'login' | 'register'

const fields = {
  login: [
    { name: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      autocomplete: 'current-password',
    },
  ],
  register: [
    {
      name: 'username',
      label: 'Username',
      type: 'text',
      autocomplete: 'username',
    },
    { name: 'email', label: 'Email', type: 'email', autocomplete: 'email' },
    {
      name: 'password',
      label: 'Password',
      type: 'password',
      autocomplete: 'new-password',
    },
    {
      name: 'confirmPassword',
      label: 'Confirm Password',
      type: 'password',
      autocomplete: 'new-password',
    },
  ],
} as const

export function AuthForm({ mode }: { mode: AuthMode }) {
  const isLogin = mode === 'login'
  const form = useForm({
    defaultValues: isLogin
      ? { email: '', password: '' }
      : { username: '', email: '', password: '', confirmPassword: '' },
    onSubmit: () => undefined,
  })

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:py-16">
      <Card className="w-full max-w-md border-[var(--line)] bg-[var(--surface-strong)] shadow-none">
        <CardHeader className="gap-4 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[var(--sand)] text-[var(--palm)]">
            {isLogin ? (
              <UserKey size={27} strokeWidth={1.8} />
            ) : (
              <UserPen size={27} strokeWidth={1.8} />
            )}
          </div>
          <h1 className="m-0 font-serif text-3xl font-bold text-[var(--sea-ink)]">
            {isLogin ? 'Login Page' : 'Registration Page'}
          </h1>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-5"
            onSubmit={(event) => {
              event.preventDefault()
              event.stopPropagation()
              form.handleSubmit()
            }}
          >
            {fields[mode].map((fieldConfig) => (
              <form.Field key={fieldConfig.name} name={fieldConfig.name}>
                {(field) => (
                  <div className="space-y-2">
                    <Label
                      htmlFor={field.name}
                      className="font-semibold text-[var(--sea-ink)]"
                    >
                      {fieldConfig.label}
                    </Label>
                    <Input
                      id={field.name}
                      name={field.name}
                      type={fieldConfig.type}
                      autoComplete={fieldConfig.autocomplete}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  </div>
                )}
              </form.Field>
            ))}
            <Button type="submit" className="h-11 w-full text-base">
              {isLogin ? 'Login' : 'Register'}
            </Button>
          </form>
          <Separator className="my-6" />
          <div className="space-y-3 text-center text-sm text-[var(--sea-ink-soft)]">
            <p className="m-0">
              {isLogin ? 'Forgot your password?' : 'Already have an account?'}{' '}
              {isLogin ? (
                <span className="font-semibold text-[var(--link-ink)]">
                  Reset it here
                </span>
              ) : (
                <Link to="/auth/login" className="font-semibold">
                  Login here
                </Link>
              )}
            </p>
            <p className="m-0">
              {isLogin
                ? "Don't have an account?"
                : 'If you forgot your password, reset it here.'}{' '}
              <Link
                to={isLogin ? '/auth/register' : '/auth/login'}
                className="font-semibold"
              >
                {isLogin ? 'Register here' : 'Login here'}
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
