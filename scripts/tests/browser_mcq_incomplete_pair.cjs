const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({args: ['--no-sandbox']});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.MCQ_TEST_URL || 'http://127.0.0.1:14573');
    await page.waitForFunction(() => document.querySelector('#baseLanguage').options.length);
    for (const truths of [['W'], ['W','W'], ['C'], ['C','W'], ['W','C'], ['C','C','W']]) {
      await page.evaluate(truths => {
        el.requirePairs.checked = true;
        state.rows = [...truths.map(truth => ({pattern: '01', truth, choice_ja: 'test', feedback_ja: ''})),
          {pattern: '02', truth: 'C', choice_ja: 'keep', feedback_ja: ''}];
        renderRows();
      }, truths);
      const rows = page.locator('#rowsBody tr');
      assert.equal(await rows.locator('.remove-row').count(), 2);
      const owner = truths.includes('C') ? truths.indexOf('C') : 0;
      await rows.nth(owner).locator('.remove-row').click();
      assert.deepEqual(await page.evaluate(() => state.rows.map(r => r.pattern)), ['02']);
      assert.equal(await rows.count(), 1);
      await rows.locator('.remove-row').click();
      assert.equal(await rows.count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log('PASS incomplete pairs: wrong-only, multiple wrong branches, correct-only, complete/reversed pairs, multiple correct branches, unrelated pattern preservation and final deletion');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
