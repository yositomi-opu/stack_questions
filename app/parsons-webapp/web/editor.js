/* XML/math/HTML are source data; never insert imported content with innerHTML. */
'use strict';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
let sid=params.get('session'),ui=params.get('lang')==='en'?'en':'ja',state,model,textLang,dirty=false,trial=[],handles={};
const tr=(ja,en)=>ui==='ja'?ja:en;
const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const ids=text=>text.split(/[\s,]+/).filter(Boolean);
const status=text=>$('status').textContent=text;
async function request(path,data,raw=false){const response=await fetch(path,{method:data===undefined?'GET':'POST',headers:{'X-Qbank-Request':'1','X-Editor-Session':sid||''},...(data===undefined?{}:{body:raw?data:JSON.stringify(data)})});if(!response.ok){const d=await response.json();throw Error(d.error);}return response;}
function mark(){dirty=true;}
function current(){model.question[textLang]=$('question').value;model.feedback.true[textLang]=$('feedbackTrue').value;model.feedback.false[textLang]=$('feedbackFalse').value;model.answer=ids($('answer').value);model.constraints=$('constraints').value.split('\n').filter(x=>x.trim()).map(ids);model.grading=$('grading').value;}
function fields(){current();return {name:$('name').value.trim(),questionvariables:$('variables').value,questiontext:state.editFields.questiontext||'',generalfeedback:$('generalfeedback').value,template:JSON.stringify(model)};}
function nameRequired(){if(!$('name').value.trim()){$('name').focus();throw Error(tr('問題名を入力してください。','Enter a question title.'));}}
function button(parent,label,fn){const b=node('button',label);b.type='button';b.onclick=()=>{try{const result=fn();if(result?.catch)result.catch(e=>status(e.message));}catch(e){status(e.message);}};parent.append(b);return b;}
function labels(){$('newQuestion').disabled=!!state?.callbackOrigin;document.documentElement.lang=ui;$('uiLanguage').value=ui;document.querySelectorAll('[data-ja]').forEach(n=>n.textContent=n.dataset[ui]);$('saveClose').textContent=state?.callbackOrigin?tr('保存して終了（問題バンクへ戻る）','Save and close (return to bank)'):tr('編集を適用','Apply edits');$('name').placeholder=tr('問題のタイトル','Question title');}
function controls(){
 $('textLanguage').replaceChildren(...model.languages.map(x=>new Option(x,x)));$('textLanguage').value=textLang;
 $('baseLanguage').replaceChildren(...model.languages.map(x=>new Option(x,x)));$('baseLanguage').value=model.baseLanguage;
 const codes=[...new Set(['ja','en','fr','it','de','pt','zh','ko','ru','sv','es',...model.languages])];$('languages').replaceChildren();
 for(const code of codes){const label=node('label',code),check=node('input');check.type='checkbox';check.checked=model.languages.includes(code);check.onchange=()=>{current();if(check.checked){model.languages.push(code);for(const m of [model.question,model.feedback.true,model.feedback.false,...model.steps.map(s=>s.messages)])m[code]??='';}else {if(code===model.baseLanguage){check.checked=true;status(tr('標準言語は解除できません。','The base language must remain selected.'));return;}model.languages=model.languages.filter(x=>x!==code);if(textLang===code)textLang=model.baseLanguage;}mark();render();};label.prepend(check);$('languages').append(label);}
}
function render(){
 if(!model||model.mode!=='parsons')throw Error(tr('このXMLは対応するParsonsパターンではありません。一般のSTACK Edit WebAppで確認してください。','This Parsons pattern is unsupported. Use STACK Edit WebApp for general XML editing.'));
 $('form').hidden=false;controls();labels();$('question').value=model.question[textLang]||'';$('feedbackTrue').value=model.feedback.true[textLang]||'';$('feedbackFalse').value=model.feedback.false[textLang]||'';$('answer').value=model.answer.join(', ');$('grading').value=model.grading;$('constraints').value=(model.constraints||[]).map(a=>a.join(', ')).join('\n');
 $('orderSection').hidden=model.grading==='dag';$('dagSection').hidden=model.grading!=='dag';$('steps').replaceChildren();
 model.steps.forEach((step,index)=>{const row=node('div');row.className='step';const id=node('input');id.value=step.id;id.setAttribute('aria-label','Step ID');id.onchange=()=>{current();const old=step.id;step.id=id.value.trim();for(const list of [model.answer,...model.alternatives,...model.constraints])for(let j=0;j<list.length;j++)if(list[j]===old)list[j]=step.id;mark();render();};const text=node('textarea');text.rows=1;text.value=step.messages[textLang]||'';text.setAttribute('aria-label',step.id+' '+textLang);text.oninput=()=>{step.messages[textLang]=text.value;mark();};const actions=node('div');actions.className='actions';button(actions,'＋',()=>{current();if(!model.answer.includes(step.id))model.answer.push(step.id);mark();render();});for(const [label,delta] of [['↑',-1],['↓',1]])button(actions,label,()=>{current();const j=index+delta;if(j>=0&&j<model.steps.length){[model.steps[index],model.steps[j]]=[model.steps[j],model.steps[index]];mark();render();}});button(actions,'×',()=>{current();if(model.answer.includes(step.id)||model.alternatives.some(a=>a.includes(step.id)))throw Error(tr('先に正解順序からこのIDを除いてください。','Remove this ID from accepted orders first.'));model.steps.splice(index,1);mark();render();});row.append(id,text,actions);$('steps').append(row);});
 $('alternatives').replaceChildren();model.alternatives.forEach((order,i)=>{const row=node('div');row.className='alternative';const input=node('input');input.value=order.join(', ');input.setAttribute('aria-label','Alternative '+(i+1));input.oninput=()=>{model.alternatives[i]=ids(input.value);mark();};row.append(input);button(row,'×',()=>{model.alternatives.splice(i,1);mark();render();});$('alternatives').append(row);});
 $('answerDisplay').textContent=model.answer.map(id=>id+': '+(model.steps.find(s=>s.id===id)?.messages[textLang]||'?')).join('\n');renderTrial();
}
function renderTrial(){
 $('tryChoices').replaceChildren();$('tryOrder').replaceChildren();
 for(const step of model.steps)if(!trial.includes(step.id))button($('tryChoices'),step.id,()=>{trial.push(step.id);renderTrial();});
 for(const [i,id] of trial.entries()){const li=node('li',model.steps.find(s=>s.id===id)?.messages[textLang]||id);li.draggable=true;li.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i));li.ondragover=e=>e.preventDefault();li.ondrop=e=>{e.preventDefault();const j=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(j)&&j>=0&&j<trial.length){const [item]=trial.splice(j,1);trial.splice(i,0,item);renderTrial();}};for(const [label,delta] of [['↑',-1],['↓',1]])button(li,label,()=>{const j=i+delta;if(j>=0&&j<trial.length){[trial[i],trial[j]]=[trial[j],trial[i]];renderTrial();}});button(li,'×',()=>{trial.splice(i,1);renderTrial();});$('tryOrder').append(li);}
}
const variableEvaluation=createVariableEvaluation({
 button:$('evaluateVariables'),status:$('evaluationStatus'),details:$('evaluationResults'),
 output:$('evaluationOutput'),source:()=>$('variables').value,tr,
 request:async()=>(await request('/api/variables/evaluate',{revision:state.revision,fields:fields()})).json(),
});
$('variables').addEventListener('input',variableEvaluation.update);
async function load(next){preparedTranslation=null;state=next;model=JSON.parse(next.editFields.template||'null');textLang=model?.baseLanguage;$('name').value=next.editFields.name||'';$('variables').value=next.editFields.questionvariables||'';$('generalfeedback').value=next.editFields.generalfeedback||'';dirty=false;trial=[];variableEvaluation.reset();render();status((next.report||[]).join('\n'));}
async function apply(){nameRequired();const response=await request('/api/action',{revision:state.revision,fields:fields()});state=await response.json();dirty=false;if(state.callbackOrigin&&window.opener)window.opener.postMessage({type:'qbank-editor-saved',token:state.token},state.callbackOrigin);status(tr('保存しました。','Saved.'));if(state.callbackOrigin)window.close();}
async function save(format,overwrite=false,view=false,localOnly=false){if(!view)nameRequired();const data=fields();const response=await request('/api/export',{revision:state.revision,format,fields:data});const blob=await response.blob();if(view){const d=node('dialog'),pre=node('pre',await blob.text());d.append(pre);button(d,tr('閉じる','Close'),()=>d.remove());document.body.append(d);d.showModal();return;}if(!localOnly&&format==='xml'&&state.callbackOrigin){await apply();return;}const title=data.name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_');const filename=(format==='xml'?'012.':'')+title+(format==='xml'?'-parsons':'')+'.'+format;if(window.showSaveFilePicker){let h=overwrite?handles[format]:null;if(!h)h=await showSaveFilePicker({suggestedName:filename});const w=await h.createWritable();await w.write(blob);await w.close();handles[format]=h;}else{if(overwrite)throw Error('Overwrite is unavailable in this browser');download(blob,filename);}dirty=false;status(tr('保存しました。','Saved.'));}
function download(blob,name){const a=node('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function translationSource(code){return Object.fromEntries([['question',model.question],['feedbackTrue',model.feedback.true],['feedbackFalse',model.feedback.false],...model.steps.map(s=>['step:'+s.id,s.messages])].map(([id,m])=>[id,{true:m[code]||'',false:''}]));}
async function applyTranslations(translations,source){const staged={};for(const [code,result] of Object.entries(translations)){if(!model.languages.includes(code)||code===model.baseLanguage)throw Error('Unknown translation language');if(JSON.stringify(Object.keys(source).sort())!==JSON.stringify(Object.keys(result).sort()))throw Error('Translation keys differ');staged[code]={};const keys=Object.keys(source);for(let i=0;i<keys.length;i+=50){const batch=keys.slice(i,i+50),messages=Object.fromEntries(batch.map(k=>[k,source[k]])),subset=Object.fromEntries(batch.map(k=>[k,result[k]]));Object.assign(staged[code],(await(await request('/api/translation-validate',{messages,result:subset})).json()).result);}}for(const [code,result] of Object.entries(staged)){model.question[code]=result.question.true;model.feedback.true[code]=result.feedbackTrue.true;model.feedback.false[code]=result.feedbackFalse.true;for(const step of model.steps)step.messages[code]=result['step:'+step.id].true;}mark();render();}
function menus(){
 for(const format of ['csv','xml']){const details=node('details'),summary=node('summary',format.toUpperCase());const items=node('div');items.className='menu-items';details.append(summary,items);for(const [ja,en,fn] of [['読込','Open',()=>{if(state.callbackOrigin)throw Error('Open in a standalone editor');$('sourceFile').accept='.'+format;$('sourceFile').click();}],['表示','View',()=>save(format,false,true)],['保存','Save',()=>save(format)],['上書','Overwrite',()=>save(format,true)],['ファイルに退避','Save local copy',()=>save(format,false,false,true)]]){const b=button(items,tr(ja,en),fn);b.dataset.ja=ja;b.dataset.en=en;if(en==='Overwrite'&&!window.showSaveFilePicker)b.disabled=true;} $('menus').append(details);}
 $('menus').append($('previewButton'));
 const project=node('details'),summary=node('summary',tr('作業ZIP','Project ZIP'));
 summary.dataset.ja='作業ZIP';summary.dataset.en='Project ZIP';const projectItems=node('div');projectItems.className='menu-items';project.append(summary,projectItems);$('menus').append(project);
 const open=button(projectItems,tr('読込','Open'),()=>{if(state.callbackOrigin)throw Error('Open in a standalone editor');$('sourceFile').accept='.zip';$('sourceFile').click();});
 open.dataset.ja='読込';open.dataset.en='Open';
 const saveZip=button(projectItems,tr('保存','Save'),async()=>{nameRequired();download(await(await request('/api/project-export',{revision:state.revision,fields:fields()})).blob(),'parsons-project.zip');dirty=false;});saveZip.dataset.ja='保存';saveZip.dataset.en='Save';
}
$('newQuestion').onclick=async()=>{
 try{
  if(state.callbackOrigin)throw Error('Open in a standalone editor');
  if(dirty&&!confirm(tr('現在の編集を置き換えますか？','Replace current edits?')))return;
  sid=(await(await request('/api/session',{})).json()).session;
  const url=new URL(location.href);url.searchParams.set('session',sid);history.replaceState(null,'',url);
  handles={};await load(await(await request('/api/state')).json());
 }catch(error){status(error.message);}
};
$('previewButton').onclick=()=>{
 const panel=$('orderingPreview'), marker=node('span'), dialog=node('dialog');
 panel.before(marker);panel.open=true;dialog.append(panel);
 const close=button(dialog,tr('閉じる','Close'),()=>dialog.close());
 dialog.addEventListener('close',()=>{marker.replaceWith(panel);dialog.remove();},{once:true});
 document.body.append(dialog);dialog.showModal();close.focus();
};
$('saveClose').onclick=()=>apply().catch(e=>status(e.message));
$('uiLanguage').onchange=()=>{ui=$('uiLanguage').value;labels();variableEvaluation.render();};$('textLanguage').onchange=()=>{current();textLang=$('textLanguage').value;render();};$('baseLanguage').onchange=()=>{current();model.baseLanguage=$('baseLanguage').value;mark();};
for(const id of ['name','variables','question','answer','constraints','generalfeedback','feedbackTrue','feedbackFalse'])$(id).addEventListener('input',mark);
$('grading').onchange=()=>{current();mark();render();};
$('addStep').onclick=()=>{current();let i=1;while(model.steps.some(s=>s.id==='s'+i))i++;model.steps.push({id:'s'+i,messages:Object.fromEntries(model.languages.map(c=>[c,'']))});mark();render();};
$('addAlternative').onclick=()=>{current();model.alternatives.push([...model.answer]);mark();render();};
$('checkOrder').onclick=()=>{current();const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);const correct=model.grading==='dag'?trial.length===model.answer.length&&model.answer.every(x=>trial.includes(x))&&model.constraints.every(chain=>chain.every((x,i)=>!i||trial.indexOf(chain[i-1])<trial.indexOf(x))):[model.answer,...model.alternatives].some(a=>equal(a,trial));$('tryResult').textContent=correct?tr('順序条件を満たしています。','Order accepted.'):tr('順序条件と一致しません。','Order does not match.');};
$('sourceFile').onchange=async()=>{const f=$('sourceFile').files[0];if(!f)return;try{if(state.callbackOrigin)throw Error('Open in a standalone editor');if(dirty&&!confirm(tr('未保存の編集を置き換えますか？','Replace unsaved edits?')))return;await load(await(await request('/api/open',await f.arrayBuffer(),true)).json());handles={};}catch(e){status(e.message);}finally{$('sourceFile').value='';}};
let preparedTranslation;
$('translationRequest').onclick=()=>{
 current();
 const sourceLanguage=model.baseLanguage, targets=model.languages.filter(code=>code!==sourceLanguage);
 if(!targets.length){status(tr('展開先の言語を選択してください。','Select a target language.'));return;}
 const source=translationSource(sourceLanguage);
 preparedTranslation=JSON.stringify({sourceLanguage,source});
 const payload={sourceLanguage,translations:Object.fromEntries(targets.map(code=>[code,source]))};
 $('translationJSON').value=[
   tr('以下のSTACK教材を '+model.baseLanguage+' から '+targets.join(', ')+' に翻訳してください。','Translate the STACK material below from '+model.baseLanguage+' into '+targets.join(', ')+'.'),
   tr('translations の各言語で true と false の文章を翻訳し、空文字・キー・項目IDを保持してください。','Translate prose in the true and false fields for each language in translations. Preserve empty strings, keys and field IDs.'),
   tr('数式、変数名、CASText、HTMLタグを保持してください。例えば <br> は改行に置き換えず、文字どおり残してください。','Preserve formulas, variable names, CASText and literal HTML tags. Keep <br> exactly as written instead of replacing it with a newline.'),
   tr('引用符、バックスラッシュ、改行をJSONとしてエスケープし、json コードブロック1つで返してください。','Escape quotes, backslashes and line breaks for JSON. Reply with one fenced json code block.'),
   '',JSON.stringify(payload,null,2)
  ].join('\n');
};
$('translationApply').onclick=async()=>{try{current();const data=JSON.parse($('translationJSON').value.trim().replace(/^\x60{3}(?:json)?\s*\n([\s\S]*?)\n\x60{3}$/i,'$1'));const source=translationSource(model.baseLanguage);if(data.sourceLanguage!==model.baseLanguage||(data.messages?JSON.stringify(data.messages)!==JSON.stringify(source):preparedTranslation!==JSON.stringify({sourceLanguage:model.baseLanguage,source})))throw Error('Translation source changed');await applyTranslations(data.translations,source);status(tr('翻訳を反映しました。','Translations applied.'));}catch(e){status(e.message);}};
$('translateAI').onclick=async()=>{const b=$('translateAI');b.disabled=true;try{current();const source=translationSource(model.baseLanguage),signature=JSON.stringify(model),staged={};for(const target of model.languages.filter(x=>x!==model.baseLanguage)){staged[target]={};const keys=Object.keys(source);for(let i=0;i<keys.length;i+=50){const messages=Object.fromEntries(keys.slice(i,i+50).map(k=>[k,source[k]]));const data=await(await request('/api/translation',{sourceLanguage:model.baseLanguage,target,messages})).json();Object.assign(staged[target],data.result);}}current();if(JSON.stringify(model)!==signature)throw Error('Source changed; translation not applied');await applyTranslations(staged,source);}catch(e){status(e.message);}finally{b.disabled=false;}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
(async()=>{try{menus();if(!sid){sid=(await(await request('/api/session',{})).json()).session;const u=new URL(location.href);u.searchParams.set('session',sid);history.replaceState(null,'',u);}await load(await(await request('/api/state')).json());}catch(e){status(e.message);}})();
