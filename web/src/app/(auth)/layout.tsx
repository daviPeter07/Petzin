import { PawPrintIcon } from 'lucide-react';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <main className="bg-muted/40 flex flex-1 flex-col items-center justify-center gap-6 p-6">
      <div className="flex items-center gap-2 text-lg font-semibold">
        <PawPrintIcon className="size-6" />
        PetzIn
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
