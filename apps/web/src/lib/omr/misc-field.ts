/**
 * One slot in a MusicXML file for what Ilya knows and the format has no place for: a named `<miscellaneous-field>` in the
 * file's `<identification>`. Three conventions ride it: the unread bars (`unread-bars.ts`), the extender mark
 * (`extend-convention.ts`), and the words left out (`carried-words.ts`). The pattern that finds a field is written here once,
 * so what one of them writes the others cannot misread (N.204, entry 26).
 *
 * Pure text in, text out: no parser is loaded.
 */
const fieldPattern = (name: string): RegExp => new RegExp(`<miscellaneous-field\\s+name="${name}"\\s*>([^<]*)</miscellaneous-field>`);

/** The value of the field called `name`; undefined where the text does not carry it. */
export function readMiscField(xml: string, name: string): string | undefined {
	return xml.includes(name) ? fieldPattern(name).exec(xml)?.[1] : undefined;
}

/**
 * The MusicXML with a `<miscellaneous-field name>` of the file's `<identification>` set to `value`: replaced where it is
 * there, else added. `<miscellaneous>` is the last child `<identification>` allows, so the field goes in before its end;
 * where the file has no `<identification>` one is made before the first of `<defaults>`, `<credit>`, and `<part-list>`.
 * `value` holds no `<`. The text as it was where nothing can be written.
 */
export function setMiscField(xml: string, name: string, value: string): string {
	const field = `<miscellaneous-field name="${name}">${value}</miscellaneous-field>`;
	const pattern = fieldPattern(name);
	if (pattern.test(xml)) return xml.replace(pattern, field);
	const head = xml.search(/<part-list[\s>]/);
	const end = xml.indexOf('</identification>');
	if (end >= 0 && (head < 0 || end < head)) {
		const misc = xml.indexOf('</miscellaneous>', xml.indexOf('<identification'));
		if (misc >= 0 && misc < end) return `${xml.slice(0, misc)}${field}${xml.slice(misc)}`;
		return `${xml.slice(0, end)}<miscellaneous>${field}</miscellaneous>${xml.slice(end)}`;
	}
	const identification = `<identification><miscellaneous>${field}</miscellaneous></identification>`;
	if (/<identification\s*\/>/.test(xml)) return xml.replace(/<identification\s*\/>/, identification);
	const at = xml.search(/<(?:defaults|credit|part-list)[\s>/]/);
	return at < 0 ? xml : `${xml.slice(0, at)}${identification}${xml.slice(at)}`;
}
