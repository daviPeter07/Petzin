'use client';

import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  FilterXIcon,
  SlidersHorizontalIcon,
  type LucideIcon,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { LightSheet } from '@/components/layout/light-sheet';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { TableState } from '@/hooks/use-table-state';
import {
  PrimaryActionButton,
  PrimaryActionFab,
  type PrimaryActionProps,
} from '@/components/layout/primary-action';
import { cn } from '@/lib/utils';
import { ColumnFilter, type ColumnFilterConfig } from './column-filter';
import { DeleteConfirmDialog, type DeleteTexts } from './delete-confirm-dialog';
import { Pagination, PaginationInfo } from './pagination';
import { TableActions } from './table-actions';

export type ServerColumn<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  sortKey?: string;
  filter?: ColumnFilterConfig;
  className?: string;
};

type ServerTableProps<T extends { id: string }> = {
  title: string;
  columns: ServerColumn<T>[];
  rows: T[];
  total: number;
  lastPage: number;
  state: TableState;
  isLoading?: boolean;
  isFetching?: boolean;
  /** Filters outside the columns, like the period; shown above the table and in the phone sheet. */
  toolbar?: ReactNode;
  /** "Novo tutor": button at the left of the toolbar on desktop, floating + on phones. */
  primaryAction?: PrimaryActionProps;
  itemName: (row: T) => string;
  onView?: (row: T) => void;
  onEdit?: (row: T) => void;
  onDelete?: (row: T) => Promise<void> | void;
  /** Rows the delete action applies to (a reservation can only be cancelled before check-in). */
  canDelete?: (row: T) => boolean;
  deleteTexts?: DeleteTexts & { actionLabel?: string; icon?: LucideIcon };
};

const SKELETON_ROWS = 6;

export function ServerTable<T extends { id: string }>({
  title,
  columns,
  rows,
  total,
  lastPage,
  state,
  isLoading = false,
  isFetching = false,
  toolbar,
  primaryAction,
  itemName,
  onView,
  onEdit,
  onDelete,
  canDelete = () => true,
  deleteTexts = {
    title: `Excluir registro`,
    description:
      'Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.',
  },
}: ServerTableProps<T>) {
  const [deleteRow, setDeleteRow] = useState<T | null>(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const showActions = Boolean(onView || onEdit || onDelete);
  const filterColumns = columns.filter((column) => column.filter);
  const hasFilters = filterColumns.length > 0 || Boolean(toolbar);
  const columnCount = columns.length + (showActions ? 1 : 0);

  const actionsFor = (row: T, className?: string) => (
    <TableActions
      className={className}
      itemName={itemName(row)}
      onView={onView && (() => onView(row))}
      onEdit={onEdit && (() => onEdit(row))}
      onDelete={
        onDelete && canDelete(row) ? () => setDeleteRow(row) : undefined
      }
      deleteLabel={deleteTexts.actionLabel}
      deleteIcon={deleteTexts.icon}
    />
  );

  const filterFor = (column: ServerColumn<T>, variant?: 'underline') =>
    column.filter && (
      <ColumnFilter
        config={column.filter}
        label={column.header}
        variant={variant}
        value={state.filters[column.filter.key] ?? ''}
        onChange={(value) => state.setFilter(column.filter!.key, value)}
      />
    );

  const clearFiltersButton = state.hasActiveFilters && (
    <Button variant="ghost" size="sm" onClick={state.clearFilters}>
      <FilterXIcon />
      Limpar filtros
    </Button>
  );

  return (
    <section aria-label={title} className="space-y-4">
      <div
        className={cn(
          'hidden items-center gap-2',
          (hasFilters || primaryAction) && 'md:flex',
        )}
      >
        {primaryAction && <PrimaryActionButton {...primaryAction} />}
        <div className="ml-auto flex items-center gap-2">
          {clearFiltersButton}
          {toolbar}
        </div>
      </div>
      {primaryAction && <PrimaryActionFab {...primaryAction} />}

      <div
        className={cn(
          'flex items-center justify-between gap-3 md:hidden',
          !hasFilters && 'hidden',
        )}
      >
        <p className="text-muted-foreground text-sm">
          {state.hasActiveFilters ? 'Filtros aplicados' : 'Sem filtros'}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsFiltersOpen(true)}
        >
          <SlidersHorizontalIcon />
          Filtros
          {state.hasActiveFilters && (
            <span aria-hidden className="bg-primary size-2 rounded-full" />
          )}
        </Button>
      </div>

      <div className="bg-card hidden overflow-x-auto rounded-xl border md:block">
        <table className="w-full text-sm">
          <thead className="from-primary/10 dark:from-muted to-card bg-linear-to-b">
            <tr className="border-b">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={ariaSort(state, column.sortKey)}
                  className={cn(
                    'px-4 pt-3 pb-2 text-left align-top font-semibold whitespace-nowrap',
                    column.filter && 'min-w-32',
                    column.className,
                  )}
                >
                  <SortableHeader column={column} state={state} />
                  {column.filter && (
                    <div className="mt-1">{filterFor(column, 'underline')}</div>
                  )}
                </th>
              ))}
              {showActions && (
                <th
                  scope="col"
                  className="text-muted-foreground w-32 px-4 pt-3 pb-2 text-right align-top font-medium"
                >
                  Ações
                </th>
              )}
            </tr>
          </thead>
          <tbody
            aria-busy={isFetching || isLoading}
            className={cn(
              'transition-opacity',
              isFetching && !isLoading && 'opacity-60',
            )}
          >
            {isLoading ? (
              Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <tr key={index} className="border-b last:border-0">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <td key={cell} className="px-4 py-3">
                      <Skeleton className="h-5 w-full max-w-40" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columnCount}>
                  <EmptyResults state={state} />
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.id}
                  className={cn(
                    'hover:bg-primary/5 border-b transition-colors last:border-0',
                    index % 2 === 0 ? 'bg-muted/50' : 'bg-card',
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn('px-4 py-3', column.className)}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                  {showActions && (
                    <td className="px-4 py-2">{actionsFor(row)}</td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ul
        className={cn(
          'space-y-2 transition-opacity md:hidden',
          isFetching && !isLoading && 'opacity-60',
        )}
      >
        {isLoading ? (
          Array.from({ length: 4 }, (_, index) => (
            <li key={index}>
              <Skeleton className="h-32 w-full rounded-xl" />
            </li>
          ))
        ) : rows.length === 0 ? (
          <li className="bg-card rounded-xl border">
            <EmptyResults state={state} />
          </li>
        ) : (
          rows.map((row) => (
            <li key={row.id} className="bg-card rounded-xl border p-3">
              <dl>
                {columns.map((column) => (
                  <div
                    key={column.key}
                    className="flex items-center justify-between gap-3 py-1"
                  >
                    <dt className="text-muted-foreground text-xs">
                      {column.header}
                    </dt>
                    <dd className="text-right text-sm font-medium">
                      {column.cell(row)}
                    </dd>
                  </div>
                ))}
              </dl>
              {showActions && actionsFor(row, 'mt-2 border-t pt-2')}
            </li>
          ))
        )}
      </ul>

      {isLoading ? (
        <Skeleton className="h-9 w-full max-w-sm" />
      ) : (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <PaginationInfo
            currentPage={state.page}
            perPage={state.perPage}
            total={total}
          />
          {lastPage > 1 && (
            <Pagination
              currentPage={state.page}
              totalPages={lastPage}
              onPageChange={state.setPage}
            />
          )}
        </div>
      )}

      <LightSheet
        open={isFiltersOpen}
        onOpenChange={setIsFiltersOpen}
        title="Filtros"
      >
        <div className="grid gap-4 px-4 pb-6">
          {toolbar && (
            <div className="grid gap-1.5">
              <span className="text-sm font-medium">Período</span>
              {toolbar}
            </div>
          )}
          {filterColumns.map((column) => (
            <div key={column.key} className="grid gap-1.5">
              <span className="text-sm font-medium">{column.header}</span>
              {filterFor(column)}
            </div>
          ))}
          {state.hasActiveFilters && (
            <Button variant="outline" onClick={state.clearFilters}>
              <FilterXIcon />
              Limpar filtros
            </Button>
          )}
        </div>
      </LightSheet>

      <DeleteConfirmDialog
        open={deleteRow !== null}
        onOpenChange={(open) => !open && setDeleteRow(null)}
        {...deleteTexts}
        itemName={deleteRow ? itemName(deleteRow) : undefined}
        onConfirm={async () => {
          if (deleteRow && onDelete) await onDelete(deleteRow);
        }}
      />
    </section>
  );
}

function ariaSort(state: TableState, sortKey?: string) {
  if (!sortKey || state.sort !== sortKey) return undefined;
  return state.order === 'asc' ? 'ascending' : 'descending';
}

// Click cycle: largest first → smallest first → default order.
function SortableHeader<T>({
  column,
  state,
}: {
  column: ServerColumn<T>;
  state: TableState;
}) {
  if (!column.sortKey) return <>{column.header}</>;

  const sortKey = column.sortKey;
  const current = state.sort === sortKey ? state.order : null;
  const Icon =
    current === 'desc'
      ? ArrowDownIcon
      : current === 'asc'
        ? ArrowUpIcon
        : ArrowUpDownIcon;

  const next = () => {
    if (current === null) state.setSort(sortKey, 'desc');
    else if (current === 'desc') state.setSort(sortKey, 'asc');
    else state.clearSort();
  };

  return (
    <button
      type="button"
      onClick={next}
      className="focus-visible:ring-ring inline-flex items-center gap-1.5 rounded-sm outline-none focus-visible:ring-2"
    >
      {column.header}
      <Icon aria-hidden className={cn('size-3.5', !current && 'opacity-50')} />
    </button>
  );
}

function EmptyResults({ state }: { state: TableState }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <p className="text-muted-foreground text-sm">
        {state.hasActiveFilters
          ? 'Nenhum registro corresponde aos filtros.'
          : 'Nenhum registro ainda.'}
      </p>
      {state.hasActiveFilters && (
        <Button variant="outline" size="sm" onClick={state.clearFilters}>
          <FilterXIcon />
          Limpar filtros
        </Button>
      )}
    </div>
  );
}
