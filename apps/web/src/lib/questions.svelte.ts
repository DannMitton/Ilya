/**
 * The one dialog that asks before something changes: a second score over a song, a song about to be deleted, two copies of one song
 * or voice in an imported file.
 *
 * THE LAST ANSWER IS THE SAFE ONE. It stands rightmost, it takes the focus when the dialog opens, and Escape means the same as
 * pressing it, because nothing changes before an answer (Dann 2026-08-16).
 */
import { tick } from 'svelte';

export interface Answer {
	label: string;
	run?: () => void;
	destructive?: boolean;
	/** For something done before answering, such as exporting the song first: the dialog stays open. */
	keepOpen?: boolean;
}

export interface Question {
	title: string;
	body: string;
	answers: Answer[];
}

/** One answer of a question that has a value: what `choose` resolves to when it is pressed. */
export interface Choice<T> {
	label: string;
	value: T;
	destructive?: boolean;
}

/** The parts of a `<dialog>` that this needs. */
export interface DialogElement {
	readonly open: boolean;
	showModal(): void;
	close(): void;
}

export class Questions {
	current = $state<Question | null>(null);
	#dialog: DialogElement | undefined;
	#focusSafe: () => void = () => {};
	/** Settles the `choose` that is waiting, with the answer for a dialog closed without one. */
	#dismiss: (() => void) | null = null;

	attach(dialog: DialogElement, focusSafe: () => void): void {
		this.#dialog = dialog;
		this.#focusSafe = focusSafe;
	}

	async ask(title: string, body: string, answers: Answer[]): Promise<void> {
		this.current = { title, body, answers };
		// The buttons have to exist before `showModal` and the focus look for them.
		await tick();
		this.#dialog?.showModal();
		this.#focusSafe();
	}

	/**
	 * Asks, and waits for the answer. The PRESS settles it, not the dialog's `close` event: a browser that sends no such event would
	 * leave the caller waiting for ever.
	 */
	choose<T>(title: string, body: string, choices: Choice<T>[], dismissed: T): Promise<T> {
		return new Promise((resolve) => {
			this.#dismiss = () => resolve(dismissed);
			const answers = choices.map(({ label, value, destructive }) => ({
				label,
				destructive,
				run: () => {
					this.#dismiss = null;
					resolve(value);
				},
			}));
			void this.ask(title, body, answers).then(() => {
				// A dialog that never opened asked nothing.
				if (!this.#dialog?.open) this.dismiss();
			});
		});
	}

	/** Closes first and acts second, so that an act that asks another question finds the dialog shut. */
	answer(answer: Answer): void {
		if (!answer.keepOpen) this.#dialog?.close();
		answer.run?.();
	}

	/** Escape. */
	dismiss(): void {
		const settle = this.#dismiss;
		this.#dismiss = null;
		settle?.();
	}

	/** The dialog's `close` event. It can arrive after the next question has opened, and that question is not its to clear. */
	closed(): void {
		if (this.#dialog?.open) return;
		this.current = null;
		this.dismiss();
	}
}
