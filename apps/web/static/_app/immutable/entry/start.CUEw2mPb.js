// 2027a release day (2026-12-22). This path is an entry file of an older Ilya: the September build (2b980e7b) or
// 2026b (88401ab0). Their service workers can serve their stored page, which asks for these files; the current
// deployment no longer has them, so the page stayed blank until the singer reloaded. Answering here with a reload
// lets the worker hand over the current page, which it has fetched and stored by then. Guarded: once per page, at
// most three tries per tab, each a little later, so it can never loop. Fresh and current visitors never ask for it.
(function () {
	if (window.__ilyaOldEntry) return;
	window.__ilyaOldEntry = 1;
	var KEY = 'ilya-old-entry-reload';
	var n = 0;
	try {
		n = Number(sessionStorage.getItem(KEY) || 0);
		if (n >= 3) return;
		sessionStorage.setItem(KEY, String(n + 1));
	} catch (e) {
		return;
	}
	setTimeout(function () {
		location.reload();
	}, [500, 1500, 3000][n]);
})();
export {};
