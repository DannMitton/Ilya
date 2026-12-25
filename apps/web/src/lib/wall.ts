// The one gate for MELODY and INSIGHTS, PUBLIC_INCLUDE_MARKUP_INSIGHTS.
// Vite replaces import.meta.env.PUBLIC_INCLUDE_MARKUP_INSIGHTS at build time
// with the string value of the env var. When unset (or set to anything other
// than 'true'), INCLUDE_MARKUP_INSIGHTS resolves to a literal false, and
// Rollup tree-shakes any branches guarded by it. Keep it a literal
// comparison, or that stops being true.
export const INCLUDE_MARKUP_INSIGHTS: boolean =
	import.meta.env.PUBLIC_INCLUDE_MARKUP_INSIGHTS === 'true';
