Simple Testcase

This folder contains a tiny self-contained HTML/CSS/JS test runner for quick manual testing.

Files:
- index.html: The test page with UI.
- styles.css: Minimal styling.
- script.js: Simple JS test harness and example tests.

How to use:
1. Open `Testcase/index.html` in a browser (double-click or via your editor's live preview).
2. Click "Run All Tests" to execute the included tests.
3. Failures show details and stack traces. Use "Run Failing Only" to re-run failed tests.

Notes:
- The runner supports sync and async tests.
- Add tests by calling `test(name, fn)` from `script.js` or from the browser console (available at `window.__tests`).
