/**
 * Open/closed state of a header dropdown.
 *
 * Hover only applies to a real mouse. On a touch screen one tap fires pointer
 * events (pointerType "touch") and then a click; reacting to both would open
 * and immediately toggle the menu closed again, so touch only uses the click.
 */
export type DropdownEvent =
  | { type: 'pointerEnter'; pointerType: string }
  | { type: 'pointerLeave'; pointerType: string }
  | { type: 'toggle' }
  | { type: 'close' };

const HOVER_POINTER = 'mouse';

export function nextDropdownOpen(isOpen: boolean, event: DropdownEvent): boolean {
  switch (event.type) {
    case 'pointerEnter':
      return event.pointerType === HOVER_POINTER ? true : isOpen;
    case 'pointerLeave':
      return event.pointerType === HOVER_POINTER ? false : isOpen;
    case 'toggle':
      return !isOpen;
    case 'close':
      return false;
  }
}
