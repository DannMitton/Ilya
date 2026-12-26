/** Moves an overlay to `<body>`, out of every stacking context the page's layout makes, so its z-index means what it says. Use as `use:portal`. */
export function portal(node: HTMLElement): { destroy: () => void } {
	document.body.appendChild(node);
	return { destroy: () => node.remove() };
}
