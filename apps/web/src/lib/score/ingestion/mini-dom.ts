/**
 * The XML reader the app's tests use, which is the score parser's own
 * (`mini-xml.test-support.ts`). Only tests import this; it keeps its path so
 * that they need not change.
 */
export { MiniEl, parseXml, type MiniNode } from '@ilya/score-parser/src/mini-xml.test-support';
