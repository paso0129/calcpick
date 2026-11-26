'use client';

import { createContext, useContext, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { createMobileMenuStore, type MobileMenuStore } from './mobile-menu-store';

const MobileMenuContext = createContext<MobileMenuStore | null>(null);

export function MobileMenuProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createMobileMenuStore);
  return <MobileMenuContext.Provider value={store}>{children}</MobileMenuContext.Provider>;
}

const SERVER_SNAPSHOT = () => false;

export function useMobileMenu() {
  const store = useContext(MobileMenuContext);
  if (!store) {
    throw new Error('useMobileMenu must be used inside <MobileMenuProvider> (see src/app/layout.tsx)');
  }
  const isOpen = useSyncExternalStore(store.subscribe, store.isOpen, SERVER_SNAPSHOT);
  return { isOpen, open: store.open, close: store.close };
}
