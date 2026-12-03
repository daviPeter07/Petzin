import { act, renderHook } from '@testing-library/react';
import {
  withNuqsTestingAdapter,
  type UrlUpdateEvent,
} from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';
import { useUrlAction } from '@/hooks/use-url-action';

function renderUrlAction(searchParams: string) {
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
  const view = renderHook(() => useUrlAction('create'), {
    wrapper: withNuqsTestingAdapter({ searchParams, onUrlUpdate }),
  });
  return { ...view, onUrlUpdate };
}

describe('useUrlAction', () => {
  it('abre quando a URL pede a ação', () => {
    const { result } = renderUrlAction('?action=create');
    expect(result.current[0]).toBe(true);
  });

  it('ignora outra ação', () => {
    const { result } = renderUrlAction('?action=import');
    expect(result.current[0]).toBe(false);
  });

  it('abre pelo botão e, ao fechar, limpa a ação da URL', async () => {
    const { result, onUrlUpdate } = renderUrlAction('?action=create');

    await act(async () => result.current[1](false));

    expect(result.current[0]).toBe(false);
    await vi.waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    expect(
      onUrlUpdate.mock.calls.at(-1)?.[0].searchParams.get('action'),
    ).toBeNull();

    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
  });
});
