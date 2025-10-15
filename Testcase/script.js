// Simple test runner
const tests = [];

function test(name, fn) {
  tests.push({ name, fn, status: 'not-run', error: null });
}

// Helpers for assertions
function assertEquals(actual, expected, message) {
  if (actual !== expected) {
    const err = new Error(message || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    err.expected = expected;
    err.actual = actual;
    throw err;
  }
}

function assertDeepEquals(a, b, message) {
  try {
    const s1 = JSON.stringify(a);
    const s2 = JSON.stringify(b);
    if (s1 !== s2) throw new Error(message || `Deep equals failed`);
  } catch (err) {
    throw err;
  }
}

function runTests(filterFailing = false) {
  const resultsList = document.getElementById('resultsList');
  const summaryText = document.getElementById('summaryText');
  const autoScroll = document.getElementById('autoScroll').checked;

  resultsList.innerHTML = '';

  let passed = 0, failed = 0;
  const toRun = filterFailing ? tests.filter(t => t.status === 'failed') : tests;

  toRun.forEach((t, i) => {
    const li = document.createElement('li');
    li.className = 'test-item card';

    const left = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'test-title';
    title.textContent = t.name;
    left.appendChild(title);

    const small = document.createElement('div');
    small.className = 'small';
    small.textContent = `Status: ${t.status}`;
    left.appendChild(small);

    const right = document.createElement('div');

    const runBtn = document.createElement('button');
    runBtn.textContent = 'Run';
    runBtn.onclick = async () => { await runSingleTest(t, li); };
    right.appendChild(runBtn);

    li.appendChild(left);
    li.appendChild(right);

    resultsList.appendChild(li);
  });

  // Execute sequentially
  (async () => {
    for (const t of toRun) {
      const li = [...resultsList.children].find(li => li.querySelector('.test-title').textContent === t.name);
      await runSingleTest(t, li);
    }

    summaryText.textContent = `${tests.length} tests — ${passed} passed, ${failed} failed`;
  })();

  // internal runner uses closures to update counts
  async function runSingleTest(t, li) {
    const title = li.querySelector('.test-title');
    const small = li.querySelector('.small');

    // reset details
    const oldDetails = li.querySelector('.fail-details');
    if (oldDetails) oldDetails.remove();

    title.classList.remove('test-pass', 'test-fail');
    small.textContent = 'Running...';

    try {
      const res = t.fn();
      if (res instanceof Promise) await res;
      t.status = 'passed';
      title.classList.add('test-pass');
      small.textContent = 'Passed';

      passed++;
    } catch (err) {
      t.status = 'failed';
      t.error = err;
      title.classList.add('test-fail');
      small.textContent = 'Failed: ' + (err.message || err);

      const details = document.createElement('div');
      details.className = 'fail-details';
      details.innerHTML = `<strong>Error:</strong> ${escapeHtml(err.message || err)}<br><pre>${escapeHtml(err.stack||'')}</pre>`;
      li.appendChild(details);

      failed++;
      if (autoScroll) li.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Example tests
// Add some sample synchronous and asynchronous tests

test('addition works', () => {
  assertEquals(1 + 1, 2);
});

test('object deep equals', () => {
  assertDeepEquals({a:1, b:[2,3]}, {a:1, b:[2,3]});
});

test('failing test example', () => {
  assertEquals('a', 'b', 'letters should match');
});

test('async test example', async () => {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await wait(50);
  assertEquals(2 * 3, 6);
});

// Expose to window for manual run/debug
window.__tests = tests;
window.runTests = runTests;

// Wire up UI
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('runAll').addEventListener('click', () => runTests(false));
  document.getElementById('runFailing').addEventListener('click', () => runTests(true));

  document.getElementById('exampleCode').textContent = tests.map(t => `- ${t.name}`).join('\n');

  // initial render
  runTests(false);
});
