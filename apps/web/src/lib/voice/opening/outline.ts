/** One curve for both shapes: |x|^n + |y|^n = r^n. At n = 5 it is Ilya's squircle, and at n = 2 a plain circle, on a 200 by 200 field. */
export function outline(n: number, r: number): string {
	let d = '';
	for (let k = 0; k < 180; k++) {
		const a = (k * Math.PI) / 90;
		const at = (v: number) => (100 + r * Math.sign(v) * Math.abs(v) ** (2 / n)).toFixed(2);
		d += `${k ? 'L' : 'M'}${at(Math.cos(a))} ${at(Math.sin(a))}`;
	}
	return `${d}Z`;
}

/** The shape between the squircle (0) and the circle (1): its curve and its radius. */
export const shapeAt = (p: number): { n: number; r: number } => ({ n: 2 / (0.4 + 0.6 * p), r: 75 + 7 * p });
