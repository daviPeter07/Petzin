import { AppLogo } from '@/components/layout/app-logo';
import { AuthLandscape } from './components/auth-landscape';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden">
      <header className="relative z-10 px-6 pt-6 sm:px-10">
        <AppLogo />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pt-6 pb-40 sm:pb-56">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <AuthLandscape />
    </div>
  );
}
