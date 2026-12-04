import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RegisterForm } from './components/register-form';

export const metadata: Metadata = { title: 'Criar conta' };

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
