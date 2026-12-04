import { PawPrintIcon } from 'lucide-react';
import { AuthLandscape } from './components/auth-landscape';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden">
      <header className="relative z-10 flex items-center gap-3 px-6 pt-6 sm:px-10">
        <span className="bg-primary text-primary-foreground flex size-10 items-center justify-center rounded-xl">
          <PawPrintIcon className="size-5" />
        </span>
        <div className="leading-tight">
          <p className="font-heading text-lg font-bold">PetzIn</p>
          <p className="text-muted-foreground text-sm">Hotel para pets</p>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pt-6 pb-40 sm:pb-56">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <AuthLandscape />
    </div>
  );
}
