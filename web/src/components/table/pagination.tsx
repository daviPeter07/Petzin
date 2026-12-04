'use client';

import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { pageRange } from '@/utils/table';

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
};

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  return (
    <nav
      aria-label="Paginação"
      className={cn('flex items-center justify-center gap-1', className)}
    >
      <Button
        variant="outline"
        size="icon"
        className="hidden size-9 sm:inline-flex"
        onClick={() => onPageChange(1)}
        disabled={isFirst}
        aria-label="Primeira página"
      >
        <ChevronsLeftIcon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="size-9"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={isFirst}
        aria-label="Página anterior"
      >
        <ChevronLeftIcon />
      </Button>

      {pageRange(currentPage, totalPages).map((page, index) =>
        page === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            aria-hidden
            className="text-muted-foreground grid size-9 place-items-center"
          >
            …
          </span>
        ) : (
          <Button
            key={page}
            variant={page === currentPage ? 'default' : 'outline'}
            size="icon"
            className="size-9"
            aria-label={`Página ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
            onClick={() => page !== currentPage && onPageChange(page)}
          >
            {page}
          </Button>
        ),
      )}

      <Button
        variant="outline"
        size="icon"
        className="size-9"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={isLast}
        aria-label="Próxima página"
      >
        <ChevronRightIcon />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="hidden size-9 sm:inline-flex"
        onClick={() => onPageChange(totalPages)}
        disabled={isLast}
        aria-label="Última página"
      >
        <ChevronsRightIcon />
      </Button>
    </nav>
  );
}

type PaginationInfoProps = {
  currentPage: number;
  perPage: number;
  total: number;
};

export function PaginationInfo({
  currentPage,
  perPage,
  total,
}: PaginationInfoProps) {
  return (
    <p className="text-muted-foreground text-xs sm:text-sm">
      {paginationSummary(currentPage, perPage, total)}
    </p>
  );
}

function paginationSummary(
  currentPage: number,
  perPage: number,
  total: number,
) {
  if (total === 0) return 'Nenhum registro';
  if (total === 1) return '1 registro';

  const start = Math.min((currentPage - 1) * perPage + 1, total);
  const end = Math.min(currentPage * perPage, total);
  return start === 1 && end === total
    ? `${total} registros`
    : `${start}–${end} de ${total} registros`;
}
