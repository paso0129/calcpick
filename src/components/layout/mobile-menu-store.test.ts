import { describe, expect, it, vi } from 'vitest';
import { createMobileMenuStore, shouldOpenMenuOnClick } from './mobile-menu-store';

const trigger = () => ({ focus: vi.fn() });

describe('mobile menu store', () => {
  it('starts closed', () => {
    expect(createMobileMenuStore().isOpen()).toBe(false);
  });

  it('is shared: opening from the hero button opens it for the header too', () => {
    const store = createMobileMenuStore();
    const headerListener = vi.fn();
    store.subscribe(headerListener);

    store.open(trigger());

    expect(store.isOpen()).toBe(true);
    expect(headerListener).toHaveBeenCalledTimes(1);
  });

  it('returns focus to whichever button opened it', () => {
    const store = createMobileMenuStore();
    const heroButton = trigger();

    store.open(heroButton);
    store.close();

    expect(store.isOpen()).toBe(false);
    expect(heroButton.focus).toHaveBeenCalledTimes(1);
  });

  it('does not notify or refocus when nothing changes', () => {
    const store = createMobileMenuStore();
    const listener = vi.fn();
    store.subscribe(listener);

    store.close();

    expect(listener).not.toHaveBeenCalled();
  });

  it('stops notifying after unsubscribe', () => {
    const store = createMobileMenuStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    unsubscribe();
    store.open(trigger());

    expect(listener).not.toHaveBeenCalled();
  });
});

describe('shouldOpenMenuOnClick', () => {
  const plainClick = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

  it('opens the menu on a plain click while the menu button is shown (below lg)', () => {
    expect(shouldOpenMenuOnClick(plainClick, false)).toBe(true);
  });

  it('follows the link on wide screens where the header shows the full nav', () => {
    expect(shouldOpenMenuOnClick(plainClick, true)).toBe(false);
  });

  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const)(
    'follows the link when %s is held (open in new tab/window)',
    (modifier) => {
      expect(shouldOpenMenuOnClick({ ...plainClick, [modifier]: true }, false)).toBe(false);
    },
  );

  it('follows the link on a non-primary button', () => {
    expect(shouldOpenMenuOnClick({ ...plainClick, button: 1 }, false)).toBe(false);
  });
});
