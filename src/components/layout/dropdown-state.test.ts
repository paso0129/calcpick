import { describe, expect, it } from 'vitest';
import { nextDropdownOpen, type DropdownEvent } from './dropdown-state';

const run = (events: DropdownEvent[], initial = false) => events.reduce(nextDropdownOpen, initial);

// Browser event order for one tap on a touch screen: the pointer enters and leaves as a
// touch pointer, then the click fires.
const touchTap: DropdownEvent[] = [
  { type: 'pointerEnter', pointerType: 'touch' },
  { type: 'pointerLeave', pointerType: 'touch' },
  { type: 'toggle' },
];

describe('nextDropdownOpen', () => {
  it('opens on the first tap of a touch screen', () => {
    expect(run(touchTap)).toBe(true);
  });

  it('closes on the second tap of a touch screen', () => {
    expect(run([...touchTap, ...touchTap])).toBe(false);
  });

  it('treats a pen like touch: no hover open', () => {
    expect(run([{ type: 'pointerEnter', pointerType: 'pen' }])).toBe(false);
  });

  it('opens when a mouse enters and closes when it leaves', () => {
    expect(run([{ type: 'pointerEnter', pointerType: 'mouse' }])).toBe(true);
    expect(
      run([
        { type: 'pointerEnter', pointerType: 'mouse' },
        { type: 'pointerLeave', pointerType: 'mouse' },
      ]),
    ).toBe(false);
  });

  it('only opens on mouse enter, never closes an open menu', () => {
    expect(run([{ type: 'pointerEnter', pointerType: 'mouse' }], true)).toBe(true);
  });

  it('toggles on click or keyboard activation', () => {
    expect(run([{ type: 'toggle' }])).toBe(true);
    expect(run([{ type: 'toggle' }, { type: 'toggle' }])).toBe(false);
  });

  it('closes on Escape, focus leaving or an outside tap', () => {
    expect(run([{ type: 'close' }], true)).toBe(false);
  });
});
