const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto(process.env.PRT_TEST_URL||'http://127.0.0.1:4175');await page.waitForSelector('#stackEditor:not([hidden])');
assert.equal(await page.getByRole('heading',{name:'STACK問題作成（定型PRT）',exact:true}).count(),1);assert.equal(await page.locator('#stackName').inputValue(),'BasisDimNullSpace');
const boxes=await page.locator('#stackName,#modePanel').evaluateAll(es=>es.map(e=>e.getBoundingClientRect().top));assert(Math.abs(boxes[0]-boxes[1])<12);assert(await page.locator('#templatePanel').getByRole('heading',{name:'解答変数',exact:true}).count());
assert.equal(await page.locator('#stackForm > :last-child').getAttribute('id'),'languagePanel');
const variableTitle=await page.locator('#stackVariablesLabel').boundingBox();
const evaluateButton=await page.locator('#evaluateVariables').boundingBox();
assert(evaluateButton.x>=variableTitle.x+variableTitle.width && evaluateButton.x-variableTitle.x-variableTitle.width<24);
const pageHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
await page.route('**/api/variables/evaluate',route=>route.fulfill({json:{
 ok:true,variables:Array.from({length:40},(_,i)=>({name:'sample'+i,value:'1'})),
}}));
await page.locator('#evaluateVariables').click();
const evaluation=page.getByRole('dialog',{name:'評価結果'});
await evaluation.getByText('sample39',{exact:true}).waitFor();
assert.equal(await page.evaluate(()=>document.documentElement.scrollHeight),pageHeight);
await page.keyboard.press('Escape');
assert(!(await evaluation.isVisible()));
await page.locator('#stackVariables').press('End');
await page.locator('#stackVariables').press('Space');
await page.getByRole('button',{name:'評価結果',exact:true}).click();
assert(await evaluation.getByText('入力が変更されています。表示中の結果は前回の評価です。').isVisible());
await evaluation.getByRole('button',{name:'閉じる',exact:true}).click();
await page.unroute('**/api/variables/evaluate');


assert((await page.locator('.input-row').first().getByRole('textbox',{name:'正解例',exact:true}).boundingBox()).width<=132);
const validation=page.getByRole('textbox',{name:'Validation のフィードバック',exact:true});
assert(await validation.isVisible());
assert.equal(await validation.evaluate(e=>document.querySelector('#validationFeedbackLabel').parentElement.querySelector('[role=tooltip]').id),await validation.getAttribute('aria-describedby'));
assert(!(await page.locator('#correctFeedbackLabel').evaluate(e=>e.parentElement.open)));
assert.equal(await page.locator('#correctFeedbackLabel + textarea').inputValue(),'');
assert.match(await page.locator('#validationCodeHelp').textContent(),/x の多項式/);
assert.match(await page.locator('#checkCodeHelp').textContent(),/該当ノード/);

let first=page.locator('.checkpoint').first();const original=await first.locator('.skill-id').inputValue();await first.getByRole('button',{name:'この下にノードを追加',exact:true}).click();assert.equal(await page.locator('.checkpoint').count(),8);assert.equal(await page.locator('.checkpoint').nth(1).locator('.skill-id').inputValue(),'');await page.locator('.checkpoint').nth(1).getByRole('button',{name:'ノードを削除',exact:true}).click();assert.equal(await page.locator('.checkpoint').count(),7);assert.equal(await page.locator('.checkpoint').first().locator('.skill-id').inputValue(),original);
await first.locator('.skill-browse').click();let dialog=page.getByRole('dialog');await dialog.getByRole('textbox',{name:'ID・名称で検索'}).fill('LA030400');await dialog.getByRole('button',{name:/LA030400/}).click();assert.equal(await first.locator('.skill-id').inputValue(),'LA030400');assert.equal(await page.locator('dialog[open]').count(),0);
await first.locator('.skill-browse').click();dialog=page.getByRole('dialog');await dialog.locator('summary').click();await dialog.getByRole('textbox',{name:'ID (LA000001)',exact:true}).fill('LA999999');await dialog.getByRole('textbox',{name:'名称（日本語）',exact:true}).fill('<b>独自スキル</b>');await dialog.getByRole('textbox',{name:'Title (English)',exact:true}).fill('Custom skill');await dialog.getByRole('button',{name:'登録',exact:true}).click();await dialog.getByRole('textbox',{name:'ID・名称で検索'}).fill('LA999999');assert.equal(await dialog.locator('.skill-list b').count(),0);await dialog.getByRole('button',{name:/LA999999/}).click();assert.equal(await first.locator('.skill-id').inputValue(),'LA999999');
await first.locator('.skill-browse').click();dialog=page.getByRole('dialog');
const catalog={schema:1,skills:[{id:'ST999999',title:{ja:'共有スキル',en:'Shared skill'}}]};let chooser=page.waitForEvent('filechooser');await dialog.getByRole('button',{name:'分類JSONを読込',exact:true}).click();await (await chooser).setFiles({name:'catalog.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(catalog))});await dialog.locator('.skill-error').filter({hasText:'読み込みました'}).waitFor();await dialog.getByRole('textbox',{name:'ID・名称で検索'}).fill('ST999999');assert.equal(await dialog.getByRole('button',{name:/ST999999/}).count(),1);
const previous=await page.evaluate(()=>localStorage.getItem('prt-skill-catalog-v1'));catalog.skills[0].title.en='Conflicting';chooser=page.waitForEvent('filechooser');await dialog.getByRole('button',{name:'分類JSONを読込',exact:true}).click();await (await chooser).setFiles({name:'conflict.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(catalog))});await dialog.locator('.skill-error').filter({hasText:'既存IDと内容が異なります'}).waitFor();assert.equal(await page.evaluate(()=>localStorage.getItem('prt-skill-catalog-v1')),previous);
const downloaded=page.waitForEvent('download');await dialog.getByRole('button',{name:'分類JSONを保存',exact:true}).click();assert.equal((await downloaded).suggestedFilename(),'prt-skills.json');await dialog.getByRole('button',{name:'閉じる',exact:true}).click();
const message=first.locator('.message-group').first().locator('textarea');await message.fill('日本語保持');await page.locator('#baseLanguage').selectOption('fr');await message.fill('Texte français');await page.locator('#language').selectOption('en');assert.equal(await message.inputValue(),'Texte français');await page.locator('#baseLanguage').selectOption('ja');assert.equal(await message.inputValue(),'日本語保持');await page.locator('#language').selectOption('ja');
await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));assert((await page.locator('#appHeader').boundingBox()).y>=0);assert(await page.locator('#previewButton').isVisible());await page.screenshot({path:'/tmp/prt-layout-desktop.png',fullPage:true});assert.deepEqual(errors,[]);console.log('PASS compact layout, title, controls, skill selection/registration, safe text, translation retention, sticky actions; no page errors');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1)});
