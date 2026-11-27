'use client';

import { useEffect, useState } from 'react';

/**
 * Keeps a flag on once it turns on, until `resetWhen` is true.
 * Lets a result cell stay put while a user clears a field to retype it.
 */
export function useStickyFlag(active: boolean, resetWhen: boolean): boolean {
  const [sticky, setSticky] = useState(false);
  useEffect(() => {
    if (active) setSticky(true);
    else if (resetWhen) setSticky(false);
  }, [active, resetWhen]);
  return active || sticky;
}
