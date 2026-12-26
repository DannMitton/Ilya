import { describe, expect, it, vi } from 'vitest';
import { Questions, type DialogElement } from './questions.svelte';

function opened(): { questions: Questions; dialog: { open: boolean } & DialogElement; focusSafe: ReturnType<typeof vi.fn> } {
	const dialog = { open: false, showModal: () => void (dialog.open = true), close: () => void (dialog.open = false) };
	const focusSafe = vi.fn();
	const questions = new Questions();
	questions.attach(dialog, focusSafe);
	return { questions, dialog, focusSafe };
}
const press = (questions: Questions, label: string) => questions.answer(questions.current!.answers.find((a) => a.label === label)!);
const COPIES = [
	{ label: 'Take', value: 'take' },
	{ label: 'Mine', value: 'mine' },
];

describe('asking', () => {
	it('opens the dialog, puts the focus on the safe answer, and shuts the dialog before the answer acts', async () => {
		const { questions, dialog, focusSafe } = opened();
		let openWhenRun: boolean | undefined;
		await questions.ask('Title', 'Body', [{ label: 'Replace', run: () => (openWhenRun = dialog.open) }, { label: 'Keep' }]);
		expect(dialog.open).toBe(true);
		expect(focusSafe).toHaveBeenCalledOnce();
		press(questions, 'Replace');
		expect(openWhenRun).toBe(false);
	});

	it('stays open for something done before answering', async () => {
		const { questions, dialog } = opened();
		const run = vi.fn();
		await questions.ask('Title', 'Body', [{ label: 'Export first', run, keepOpen: true }, { label: 'Keep' }]);
		press(questions, 'Export first');
		expect(run).toHaveBeenCalledOnce();
		expect(dialog.open).toBe(true);
	});
});

describe('choosing', () => {
	it('settles on the press, with no close event', async () => {
		const { questions } = opened();
		const chosen = questions.choose('T', 'B', COPIES, 'mine');
		await vi.waitFor(() => expect(questions.current).not.toBeNull());
		press(questions, 'Take');
		expect(await chosen).toBe('take');
	});

	it('takes the safe value on Escape, on a close without an answer, and where no dialog opened', async () => {
		const escaped = opened();
		const first = escaped.questions.choose('T', 'B', COPIES, 'mine');
		escaped.questions.dismiss();
		expect(await first).toBe('mine');

		const closed = opened();
		const second = closed.questions.choose('T', 'B', COPIES, 'mine');
		closed.dialog.close();
		closed.questions.closed();
		expect(await second).toBe('mine');

		expect(await new Questions().choose('T', 'B', COPIES, 'mine')).toBe('mine');
	});

	it("keeps the second question when the first one's close event arrives late", async () => {
		const { questions, dialog } = opened();
		const first = questions.choose('First', 'B', COPIES, 'mine');
		await vi.waitFor(() => expect(dialog.open).toBe(true));
		press(questions, 'Take');
		await first;
		const second = questions.choose('Second', 'B', COPIES, 'mine');
		await vi.waitFor(() => expect(dialog.open).toBe(true));
		questions.closed();
		expect(questions.current?.title).toBe('Second');
		press(questions, 'Take');
		expect(await second).toBe('take');
	});
});
