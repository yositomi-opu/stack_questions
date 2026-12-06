const {chromium} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const url = process.env.MCQ_TEST_URL;
  if (!url) throw new Error('MCQ_TEST_URL is required');
  const browser = await chromium.launch({args: ['--no-sandbox']});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#baseLanguage').options.length);
    await page.locator('#uiLanguageSelect').selectOption('ja');
    const content = await page.locator('textarea').evaluateAll(nodes => nodes.map(node => node.value));

    // An unrelated DOM update must not undo a selection before change/blur.
    await page.evaluate(async () => {
      const select = document.querySelector('#uiLanguageSelect');
      select.value = 'en';
      select.dispatchEvent(new Event('input', {bubbles: true}));
      const notice = document.createElement('p');
      notice.textContent = '評価';
      document.body.append(notice);
      await new Promise(resolve => setTimeout(resolve, 0));
      notice.remove();
    });
    assert.equal(await page.locator('#uiLanguageSelect').inputValue(), 'en');
    assert.equal(await page.locator('#clearAllButton').innerText(), 'New');
    assert.equal(await page.evaluate(() => mcqI18n.language), 'en');
    assert.deepEqual(await page.locator('textarea').evaluateAll(nodes => nodes.map(node => node.value)), content);

    await page.reload();
    await page.waitForFunction(() => document.querySelector('#baseLanguage').options.length);
    assert.equal(await page.locator('#uiLanguageSelect').inputValue(), 'en');
    assert.equal(await page.locator('#clearAllButton').innerText(), 'New');
    for (const [key, label] of [['Home', '新規'], ['End', 'New']]) {
      await page.locator('#uiLanguageSelect').focus();
      await page.keyboard.press(key);
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('#clearAllButton').innerText(), label);
    }
    assert.deepEqual(errors, []);
    console.log('PASS MCQ UI language: input, DOM updates, reload, keyboard and question content');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
