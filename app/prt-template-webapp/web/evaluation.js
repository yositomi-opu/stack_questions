/* Shared problem-variable evaluation controls for the STACK authoring editors. */
window.createVariableEvaluation=({button,status,source,request,tr})=>{
 let initial, result, evaluatedSource, running=false, generation=0;

 const resultsButton=document.createElement('button');
 resultsButton.type='button';
 resultsButton.setAttribute('aria-haspopup','dialog');
 resultsButton.setAttribute('aria-controls','evaluationResults');
 button.after(resultsButton);
 const dialog=document.createElement('dialog');
 dialog.id='evaluationResults';
 dialog.className='variable-evaluation-dialog';
 dialog.setAttribute('aria-labelledby','evaluationResultsTitle');
 document.body.append(dialog);
 const header=element('header',null,dialog);
 const title=element('h2',null,header);
 title.id='evaluationResultsTitle';
 const close=element('button',null,header);
 close.type='button';close.autofocus=true;
 close.onclick=()=>dialog.close();
 const staleNotice=element('p',null,dialog);
 staleNotice.className='variable-evaluation-status';
 staleNotice.dataset.state='stale';
 const output=element('div',null,dialog);
 output.id='evaluationOutput';
 output.className='variable-evaluation-output';

 function update(){
  const changed=source()!==(result?evaluatedSource:initial);
  status.dataset.state=running?'loading':changed?'stale':result?(result.ok?'ready':'error'):'idle';
  status.textContent={
   loading:tr('Maximaで評価中…','Evaluating with Maxima…'),
   stale:result?tr('入力が変更されました。もう一度評価してください。','Inputs changed. Evaluate again.'):
    tr('入力が変更されました。問題変数を評価してください。','Inputs changed. Evaluate the variables.'),
   ready:tr('評価完了','Evaluation complete'),
   error:tr('評価エラー','Evaluation error'),
   idle:tr('未評価','Not evaluated'),
  }[status.dataset.state];
  button.textContent=tr('評価','Evaluate');
  button.setAttribute('aria-label',tr('問題変数を評価','Evaluate question variables'));
  button.disabled=running;
  button.setAttribute('aria-describedby',status.id);
  resultsButton.textContent=title.textContent=tr('評価結果','Evaluation results');
  resultsButton.disabled=!result;
  close.textContent=tr('閉じる','Close');
  staleNotice.hidden=!result||!changed;
  staleNotice.textContent=tr('入力が変更されています。表示中の結果は前回の評価です。','Inputs changed. These are the previous results.');
 }
 function element(tag,text,parent=output){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  parent.append(node);
  return node;
 }
 function render(){
  update();output.replaceChildren();
  if(!result){if(dialog.open)dialog.close();return;}
  if(result.error)element('p',result.error);
  if(result.functions?.length){
   const list=element('ul');
   const states={
    defined:tr('定義済み','Defined'),
    missing:tr('引数1個の関数定義が見つかりません','No one-argument definition found'),
    unchecked:tr('未確認','Could not verify'),
   };
   for(const item of result.functions)
    element('li',item.name+' · '+states[item.status],list);
  }
  if(result.variables?.length){
   const table=element('table'),header=table.createTHead().insertRow(),body=table.createTBody();
   for(const label of [tr('変数','Variable'),tr('種類','Type'),tr('長さ','Length'),tr('値','Value')])element('th',label,header);
   for(const item of result.variables){
    const row=body.insertRow();
    for(const value of [item.name,item.type,item.length,item.ok===false?item.error:item.value])
     element('td',String(value??''),row);
   }
  }
  if(result.diagnostics)element('pre',result.diagnostics);
  if(result.ok&&!result.variables?.length)element('p',tr('表示する変数がありません。','No variables to display.'));
 }
 function showResults(){
  if(!result)return;
  render();
  if(!dialog.open)dialog.showModal();
 }
 resultsButton.onclick=showResults;
 button.onclick=async()=>{
  if(running)return;
  const id=generation, signature=source();
  running=true;update();
  let response;
  try{response=await request();}
  catch(error){response={ok:false,error:error.message};}
  if(id!==generation)return;
  evaluatedSource=signature;result=response;running=false;showResults();
 };
 return {
  update,render,
  reset(){generation++;initial=source();result=null;running=false;render();},
 };
};
