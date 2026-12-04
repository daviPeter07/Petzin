import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type PrimaryActionProps = {
  href: string;
  label: string;
};

/** The screen's main action: a button in the header, and a floating + on phones. */
export function PrimaryAction({ href, label }: PrimaryActionProps) {
  return (
    <>
      <Link
        href={href}
        className={cn(buttonVariants({ size: 'lg' }), 'hidden md:inline-flex')}
      >
        <PlusIcon />
        {label}
      </Link>
      <Link
        href={href}
        aria-label={label}
        className="bg-primary text-primary-foreground focus-visible:ring-ring fixed right-4 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-30 grid size-14 place-items-center rounded-full shadow-lg transition-transform outline-none focus-visible:ring-3 active:scale-95 motion-reduce:transition-none md:hidden print:hidden"
      >
        <PlusIcon aria-hidden className="size-6" />
      </Link>
    </>
  );
}
