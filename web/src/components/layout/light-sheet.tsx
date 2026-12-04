'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

type LightSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  className?: string;
  children: ReactNode;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Bottom sheet for phones. The content mounts once, when the browser is idle, and
 * opening only slides it in with a transform, so the dock's menu opens without lag.
 */
export function LightSheet({
  open,
  onOpenChange,
  title,
  className,
  children,
}: LightSheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [idleReady, setIdleReady] = useState(false);

  useEffect(() => {
    const ready = () => setIdleReady(true);
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(ready, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(ready, 500);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!open) return;

    const returnFocus = document.activeElement as HTMLElement | null;
    // The panel itself, not the first field, so the phone keyboard stays closed.
    panelRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      returnFocus?.focus({ preventScroll: true });
    };
  }, [open, onOpenChange]);

  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || !panelRef.current) return;

    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
    );
    const first = focusable[0];
    const last = focusable.at(-1);

    if (!first || !last) {
      event.preventDefault();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open && !idleReady) return null;

  return createPortal(
    <>
      <div
        aria-hidden
        onClick={() => onOpenChange(false)}
        className={cn(
          'fixed inset-0 z-50 touch-none bg-black/50 transition-opacity duration-300 motion-reduce:transition-none',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
        onKeyDown={trapTab}
        className={cn(
          'bg-background fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col overscroll-contain rounded-t-2xl border-t shadow-lg outline-none',
          'duration-300 ease-out motion-reduce:transition-none',
          open
            ? 'visible translate-y-0 transition-[translate]'
            : 'invisible translate-y-full transition-[translate,visibility]',
          className,
        )}
      >
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>
        {children}
      </div>
    </>,
    document.body,
  );
}
