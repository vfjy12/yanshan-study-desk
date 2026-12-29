// Connect the desktop three-mode workbench to Markdown questions in the active vault.
// The original built-in examples remain available through the "内置示例" choice.
const bankDesk18={active:false,scope:'paper',groups:[],rows:[],loaded:{},currentKey:'',currentTitle:'',base:null,loading:false};
const cloneBank18=value=>value==null?value:JSON.parse(JSON.stringify(value));
const bankStateKeys18=['answers','chosen','lines','optionNotes','memo','flags11','sheets','partAnswers15','sample','answerCause6','reason','parked16','attempt16','examSubmitted12','examAnswers12','examResult12','testStart16','lastExamReview16'];

function bankLabel18(row,index){
 const no=row.seq||index+1;
 return [row.paperTitle||'',`第 ${no} 题`,row.type||row.part||''].filter(Boolean).join(' · ')
}
function bankPlaceholder18(row,index){
 return {type:String(row.type||row.part||'题目'),stem:'正在读取题目…',ask:bankLabel18(row,index),opts:['','','',''],key:0,tags:[row.type||row.part||''],why:['','','','']}
}
function bankRowsForScope18(){
 if(bankDesk18.scope==='module'){
  const modules=new Map();
  for(const group of bankDesk18.groups)for(const row of group.rows){
   const name=row.part||row.type||'未分类';
   if(!modules.has(name))modules.set(name,{id:'module:'+name,title:name,rows:[]});
   modules.get(name).rows.push({...row,paperTitle:group.title,paperId:group.id})
  }
  return [...modules.values()].sort((a,b)=>a.title.localeCompare(b.title,'zh'))
 }
 return bankDesk18.groups.map(group=>({...group,rows:group.rows.map(row=>({...row,paperTitle:group.title,paperId:group.id}))}))
}
function bankCurrentState18(){
 if(!bankDesk18.active)return;
 db.bankAttempts18??={};
 db.bankAttempts18[bankDesk18.currentKey]=Object.fromEntries(bankStateKeys18.map(k=>[k,cloneBank18(db[k])]));
}
function bankClearAttempt18(){
 for(const key of ['answers','chosen','lines','optionNotes','memo','flags11','sheets','partAnswers15','sample','answerCause6','reason'])db[key]={};
 db.parked16={};db.attempt16=mode;db.examSubmitted12=false;db.examAnswers12={};db.examResult12=null;db.testStart16=mode==='exam'?Date.now():0;db.lastExamReview16=false;
}
function bankRestoreAttempt18(key){
 const saved=db.bankAttempts18?.[key];
 if(!saved){bankClearAttempt18();return}
 for(const k of bankStateKeys18)if(saved[k]!==undefined)db[k]=cloneBank18(saved[k]);
}
function bankSetQuestions18(rows,title,key){
 if(!rows?.length)return msg('这个筛选范围里没有题目。');
 if(!bankDesk18.base){
  bankDesk18.base={qs:qs.slice(),titles:titles11.slice(),parts:parts11.slice(),topic,mode,state:Object.fromEntries(bankStateKeys18.map(k=>[k,cloneBank18(db[k])]))};
 }
 bankCurrentState18();
 bankDesk18.active=true;bankDesk18.rows=rows;bankDesk18.currentKey=key;bankDesk18.currentTitle=title;bankDesk18.loaded={};
 qs.splice(0,qs.length,...rows.map(bankPlaceholder18));
 titles11.splice(0,titles11.length,...rows.map((row,i)=>bankLabel18(row,i)));
 parts11.splice(0,parts11.length,...rows.map(row=>String(row.part||row.type||title||'题库')));
 topics['题库']= [...new Set(parts11)].filter(Boolean);
 topic=parts11[0]||'题库';
 bankRestoreAttempt18(key);
 prevQuestion=-1;prevHtml='';n=0;reset11();save();render(true);
 ensureBankQuestion18(0)
}
function bankExit18(){
 if(!bankDesk18.base)return;
 bankCurrentState18();
 const base=bankDesk18.base;
 qs.splice(0,qs.length,...base.qs);titles11.splice(0,titles11.length,...base.titles);parts11.splice(0,parts11.length,...base.parts);
 topic=base.topic;mode=base.mode;
 for(const k of bankStateKeys18)db[k]=cloneBank18(base.state[k]);
 bankDesk18.active=false;bankDesk18.rows=[];bankDesk18.loaded={};bankDesk18.currentKey='';bankDesk18.base=null;
 prevQuestion=-1;prevHtml='';reset11();save();render(true)
}
function bankQuestionToLocal18(z,row,index){
 const source=z?.question||{};
 const fallbackFront=(z?.front||[]).map(x=>x.text||'题目图片').join('\n');
 const options=Array.isArray(source.opts)?source.opts.slice(0,4):['','','',''];
 while(options.length<4)options.push('');
 return {
  type:String(source.type||row.type||row.part||'题目'),
  stem:String(source.stem||fallbackFront||'题干'),
  ask:String(source.ask||bankLabel18(row,index)),
  opts:options,
  key:Number.isInteger(source.key)&&source.key>=0?source.key:0,
  tags:Array.isArray(source.tags)?source.tags.map(String):[String(row.type||row.part||'')],
  why:Array.isArray(source.why)?source.why.slice(0,4):['','','',''],
  bankTarget:row.target,
  bankTitle:z?.title||bankLabel18(row,index)
 }
}
async function ensureBankQuestion18(index){
 if(!bankDesk18.active||bankDesk18.loaded[index])return;
 const row=bankDesk18.rows[index];if(!row)return;
 bankDesk18.loaded[index]='loading';
 try{
  const z=await ask18('question',row.target);
  if(!bankDesk18.active||bankDesk18.rows[index]!==row)return;
  qs[index]=bankQuestionToLocal18(z,row,index);bankDesk18.loaded[index]=true;
  prevHtml='';drawNav();drawPaper();drawAux()
 }catch(error){
  bankDesk18.loaded[index]='error';
  if(index===n){paper.innerHTML='<div class="sampleInfo">'+esc(error.message||'题目读取失败')+'</div>';$('#paperInfo').textContent='题库读取失败'}
 }
}
function bankRenderBottom18(){
 const bottom=$('#bottom');if(!bottom||space)return;
 bottom.classList.add('hasBankFilter18');
 const oldChildren=[...bottom.children];
 if(!bottom.querySelector('.bottomMain18')){
  const main=document.createElement('div');main.className='bottomMain18';
  oldChildren.forEach(child=>main.appendChild(child));
  bottom.replaceChildren(main);
 }
 const groups=bankRowsForScope18();
 const selected=bankDesk18.currentKey;
 const buttons=['paper','module'].map(scope=>'<button type="button" class="'+(bankDesk18.scope===scope?'active ':'')+'bankScope18" data-bank-scope18="'+scope+'">'+(scope==='paper'?'按卷子':'按模块')+'</button>').join('');
 const options=groups.map(group=>'<option value="'+esc(group.id)+'" '+(group.id===selected?'selected':'')+'>'+esc(group.title)+'（'+group.rows.length+' 题）</option>').join('');
 bottom.insertAdjacentHTML('beforeend','<div class="bankFilter18"><span class="bankFilterTitle18">题库学习</span><span class="bankScopeButtons18">'+buttons+'</span><select id="bankPick18" aria-label="题库范围"><option value="">选择范围</option>'+options+'</select>'+ (bankDesk18.active?'<button type="button" class="bankExit18" data-bank-exit18="1">回到示例</button>':'')+'</div>');
 if(!bankDesk18.groups.length&&!bankDesk18.loading){bankDesk18.loading=true;loadBankGroups18()}
}
async function loadBankGroups18(){
 try{bankDesk18.groups=await ask18('bank');drawNav();}
 catch(error){bankDesk18.groups=[];msg(error.message||'题库读取失败')}
 finally{bankDesk18.loading=false}
}
function bankDrawPaper18(){
 if(bankDesk18.active&&!bankDesk18.loaded[n]){
  paper.innerHTML='<div class="sampleInfo">正在读取题目…</div>';
  $('#paperInfo').textContent=(bankDesk18.currentTitle||'题库')+' · '+(n+1)+' / '+qs.length;
  ensureBankQuestion18(n);return
 }
 baseDrawPaper18();
}
function bankDrawNav18(){baseDrawNav18();bankRenderBottom18()}
function bankJump18(index,stay=false){
 if(bankDesk18.active&&index>=0&&index<bankDesk18.rows.length){baseJump18(index,stay);ensureBankQuestion18(index);return}
 return baseJump18(index,stay)
}
function initBankDesk18(){
 if(bankDesk18.initialized)return;bankDesk18.initialized=true;
 const style=document.createElement('style');style.textContent='.hasBankFilter18{display:grid!important;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto;align-content:center;gap:1px!important;padding-block:4px!important}.bottomMain18{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;min-height:31px}.bottomMain18>*{min-width:0}.bottomMain18 .row{flex-wrap:nowrap;white-space:nowrap}.bankFilter18{display:flex;align-items:center;gap:7px;min-width:0;padding:5px 8px;border-top:1px solid var(--line);color:var(--dim);overflow:hidden}.bankFilterTitle18{flex:none;font-weight:700;color:var(--ink);font-size:13px}.bankScopeButtons18{display:flex;gap:4px;flex:none}.bankScope18,.bankExit18{border:1px solid var(--edge);background:var(--sheet);color:var(--ink);border-radius:7px;padding:3px 8px;min-height:28px;font-size:12px;cursor:pointer;white-space:nowrap}.bankScope18.active{background:var(--blue);color:white;border-color:var(--blue)}#bankPick18{min-width:0;flex:1 1 260px;max-width:none;border:1px solid var(--edge);border-radius:7px;padding:3px 7px;min-height:28px;background:var(--sheet);color:var(--ink);text-overflow:ellipsis}.bankExit18{flex:none;color:var(--dim)}#workspace:has(.hasBankFilter18){grid-template-rows:clamp(54px,min(8.6vh,6.6vw),110px) minmax(0,1fr) 78px}@media(max-width:900px){.bankFilter18{font-size:12px}.bankFilter18 #bankPick18{flex-basis:160px}}@media(max-width:760px){#workspace:has(.hasBankFilter18){grid-template-rows:48px minmax(0,1.3fr) minmax(0,1fr) 88px}.hasBankFilter18{grid-template-rows:auto auto;align-content:center}.bottomMain18{gap:3px}.bottomMain18 small{display:none}.bottomMain18 .row{gap:3px}.bottomMain18 button{font-size:12px;padding:3px 5px}.bankFilter18{gap:4px;padding:4px 5px;overflow-x:auto;white-space:nowrap}.bankFilterTitle18{font-size:12px}.bankScope18,.bankExit18,#bankPick18{flex:none!important;font-size:11px;min-height:27px}.bankFilter18 #bankPick18{width:min(58vw,270px)}}';document.head.appendChild(style);
 const oldSetup=setupExtension12;
 // This function is called by the wrapper below after the normal extension has installed its views.
 const oldDrawPaper=drawPaper,oldDrawNav=drawNav,oldJump=jump;
 baseDrawPaper18=oldDrawPaper;baseDrawNav18=oldDrawNav;baseJump18=oldJump;
 drawPaper=bankDrawPaper18;drawNav=bankDrawNav18;jump=bankJump18;
 document.addEventListener('click',event=>{
  const scope=event.target.closest('[data-bank-scope18]');
  if(scope){event.preventDefault();event.stopImmediatePropagation();bankDesk18.scope=scope.dataset.bankScope18;drawNav();return}
  const exit=event.target.closest('[data-bank-exit18]');
  if(exit){event.preventDefault();event.stopImmediatePropagation();bankExit18()}
 },true);
 document.addEventListener('change',event=>{
  const select=event.target.closest('#bankPick18');if(!select)return;
  event.stopImmediatePropagation();const group=bankRowsForScope18().find(row=>row.id===select.value);
  if(group)bankSetQuestions18(group.rows,group.title,group.id)
 },true);
}
let baseDrawPaper18,baseDrawNav18,baseJump18;
const setupExtension18=setupExtension12;
setupExtension12=function(){setupExtension18();initBankDesk18()};
