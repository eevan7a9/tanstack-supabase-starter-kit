import { createFileRoute } from '@tanstack/react-router'

import { AuthForm } from '#/components/auth/AuthForm'

export const Route = createFileRoute('/auth/register')({
  component: () => <AuthForm mode="register" />,
})
