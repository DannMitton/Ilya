/**
 * A line break inside a paragraph (Shift and Return) reaches a paste from Google Docs and from Word as U+000B, and from some Mac programs as
 * U+2028. A text field draws neither as a new line, so two lines of verse became one. One character for one, so that a caret keeps its place.
 */
export const oneLineEnd = (text: string): string => text.replace(/[\v\f\u0085\u2028\u2029]/g, '\n');

/** How many lines of verse a text has. A blank line is not one. */
export const verseLineCount = (text: string): number => text.split('\n').filter((line) => line.trim() !== '').length;
