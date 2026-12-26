/** The notation fonts the app ships, prepared as it prepares them. */
import { readFileSync } from 'node:fs';
import { prepareSmuflFont, type PreparedSmuflFont } from './smufl-metadata';

const fonts = new URL('../../../apps/web/static/fonts/', import.meta.url);

export const preparedFont = (path: string, fallback?: PreparedSmuflFont): PreparedSmuflFont =>
	prepareSmuflFont(JSON.parse(readFileSync(new URL(path, fonts), 'utf8')), fallback);

export const bravura = preparedFont('bravura/bravura_metadata.json');
export const maestro = preparedFont('finale-maestro/FinaleMaestro.json', bravura);
