import type { ReactNode } from 'react';
import { Card, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/** Wraps a screen's skeleton so screen readers announce the loading once. */
export function SkeletonRegion({
  label = 'Carregando',
  className,
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn('flex flex-1 flex-col gap-6', className)}
    >
      {children}
    </div>
  );
}

export function PageHeaderSkeleton({ actions = 0 }: { actions?: number }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      {actions > 0 && (
        <div className="flex items-center gap-2">
          {Array.from({ length: actions }, (_, index) => (
            <Skeleton key={index} className="h-9 w-36 rounded-lg" />
          ))}
        </div>
      )}
    </div>
  );
}

export function KpiCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <Card
          key={index}
          className="items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
        >
          <Skeleton className="size-10 shrink-0 rounded-xl sm:size-12" />
          <div className="w-full min-w-0 flex-1 space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3 w-36" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function ChartCardSkeleton({ className }: { className?: string }) {
  return (
    <Card className={className}>
      <CardHeader className="gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-60 max-w-full" />
      </CardHeader>
      <div className="px-4">
        <Skeleton className="h-52 w-full rounded-lg" />
      </div>
    </Card>
  );
}

export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <Card className="gap-0 py-0">
      <div className="flex items-center justify-between gap-3 border-b p-4">
        <Skeleton className="h-9 w-64 max-w-full rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
      </div>
      <div className="divide-y">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-4 py-3.5">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="ml-auto h-4 w-1/5" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** A details page: back link, title with actions, a field card and two list cards. */
export function DetailsSkeleton({
  label = 'Carregando detalhes',
}: {
  label?: string;
}) {
  return (
    <SkeletonRegion label={label}>
      <Skeleton className="h-5 w-44" />
      <PageHeaderSkeleton actions={2} />
      <Card className="gap-4 py-5">
        <div className="border-b px-5 pb-4">
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="grid gap-4 px-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-5 w-32" />
            </div>
          ))}
        </div>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Card key={index} className="gap-4 py-5">
            <div className="border-b px-5 pb-4">
              <Skeleton className="h-5 w-36" />
            </div>
            <div className="space-y-3 px-5">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-5 w-3/5" />
            </div>
          </Card>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** The kennels board: header, KPIs and a grid of kennel cards. */
export function KennelsSkeleton() {
  return (
    <SkeletonRegion label="Carregando canis">
      <PageHeaderSkeleton />
      <KpiCardsSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {Array.from({ length: 15 }, (_, index) => (
          <Card key={index} className="gap-3 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="mt-3 h-8 w-full" />
          </Card>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/** The dashboard: header with period and action, KPIs and four chart cards. */
export function DashboardSkeleton() {
  return (
    <SkeletonRegion label="Carregando painel">
      <PageHeaderSkeleton actions={2} />
      <KpiCardsSkeleton />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCardSkeleton className="lg:col-span-2" />
        <ChartCardSkeleton />
        <ChartCardSkeleton className="lg:col-span-2" />
        <ChartCardSkeleton />
      </div>
    </SkeletonRegion>
  );
}
