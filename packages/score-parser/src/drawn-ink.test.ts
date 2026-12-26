import { describe, expect, it } from 'vitest';
import { eventLeft, inkTop, tacetLeft } from './drawn-ink';

/** The same markup with every element's attributes in the opposite order: the ink has not moved, so no answer may change. */
const reversed = (markup: string): string =>
  markup.replace(/<([a-z]+)((?: [\w:-]+="[^"]*")+)/g, (_, name: string, attrs: string) => `<${name} ${[...attrs.matchAll(/[\w:-]+="[^"]*"/g)].map((m) => m[0]).reverse().join(' ')}`);

const NOTE = [
  '<line x1="0" y1="40" x2="300" y2="40" stroke="#000"/>',
  '<g data-event-id="a"><rect data-hit="a" x="80" y="0" width="40" height="90" fill="transparent"/><ellipse cx="104" cy="60" rx="6" ry="4"/><rect x="95" y="50" width="2" height="9" fill="#000"/><text x="97" y="58" font-size="20">x</text></g>',
  '<g pointer-events="none"><rect data-verse-hit="r~v2" x="140" y="0" width="40" height="90" fill="transparent"/><rect x="155" y="44" width="12" height="4" fill="#000"/></g>',
  '<g data-tacet="7-9"><line x1="210" y1="48" x2="280" y2="48" stroke="#000"/><text x="240" y="30" text-anchor="middle" font-size="12">3</text></g>',
  '<path d="M 100 20 Q 120 5 140 20" fill="#000"/><path d="M 100 1 L 140 1"/>',
].join('\n');

describe.each([['as written', NOTE], ['with every attribute in another order', reversed(NOTE)]])('the ink of a drawn system, %s', (_, markup) => {
  it('finds the left end of a note, of a rest in a later verse, and of a run of silent bars', () => {
    expect(eventLeft(markup, 'a')).toBe(95);
    expect(eventLeft(markup, 'r~v2')).toBe(155);
    expect(eventLeft(markup, 'b')).toBeUndefined();
    expect(tacetLeft(markup, 7)).toBe(210);
    expect(tacetLeft(markup, 8)).toBeUndefined();
  });

  it('finds the top of the ink over a stretch, and counts neither a hit rectangle nor a path with no paint', () => {
    expect(inkTop(markup, 90, 145)).toBe(5);
    expect(inkTop(markup, 150, 170)).toBe(40);
    expect(inkTop(markup, 210, 280)).toBe(30 - 0.75 * 12);
    expect(inkTop(markup, 400, 500)).toBe(Infinity);
  });
});
