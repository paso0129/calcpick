/**
 * Open/closed state of the mobile menu, shared by every control that opens it
 * (the header menu button and the home page "Browse All Calculators" button).
 *
 * A tiny external store (used through useSyncExternalStore) so the state is
 * testable without a DOM. Closing returns focus to whichever control opened it.
 */
interface Focusable {
  focus(): void;
}

export interface MobileMenuStore {
  isOpen(): boolean;
  open(trigger: Focusable | null): void;
  close(): void;
  subscribe(listener: () => void): () => void;
}

export function createMobileMenuStore(): MobileMenuStore {
  let isOpen = false;
  let trigger: Focusable | null = null;
  const listeners = new Set<() => void>();

  const setOpen = (next: boolean): boolean => {
    if (next === isOpen) return false;
    isOpen = next;
    listeners.forEach((listener) => listener());
    return true;
  };

  return {
    isOpen: () => isOpen,
    open: (from) => {
      trigger = from;
      setOpen(true);
    },
    close: () => {
      if (!setOpen(false)) return;
      trigger?.focus();
      trigger = null;
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

interface ClickInfo {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/**
 * Whether a click on a "browse calculators" link should open the mobile menu
 * instead of following the link. Wide screens (full header nav) and modified
 * clicks (new tab/window) keep normal link behavior.
 */
export function shouldOpenMenuOnClick(click: ClickInfo, isDesktopNav: boolean): boolean {
  const isModified = click.metaKey || click.ctrlKey || click.shiftKey || click.altKey;
  return !isDesktopNav && click.button === 0 && !isModified;
}
