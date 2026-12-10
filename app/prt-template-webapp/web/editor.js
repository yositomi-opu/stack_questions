/* Fixed PRT authoring: source stays text; structure is generated on export. */
(()=>{
 const tr=(ja,en)=>lang==='ja'?ja:en;
 const LANGS=['ja','en','fr','it','de','pt','zh','ko','ru','sv','es'];
 const LIBS=['genmatrix_lib','trans_mat','rref_lib','polynomial_disp','texput_W','linalg_misc','ky_linear_algebra'];
 const BASE='https://yositomi-opu.github.io/stack_questions/';
 const functionNames={validationCode:'%_validate',checkCode:'%_chkfunc'};
 let model,original=null,revision='',creating=false,ready=false,translating=false;
 let functionBodies={},evaluation=null,evaluating=false,loadId=0;
 const el=(tag,text,parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(parent)parent.append(e);return e;};
 const button=(parent,text,fn)=>{const b=el('button',text,parent);b.type='button';b.onclick=fn;return b;};
 function help(parent,ja,en){const box=el('span',null,parent);box.className='help-anchor';const b=button(box,'?',()=>{});b.className='help-button';b.setAttribute('aria-label',tr('ヘルプ','Help'));const tip=el('span',tr(ja,en),box);tip.className='help-tooltip';tip.setAttribute('role','tooltip');b.setAttribute('aria-describedby',tip.id='help-'+(++help.id));const place=()=>{const r=b.getBoundingClientRect(),w=Math.min(440,innerWidth-32);tip.style.width=w+'px';tip.style.left=Math.max(16,Math.min(r.left,innerWidth-w-16))+'px';tip.style.top=Math.max(12,Math.min(r.bottom+7,innerHeight-tip.offsetHeight-12))+'px';};box.onmouseenter=place;b.onfocus=place;return box;}help.id=0;
 function heading(parent,title,ja,en){const row=el('div',null,parent);row.className='section-heading';el('h2',title,row);if(ja)help(row,ja,en);return row;}
 function field(parent,label,value,oninput,tag='input'){const l=el('label',null,parent);l.className='field';el('span',label,l);const e=el(tag,null,l);e.value=value??'';if(tag==='textarea'){e.rows=3;e.spellcheck=false;}e.oninput=()=>oninput(e.value);return e;}
 const test=(sans,tans,feedback='')=>({answertest:'AlgEquiv',sans,tans,testoptions:'',feedback});
 const check=n=>({id:'check'+n,skills:'',description:'',...test('chkL['+(n+1)+']','true'),weight:'0.25',trueMessages:{ja:'',en:''},falseMessages:{ja:'',en:''}});
 function questionVariables(){
  const source=$('stackVariables').value;
  if(model?.layout!=='compact')return source;
  const definitions=Object.values(functionNames).map(name=>functionDefinition(name)).filter(Boolean);
  return [source,...definitions].filter(Boolean).join('\n\n');
 }
 function functionDefinition(name){
  const body=functionBodies[name]?.trim();
  return body?name+'(ansL):='+body.replace(/[;$]$/,'')+';':'';
 }
 function syncFeedback(){
  const program=model.settings.feedbackVariables;
  const binding='ansL:['+model.inputs.map(input=>input.name).join(', ')+'];';
  model.settings.feedbackVariables=program.replace(/^([ \t]*)ansL\s*:\s*\[[^\]]*\]\s*;/m,(_,space)=>space+binding);
  const display=$('feedbackVariables');
  if(display)display.value=model.settings.feedbackVariables;
 }
 function fields(){
  const template=model?.layout==='compact'?{...model,...Object.fromEntries(
   Object.entries(functionNames).map(([key,name])=>[key,functionDefinition(name)||model[key]])
  )}:model;
  return {name:$('stackName').value,questionvariables:questionVariables(),questiontext:$('stackText').value,generalfeedback:$('stackFeedback').value,...(template?{template:JSON.stringify(template)}:{})};
 }
 function isOpen(){return ready&&!$('stackEditor').hidden;}
 function changed(){return original&&JSON.stringify(fields())!==JSON.stringify(original);}
 function markSaved(){original=fields();updateDirty();}
 function updateDirty(){const mark=$('dirtyMark');if(!mark)return;mark.textContent=changed()?'*':' ';mark.setAttribute('aria-label',changed()?tr('未保存の変更','Unsaved changes'):tr('保存済み','Saved'));}
 function requireName(){if($('stackName').value.trim())return true;$('stackName').focus();$('stackName').setCustomValidity(tr('問題名を入力してください。','Enter a question title.'));$('stackName').reportValidity();return false;}
 function labels(){document.title=window.generalEditor?'STACK Edit WebApp':tr('STACK問題作成（定型PRT）','STACK Question Editor (PRT Templates)');$('stackEditorTitle').textContent=document.title;$('stackNameLabel').textContent=tr('問題名','Question name');$('stackVariablesLabel').textContent=tr('問題変数','Question variables');$('stackTextLabel').textContent=model?.layout==='compact'?tr('問題文・解答欄の配置（HTML / CASText）','Question and input layout (HTML / CASText)'):tr('問題文（HTML / CASText）','Question text (HTML / CASText)');$('stackFeedbackLabel').textContent=tr('全般的フィードバック','General feedback');$('previewButton').textContent=tr('プレビュー','Preview');$('saveStack').textContent=state?.callbackOrigin?tr('保存して終了（問題バンクへ戻る）','Save and close (return to bank)'):tr('編集を適用','Apply edits');$('stackName').placeholder=tr('問題のタイトル','Question title');$('projectMenuLabel').textContent=tr('作業ZIP','Project ZIP');$('openProject').textContent=tr('読込','Open');$('saveProject').textContent=tr('保存','Save');$('saveProject').title=tr('原本XMLと現在の編集をまとめて保存します。再読込すると作業を再開できます。','Save original XML and current edits together; reopen the ZIP to resume.');$('originalDownload').textContent=tr('原本','Original');$('originalDownload').title=tr('読込時のXMLを変更せずに保存します。現在の編集は含みません。','Save the unchanged imported XML, without current edits.');$('newStack').textContent=tr('新規','New');if(window.PRT_FILES_LABELS)window.PRT_FILES_LABELS();window.refreshAuthoringHeader?.();}
 async function load(d){ready=false;let f=d.editFields;
  const id=++loadId;let functions={};
  if(!window.generalEditor&&f.template){
   try{const prepared=await(await request('/api/prepare',{fields:f,revision:d.revision})).json();f=prepared.fields;functions=prepared.functions;}
   catch(e){message(e.message);}
  }
  if(id!==loadId)return;
  functionBodies=functions||{};evaluation=null;evaluating=false;
  model=!window.generalEditor&&f.template?JSON.parse(f.template):null;creating=false;revision=d.revision;
  $('stackName').value=f.name||'';$('stackVariables').value=f.questionvariables||'';$('stackText').value=f.questiontext||'';$('stackFeedback').value=f.generalfeedback||'';
  $('stackEditor').hidden=false;ready=true;render();original=fields();updateDirty();$('stackStatus').textContent='';
 }
 function evaluationSource(){
  return JSON.stringify([questionVariables(),model?.settings?.libraryIncludes]);
 }
 function updateEvaluationStatus(){
  if(!$('evaluationStatus'))return;
  const stale=evaluation&&evaluation.source!==evaluationSource();
  $('evaluationStatus').textContent=evaluating?tr('Maximaで評価中…','Evaluating with Maxima…'):
   stale?tr('変更あり・再評価してください','Changed. Evaluate again.'):
   evaluation?(evaluation.result.ok?tr('評価完了','Evaluation complete'):tr('評価エラー','Evaluation error')):'';
 }
 function renderEvaluation(){
  const box=$('definitionButtons');
  box.replaceChildren();
  if(model?.layout!=='compact'){
   if($('evaluationResults'))$('evaluationResults').hidden=true;
   updateEvaluationStatus();return;
  }
  const evaluate=button(box,tr('問題変数を評価','Evaluate question variables'),async()=>{
   const id=loadId,source=evaluationSource();
   evaluating=true;renderEvaluation();
   let result;
   try{result=await(await request('/api/variables/evaluate',{fields:fields(),revision})).json();}
   catch(error){result={ok:false,error:error.message};}
   if(id!==loadId)return;
   evaluation={source,result};evaluating=false;renderEvaluation();$('evaluationResults').open=true;
  });
  evaluate.id='evaluateVariables';evaluate.disabled=evaluating;
  updateEvaluationStatus();
  const summary=$('evaluationResults').querySelector('summary');summary.textContent=tr('評価結果','Evaluation results');
  const details=$('evaluationResults');
  details.hidden=!evaluation;
  if(!evaluation){details.open=false;return;}
  const result=evaluation.result;
  const output=$('evaluationOutput');output.replaceChildren();
  if(result.error)el('p',result.error,output);
  if(result.variables?.length){
   const table=el('table',null,output),header=table.createTHead().insertRow(),body=table.createTBody();
   for(const label of [tr('変数','Variable'),tr('種類','Type'),tr('長さ','Length'),tr('値','Value')])el('th',label,header);
   for(const item of result.variables){
    const row=body.insertRow();
    for(const value of [item.name,item.type,item.length,item.ok===false?item.error:item.value])el('td',String(value??''),row);
   }
  }
  if(result.diagnostics)el('pre',result.diagnostics,output);
  if(result.ok&&!result.variables?.length)el('p',tr('表示する変数がありません。','No variables to display.'),output);
 }
 function renderLibraries(){const box=$('libraryPanel');box.replaceChildren();box.hidden=!model||model.layout!=='compact';if(box.hidden)return;const settings=model.settings;
  heading(box,tr('ライブラリー','Libraries'),'選択したライブラリーはXML出力時に読み込みます。multilang_libraryは必須です。一括版と分割版は重複しません。','Includes are generated on XML export. multilang_library is required. The bundle and split modules are mutually exclusive.');
  const url=field(box,tr('ライブラリーURLベース','Library URL base'),settings.libraryBase||BASE,v=>{settings.libraryBase=v;try{const url=new URL(v);if(!['http:','https:'].includes(url.protocol))return;for(const key of Object.keys(settings.libraryIncludes))settings.libraryIncludes[key]=new URL(key+'.mac',v).href;}catch{}});url.type='url';url.className='library-url';
  const options=el('div',null,box);options.className='inline-options';
  for(const id of ['multilang_library',...LIBS]){const l=el('label',null,options);const cb=el('input',null,l);cb.type='checkbox';cb.dataset.library=id;cb.checked=id==='multilang_library'||!!settings.libraryIncludes[id];cb.disabled=id==='multilang_library';el('span',id,l);cb.onchange=()=>{if(cb.checked){if(id==='ky_linear_algebra')for(const other of LIBS.slice(0,6))delete settings.libraryIncludes[other];else delete settings.libraryIncludes.ky_linear_algebra;try{const u=new URL(id+'.mac',settings.libraryBase||BASE);if(!['http:','https:'].includes(u.protocol))throw Error('URL');settings.libraryIncludes[id]=u.href;}catch{message(tr('URLを確認してください。','Check the URL.'));}}else delete settings.libraryIncludes[id];renderLibraries();};}
 }
 const questionTextKey=name=>'__question__:'+name;
 function translationSource(){
  const settings=model.settings,code=settings.baseLanguage;
  return {
   __question__:{true:settings.questionMessages[code]||'',false:''},
   ...Object.fromEntries((settings.questionTextVariables||[]).map(row=>[questionTextKey(row.name),{true:row.messages[code]||'',false:''}])),
   ...Object.fromEntries(model.checks.map(r=>[r.id,{true:r.trueMessages[code]||'',false:r.falseMessages[code]||''}])),
  };
 }
 function renderLanguages(){const box=$('languagePanel');box.replaceChildren();box.hidden=!model||model.layout!=='compact';if(box.hidden)return;const s=model.settings;
  heading(box,tr('多言語対応','Languages'),'基本言語で問題文とメッセージを入力し、選択した言語へ展開します。数式・CASText・変数名は保持します。翻訳した内容はCSVにも保存されます。','Write question text and messages in the base language, then translate to selected languages. Math, CASText and variable case are preserved, including in CSV.');
  const line=el('div',null,box);line.className='inline-options';const label=el('label',tr('基本言語','Base language'),line);const select=el('select',null,label);select.id='baseLanguage';for(const code of [...new Set([...LANGS,...s.languages])]){const o=el('option',code,select);o.value=code;}select.value=s.baseLanguage;select.onchange=()=>{s.baseLanguage=select.value;if(!s.languages.includes(select.value))s.languages.unshift(select.value);render();};
  const all=button(line,'ALL',()=>{s.languages=LANGS.every(x=>s.languages.includes(x))?[s.baseLanguage]:[...LANGS];render();});all.title=tr('全選択／基本言語以外を解除','Select all / keep only the base language');
  for(const code of [...new Set([...LANGS,...s.languages])]){const l=el('label',null,line);const cb=el('input',null,l);cb.type='checkbox';cb.dataset.language=code;cb.checked=s.languages.includes(code);cb.disabled=code===s.baseLanguage;el('span',code,l);cb.onchange=()=>{s.languages=cb.checked?[...s.languages,code]:s.languages.filter(x=>x!==code);render();};}
  const tools=el('div',null,box);tools.className='translation-tools';let prepared=null;
  const jsonDetails=el('details',null,box);jsonDetails.className='translations';el('summary',tr('手動翻訳JSON','Manual translation JSON'),jsonDetails);const area=el('textarea',null,jsonDetails);area.rows=6;area.id='translationJson';const status=el('p','',box);status.id='translationStatus';
  function prepareTranslation(){
   const targets=s.languages.filter(code=>code!==s.baseLanguage);
   if(!targets.length){status.textContent=tr('展開先の言語を選択してください。','Select a target language.');return;}
   const source=translationSource();
   prepared=JSON.stringify(source);
   const payload={sourceLanguage:s.baseLanguage,translations:Object.fromEntries(targets.map(code=>[code,source]))};
   area.value=[
   tr('以下のSTACK教材を '+s.baseLanguage+' から '+targets.join(', ')+' に翻訳してください。','Translate the STACK material below from '+s.baseLanguage+' into '+targets.join(', ')+'.'),
   tr('translations の各言語で true と false の文章を翻訳し、空文字・キー・項目IDを保持してください。','Translate prose in the true and false fields for each language in translations. Preserve empty strings, keys and field IDs.'),
   tr('数式、変数名、CASText、HTMLタグを保持してください。例えば <br> は改行に置き換えず、文字どおり残してください。','Preserve formulas, variable names, CASText and literal HTML tags. Keep <br> exactly as written instead of replacing it with a newline.'),
   tr('引用符、バックスラッシュ、改行をJSONとしてエスケープし、json コードブロック1つで返してください。','Escape quotes, backslashes and line breaks for JSON. Reply with one fenced json code block.'),
   tr('ファイルを作成できる場合は、同じJSONを translation.json としてダウンロードできるようにしてください。','If you can create files, also provide the same JSON as a downloadable translation.json.'),
   '',JSON.stringify(payload,null,2)
  ].join('\n');
   jsonDetails.open=true;
   return area.value;
  }
  button(tools,tr('翻訳指示をコピー','Copy translation prompt'),async()=>{
   const prompt=prepareTranslation();
   if(!prompt)return;
   try{
    await navigator.clipboard.writeText(prompt);
    status.textContent=tr('翻訳指示をコピーしました。','Translation prompt copied.');
   }catch{
    area.focus();
    area.select();
    status.textContent=tr('指示文を選択しました。手動でコピーするかダウンロードしてください。','The prompt is selected. Copy it manually or download it.');
   }
  });
  button(tools,tr('翻訳指示文をダウンロード','Download translation prompt'),()=>{
   const prompt=prepareTranslation();
   if(!prompt)return;
   const link=el('a');
   link.href=URL.createObjectURL(new Blob([prompt],{type:'text/plain;charset=utf-8'}));
   link.download='prt-translation-prompt.txt';
   link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  });
  const apply=async(translations,signature,sourceLanguage)=>{const originalSource=translationSource();if(JSON.stringify(originalSource)!==signature)throw Error(tr('翻訳元が変更されました。依頼を作り直してください。','Source changed; prepare translation again.'));const staged={};for(const [code,result] of Object.entries(translations)){if(!s.languages.includes(code)||code===s.baseLanguage)throw Error('Unexpected target language / 翻訳先言語が不正です。');staged[code]=(await(await request('/api/translation-validate',{messages:originalSource,result})).json()).result;}if(model.settings!==s||s.baseLanguage!==sourceLanguage||JSON.stringify(translationSource())!==signature)throw Error('Source changed / 翻訳元が変更されました。');for(const [code,result] of Object.entries(staged)){s.questionMessages[code]=result.__question__.true;for(const row of s.questionTextVariables||[]){row.messages[code]=result[questionTextKey(row.name)].true;}for(const row of model.checks){row.trueMessages[code]=result[row.id].true;row.falseMessages[code]=result[row.id].false;}}render();};
  const fileInput=el('input',null,tools);
  fileInput.type='file';
  fileInput.accept='.json,application/json';
  fileInput.hidden=true;
  fileInput.id='translationFile';
  const upload=button(tools,tr('JSONをアップロード','Upload JSON'),()=>fileInput.click());
  const applyButton=button(tools,tr('翻訳を反映','Apply translation'),()=>importTranslation());
  async function importTranslation(file){
   if(translating)return;
   translating=true;
   upload.disabled=applyButton.disabled=true;
   const signature=prepared;
   try{
    if(!signature)throw Error(tr('先に翻訳指示をコピーまたはダウンロードしてください。','Copy or download a translation prompt first.'));
    if(file && file.size>4*1024*1024)throw Error(tr('翻訳JSONは4 MB以下にしてください。','Use a translation JSON file no larger than 4 MB.'));
    const raw=(file?await file.text():area.value).trim();
    const data=JSON.parse(raw.replace(/^\x60{3}(?:json)?\s*\n([\s\S]*?)\n\x60{3}$/i,'$1'));
    if(model.settings!==s || data.sourceLanguage!==s.baseLanguage)throw Error(tr('翻訳元が変更されました。','Translation source changed.'));
    if(!data.translations || Array.isArray(data.translations) || typeof data.translations!=='object' || !Object.keys(data.translations).length)
     throw Error(tr('翻訳がありません。','No translations supplied.'));
    await apply(data.translations,signature,data.sourceLanguage);
    $('translationStatus').textContent=tr('翻訳を反映しました。','Translations applied.');
   }catch(e){$('translationStatus').textContent=e.message;}
   finally{translating=false;upload.disabled=applyButton.disabled=false;}
  }
  fileInput.onchange=()=>{
   const file=fileInput.files[0];
   fileInput.value='';
   if(file)importTranslation(file);
  };
  const ai=button(tools,tr('AIで展開（MCQ共通設定）','Translate with AI (MCQ settings)'),async()=>{if(translating)return;translating=true;ai.disabled=true;const signature=JSON.stringify(translationSource());const targets=s.languages.filter(c=>c!==s.baseLanguage);try{if(!targets.length)throw Error(tr('展開先の言語を選択してください。','Select a target language.'));const sourceLanguage=s.baseLanguage;for(const target of targets){status.textContent=tr('翻訳中: ','Translating: ')+target;const data=await(await request('/api/translation',{messages:JSON.parse(signature),sourceLanguage,target})).json();if(s.baseLanguage!==sourceLanguage||!s.languages.includes(target))throw Error('Language selection changed');await apply({[target]:data.result},signature,sourceLanguage);}}catch(e){$('translationStatus').textContent=e.message;}finally{translating=false;ai.disabled=false;}});
  help(tools,'AI設定はMCQ WebAppと共用します。このボタンを押したときだけ、問題文とフィードバックを設定済みサービスへ送信します。','AI settings are shared with MCQ WebApp. Only this button sends question prose and feedback to the configured provider.');
 }
 function messageEditor(parent,messages,label,onchange){
  const current=model.settings.baseLanguage;
  parent.classList.add('message-group');
  const input=field(parent,label,messages[current]||'',value=>{
   messages[current]=value;
   onchange?.();
  },'textarea');
  input.rows=2;
  input.dataset.messageLanguage=current;
 }
 function renderQuestion(){
  const box=$('questionPanel');box.replaceChildren();box.hidden=!model||model.layout!=='compact';if(box.hidden)return;
  const row=heading(box,tr('問題文（CASText）','Question text (CASText)'),
   '問題変数を {@matA@} のように参照できます。テーマ名や解答欄の見出しなども、問題文用変数として追加するとまとめて翻訳できます。配置欄で {@変数名@} の形で使います。',
   'Reference question variables using CASText such as {@matA@}. Add labels or headings as question-text variables to translate them together. Use {@variableName@} in the layout.');
  const settings=model.settings;
  const extras=settings.questionTextVariables||[];
  const add=button(row,tr('＋ 問題文用変数','＋ Question-text variable'),()=>{
   let n=2;
   while(extras.some(item=>item.name==='qtext'+n))n++;
   settings.questionTextVariables=[...extras,{name:'qtext'+n,messages:{}}];
   renderQuestion();
   box.querySelectorAll('.question-text-variable input')[extras.length].focus();
  });
  add.disabled=extras.length>=20;
  messageEditor(box,settings.questionMessages,'qtext',()=>settings.questionEnabled=true);
  extras.forEach((item,index)=>{
   const group=el('div',null,box);group.className='question-text-variable';
   const controls=el('div',null,group);controls.className='inline-options';
   const name=field(controls,tr('変数名','Variable name'),item.name,value=>{
    item.name=value.trim();
    insert.disabled=!/^[A-Za-z][A-Za-z0-9_]*$/.test(item.name);
   });
   name.spellcheck=false;
   const insert=button(controls,tr('配置欄に挿入','Insert into layout'),()=>{
    const layout=$('stackText');
    layout.setRangeText('{@'+item.name+'@}',layout.selectionStart,layout.selectionEnd,'end');
    layout.dispatchEvent(new Event('input',{bubbles:true}));layout.focus();
   });
   insert.disabled=!/^[A-Za-z][A-Za-z0-9_]*$/.test(item.name);
   const remove=button(controls,tr('削除','Remove'),()=>{
    extras.splice(index,1);
    if(!extras.length)delete settings.questionTextVariables;
    renderQuestion();
   });
   remove.setAttribute('aria-label',tr('問題文用変数を削除','Remove question-text variable')+' '+(index+1));
   messageEditor(group,item.messages,tr('本文（CASText）','Text (CASText)'));
  });
 }
 function renderInputs(parent){const headingRow=heading(parent,tr('解答変数','Answer variables'),'[[ans1]] と書くだけで、XML出力時に [[input:ans1]][[validation:ans1]] へ展開します。問題文・解答欄の配置欄で [[ans1]] を入力し、その直後にカーソルを置いてTabキーを押すと補完できます。ansDなども使えます。不要な欄を許す場合はallowemptyを選択します。','Write [[ans1]] to generate [[input:ans1]][[validation:ans1]] on XML export, or place the cursor immediately after [[ans1]] in the layout editor and press the Tab key to complete it. Names such as ansD also work. Select allowempty for optional fields.');
  const scroll=el('div',null,parent);scroll.className='input-scroll';model.inputs.forEach((row,i)=>{const line=el('div',null,scroll);line.className='input-row';field(line,tr('変数名','Variable'),row.name,v=>{row.name=v;syncFeedback();});const l=el('label',tr('タイプ','Type'),line);const select=el('select',null,l);for(const [type,ja,en] of [['matrix','行列','Matrix'],['varmatrix','可変行列','Variable matrix'],['algebraic','数式','Algebraic'],['numerical','数値','Numerical']]){const o=el('option',tr(ja,en),select);o.value=type;}if(!['matrix','varmatrix','algebraic','numerical'].includes(row.type)){const o=el('option',row.type,select);o.value=row.type;}select.value=row.type;select.onchange=()=>row.type=select.value;field(line,tr('正解例',"Teacher's answer"),row.tans,v=>row.tans=v);const size=field(line,tr('サイズ','Size'),row.boxsize||'4',v=>row.boxsize=v);size.type='number';size.min='1';size.max='100';
   const options=el('div',null,line);options.className='input-options';
   for(const option of ['allowempty','hideanswer']){const label=el('label',null,options);label.className='check-label';const cb=el('input',null,label);cb.type='checkbox';cb.dataset.option=option;cb.checked=(row.options||'').split(/\s*,\s*/).includes(option);el('span',option,label);cb.onchange=()=>{const opts=(row.options||'').split(/\s*,\s*/).filter(Boolean).filter(x=>x!==option);if(cb.checked)opts.push(option);row.options=opts.join(',');};}const remove=button(line,'×',()=>{model.inputs.splice(i,1);renderTemplate();});remove.disabled=model.inputs.length===1;remove.setAttribute('aria-label',tr('解答変数を削除','Remove answer variable'));});
  button(headingRow,tr('＋ 解答変数','＋ Answer variable'),()=>{let n=1;while(model.inputs.some(x=>x.name==='ans'+n))n++;model.inputs.push({name:'ans'+n,type:'algebraic',tans:'ta'+n,boxsize:'4',options:'allowempty'});renderTemplate();});
 }
 function renderMode(){const modeBox=$('modePanel');modeBox.replaceChildren();modeBox.hidden=!model||model.layout!=='compact';if(modeBox.hidden)return;
const modeLine=el('div',null,modeBox);modeLine.className='inline-options';el('strong',tr('判定方式','Mode'),modeLine);for(const mode of ['tree','chain']){const l=el('label',null,modeLine);const r=el('input',null,l);r.type='radio';r.name='stackMode';r.checked=model.mode===mode;r.onchange=()=>model.mode=mode;el('span',mode==='tree'?'Tree':'Chain',l);}help(modeLine,'Treeは最初のTrueで終了し、Chainは全ノードを通ります。配点はチェック関数の結果から計算します。','Tree stops on the first True; Chain visits every node. Weights are computed from the check-function results.');
 }
 function addCheckpoint(index){let n=1;while(model.checks.some(x=>x.id==='check'+n))n++;const row=check(n);row.weight='0';model.checks.splice(index,0,row);renumber();renderTemplate();}
 function renderTemplate(){renderMode();const panel=$('templatePanel');panel.replaceChildren();panel.hidden=!model;if(!model)return;
  if(model.layout!=='compact'){el('p',tr('この版には旧式または個別の判定設定があります。既存設定を保持して本文を編集できます。','This version has legacy or custom tests. Edit basic fields while preserving those settings.'),panel);return;}
  const inputs=el('section',null,panel);inputs.className='panel';renderInputs(inputs);
  const feedback=el('section',null,panel);feedback.className='panel';
  heading(feedback,tr('判定関数','Answer-checking functions'),
   'ansL には、上の解答変数を表示順に並べたリストが入ります。ansL[1] が最初の解答です。各欄には := に続く関数本体を入力します。',
   'ansL contains the answer variables in the order shown above. ansL[1] is the first answer. Enter the function body after :=.');
  for(const [key,name] of Object.entries(functionNames)){
   const validation=key==='validationCode';
   const detail=el('p',validation
    ? tr('正解かどうかを判定する前に、採点に必要な形式や条件を確認します。例えば、解答が x の多項式か、複数の可変行列のサイズが互いに一致するか、必要な行数・列数を満たすかを調べます。採点に進めるなら true、ここで停止するなら false を返します。',
         'Check the format and prerequisites before judging correctness. For example, check whether an answer is a polynomial in x, whether several variable-size matrices have matching dimensions, or whether they have the required number of rows and columns. Return true to continue grading or false to stop.')
    : tr('全体の正解判定と各ノードの判定を [正解判定, ノード1, ノード2, …] の真偽値リストで返します。例えば、行列のサイズが互いに一致しても正しいサイズと異なる場合に専用のフィードバックを出すなら、Validation ではサイズの一致までを確認し、正しいサイズかどうかはここで判定して該当ノードの真・偽メッセージを設定します。',
         'Return a list of booleans in node order: [overall correctness, node 1, node 2, …]. For example, to give targeted feedback when matrices have matching but incorrect dimensions, check that their sizes match in Validation, then check the expected dimensions here and set the corresponding node’s True and False messages.'),feedback);
   detail.className='function-description';detail.id=key+'Help';
   const line=el('div',null,feedback);line.className='section-heading function-field';
   const input=field(line,name+'(ansL):=',functionBodies[name]||'',value=>functionBodies[name]=value,'textarea');
   input.id=key;input.rows=4;input.setAttribute('aria-describedby',detail.id);
  }
  const generated=el('details',null,feedback);
  el('summary',tr('フィードバック変数（自動生成）','Feedback variables (generated)'),generated);
  const fv=el('textarea',null,generated);fv.rows=6;fv.id='feedbackVariables';fv.readOnly=true;
  fv.setAttribute('aria-label',tr('フィードバック変数（自動生成）','Feedback variables (generated)'));
  syncFeedback();
  const validation=el('section',null,panel);validation.className='panel';
  const validationHeading=heading(validation,tr('Validation のフィードバック','Validation feedback'));
  validationHeading.firstElementChild.id='validationFeedbackLabel';
  const hint=help(validationHeading,
   '%_validate が false を返したときに表示する文章です。必要な解答形式と直し方を書きます。例「各基底ベクトルを列ベクトルとして入力してください。」HTML・CASText が使えます。',
   'This message appears when %_validate returns false. Explain the expected format and how to correct it, for example, “Enter each basis vector as a column vector.” HTML and CASText are supported.');
  const validationFeedback=el('textarea',null,validation);validationFeedback.rows=3;validationFeedback.spellcheck=false;
  validationFeedback.value=model.validation.feedback||'';
  validationFeedback.oninput=()=>model.validation.feedback=validationFeedback.value;
  validationFeedback.setAttribute('aria-labelledby','validationFeedbackLabel');
  validationFeedback.setAttribute('aria-describedby',hint.querySelector('[role="tooltip"]').id);
  const correct=el('details',null,panel);correct.className='panel';
  el('summary',tr('正解時のフィードバック','Correct-answer feedback'),correct).id='correctFeedbackLabel';
  const correctFeedback=el('textarea',null,correct);correctFeedback.rows=3;correctFeedback.spellcheck=false;
  correctFeedback.value=model.correct.feedback||'';
  correctFeedback.oninput=()=>model.correct.feedback=correctFeedback.value;
  correctFeedback.setAttribute('aria-labelledby','correctFeedbackLabel');
  model.checks.forEach((r,i)=>{const box=el('section',null,panel);box.className='panel checkpoint';const top=el('div',null,box);top.className='node-heading';el('strong','Node '+(i+1),top);
   const skill=field(top,tr('スキルID','Skill ID'),r.skills||'',v=>r.skills=v);skill.className='skill-id';skill.setAttribute('aria-label',tr('スキルID','Skill ID')+' Node '+(i+1));
   const choose=button(top,tr('参照','Browse'),async()=>{try{await window.PRT_SKILLS.open({value:r.skills||'',onSelect:value=>{r.skills=value;skill.value=value;}});}catch(error){message(error.message);}});choose.className='skill-browse';
   const weight=field(top,tr('配点','Weight'),r.weight,v=>r.weight=v);weight.className='checkpoint-weight';weight.type='number';weight.min='0';weight.max='1';weight.step='0.05';help(top,'Trueのときに加算する配点です。合計は1以下にしてください。','Weight for a True result. The total must not exceed one.');
   const controls=el('div',null,top);controls.className='node-controls';
   for(const [offset,label] of [[-1,'↑'],[1,'↓']]){const b=button(controls,label,()=>{[model.checks[i],model.checks[i+offset]]=[model.checks[i+offset],model.checks[i]];renumber();renderTemplate();});b.title=b.ariaLabel=offset<0?tr('ノードを上へ移動','Move node up'):tr('ノードを下へ移動','Move node down');b.disabled=i+offset<0||i+offset>=model.checks.length;}
   for(const [offset,label] of [[0,'+↑'],[1,'+↓']]){const b=button(controls,label,()=>addCheckpoint(i+offset));b.title=b.ariaLabel=offset===0?tr('この上にノードを追加','Insert node above'):tr('この下にノードを追加','Insert node below');}
   const remove=button(controls,'×',()=>{model.checks.splice(i,1);renumber();renderTemplate();});remove.title=remove.ariaLabel=tr('ノードを削除','Remove node');remove.disabled=model.checks.length===1;
   const messages=el('div',null,box);messages.className='node-messages';const t=el('div',null,messages),f=el('div',null,messages);messageEditor(t,r.trueMessages,tr('メッセージ（真）','Message (True)'));messageEditor(f,r.falseMessages,tr('メッセージ（偽）','Message (False)'));
  });button(panel,tr('＋ ノードを追加','＋ Add node'),()=>addCheckpoint(model.checks.length));

 }
 function renumber(){model.checks.forEach((r,i)=>{r.sans='chkL['+(i+2)+']';});}
 function render(){labels();renderLibraries();renderLanguages();renderQuestion();renderTemplate();$('layoutHelp').replaceChildren();help($('layoutHelp'),'[[ans1]] と書くだけで入力欄とvalidationをXML出力時に生成します。入力直後にTabキーを押すと [[input:ans1]][[validation:ans1]] に補完できます。{@qtext@}は上の問題文です。','Write [[ans1]] to generate input and validation tags on export. Place the cursor immediately after [[ans1]] and press the Tab key to complete [[input:ans1]][[validation:ans1]]. {@qtext@} references the question text above.');renderEvaluation();}

 const create=el('button',null,document.querySelector('header nav'));create.type='button';create.id='newStack';document.querySelector('header nav').insertBefore(create,$('fileMenus'));create.disabled=true;create.textContent=tr('新規サンプル','New sample');create.onclick=async()=>{if(changed()&&!confirm(tr('現在の編集を置き換えますか？','Replace current edits?')))return;try{const response=await fetch('/sample.csv');if(!response.ok)throw Error('Sample load failed');state=await(await request('/api/open',await response.arrayBuffer(),true)).json();window.stackDetail=state;await load(state);if(window.PRT_FILES)window.PRT_FILES.clearHandles();message('');}catch(e){$('stackStatus').textContent=e.message;}};

 $('editStack').onclick=()=>load(window.stackDetail);
 $('stackForm').onsubmit=async e=>{e.preventDefault();$('saveStack').disabled=true;try{state=await(await request(creating?'/api/create-stack':'/api/action',{fields:fields(),revision})).json();revision=state.revision;creating=false;dirty=true;window.render();render();updateDirty();window.stackDetail=state;message(tr('編集を適用しました。','Edits applied.'),true);if(state.callbackOrigin){dirty=false;window.close();}}catch(e){$('stackStatus').textContent=e.message;}finally{$('saveStack').disabled=false;}};
 $('stackText').addEventListener('keydown',e=>{if(e.key!=='Tab'||e.shiftKey)return;const t=e.target;const m=t.value.slice(0,t.selectionStart).match(/\[\[(ans[A-Za-z0-9_]+)\]\]$/);if(m&&t.selectionStart===t.selectionEnd){e.preventDefault();t.setRangeText('[[input:'+m[1]+']][[validation:'+m[1]+']]',t.selectionStart-m[0].length,t.selectionEnd,'end');}});
 $('language').addEventListener('change',()=>{if(ready)render();});window.addEventListener('beforeunload',e=>{if(changed()){e.preventDefault();e.returnValue='';}});
 window.PRT_EDITOR={fields,isOpen,markSaved,load,requireName,updateDirty};
 $('stackName').addEventListener('input',()=> $('stackName').setCustomValidity(''));
 $('stackForm').addEventListener('input',()=>queueMicrotask(()=>{updateDirty();updateEvaluationStatus();}));$('stackForm').addEventListener('change',()=>queueMicrotask(()=>{updateDirty();updateEvaluationStatus();}));$('stackForm').addEventListener('click',()=>queueMicrotask(()=>{updateDirty();updateEvaluationStatus();}));
 window.MCQ_PRACTICE={languages:()=>model?.settings?.languages||['ja','en'],language:()=>model?.settings?.baseLanguage||lang,snapshot:()=>({fields:fields(),revision,lang:model?.settings?.baseLanguage||lang}),request:async(route,payload)=>(await request('/api/stack/'+route,payload)).json()};
})();
