import type { LucideIcon } from 'lucide-react';

type DashboardEmptyProps = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export function DashboardEmpty({
  icon: Icon,
  title,
  description,
}: DashboardEmptyProps) {
  return (
    <div className="flex min-h-48 flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
      <span className="bg-primary/10 text-primary grid size-11 place-items-center rounded-xl">
        <Icon className="size-5" />
      </span>
      <p className="font-medium">{title}</p>
      <p className="text-muted-foreground max-w-xs text-sm">{description}</p>
    </div>
  );
}
