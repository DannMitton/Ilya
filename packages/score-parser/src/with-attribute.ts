import { escAttr } from './printed-marks';

/** A drawn mark with one attribute more on its first tag. The value goes in through a function, so a `$` in an id is literal. */
export function withAttribute(markup: string, name: string, value: string): string {
  return markup.replace(/^<(\w+) /, (_m, tag: string) => `<${tag} ${name}="${escAttr(value)}" `);
}
