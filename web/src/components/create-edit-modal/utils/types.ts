import type { FormEvent, ReactNode } from 'react';

export type ModalMode = 'create' | 'edit';
export type ModalSize = 'sm' | 'md' | 'lg';

export type CreateEditModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: ModalMode;
  title: string;
  description?: string;
  /** Overrides "Criar" / "Salvar alterações". */
  submitLabel?: string;
  isSubmitting?: boolean;
  /** API error shown above the fields, never as a toast. */
  error?: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  size?: ModalSize;
  columns?: 1 | 2;
  children: ReactNode;
};
