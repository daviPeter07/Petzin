import type { ReactNode } from 'react';

export type SearchOption = { value: string; label: string };

/** Opens a create form next to the field; the created record is selected right away. */
export type CreateAction = {
  /** Tooltip and accessible name of the + button, e.g. "Cadastrar nova espécie". */
  label: string;
  render: (args: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (option: SearchOption) => void;
  }) => ReactNode;
};
