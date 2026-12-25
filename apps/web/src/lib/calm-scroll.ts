/**
 * How the app scrolls by itself: smoothly, or at once for a reader who asked their system to reduce motion (lane 192). A
 * stylesheet's `prefers-reduced-motion` block does not reach a scroll that a script asks for by name.
 */
export function calmScroll(): ScrollBehavior {
	return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}
