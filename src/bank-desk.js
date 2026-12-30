const bankDesk18={active:false,scope:'paper',groups:[],rows:[],loaded:{},currentKey:'',currentTitle:'',base:null,loading:false,ready:false,task:''};
const bankStateKeys18=[...independent16,'tags','types','redo17','parked16','attempt16','examSubmitted12','examAnswers12','examResult12','testStart16','lastExamReview16','penRound16'];
const bankFields19=()=>Object.fromEntries(bankStateKeys18.map(k=>[k,db[k]]));
function bankSnapshot19(){
 if(!bankDesk18.active)return db;
 // Keep the example attempts at the original keys. The selected scope is
 // separately recoverable even after closing Obsidian without changing papers.
 bankCurrentState18();
 return {...db,...bankDesk18.base.state}
}
function bankCurrentState18(){
 if(!bankDesk18.active)return;
 const resolved=new Set(Object.keys(db.examAnswers12||{}));
 for(const a of [db,...Object.values(db.parked16||{})])for(const i of Object.keys(a.answers||{}))resolved.add(i);
 const answeredKeys=Object.fromEntries([...resolved].map(i=>[i,qs[i]?.key]));
 const answeredPaths20=Object.fromEntries([...new Set([...resolved,...Object.keys(db.types||{})])].map(i=>[i,qs[i]?.bankTarget]));
 (db.bankAttempts18??={})[bankDesk18.attemptKey]={...bankFields19(),index19:n,answeredKeys,answeredPaths20}
}
function bankGroups19(scope){
 if(scope==='paper')return bankDesk18.groups;
 if(bankDesk18.modules)return bankDesk18.modules;
 const modules=new Map();
 for(const group of bankDesk18.groups)for(const row of group.rows){
  const name=row.part||row.type||'未分类';
  if(!modules.has(name))modules.set(name,{id:'module:'+name,title:name,rows:[]});
  modules.get(name).rows.push(row)
 }
 return bankDesk18.modules=[...modules.values()].sort((a,b)=>a.title.localeCompare(b.title,'zh'))
}
function bankRowsForScope18(){return bankGroups19(bankDesk18.scope)}
function bankSetQuestions18(rows,title,key,task=null){
 if(!rows?.length)return msg('这个筛选范围里没有题目。');
 picking17=false;closePick17();inkTool16='书写';mouseInk20=false;
 if(!bankDesk18.base)bankDesk18.base={qs:qs.slice(),titles:titles11.slice(),parts:parts11.slice(),topic,mode,index:n,state:bankFields19()};
 bankCurrentState18();
 const attemptKey=task?'task:'+task.id:key;
 const saved=db.bankAttempts18?.[attemptKey]||{},desired=task?.mode19||mode;
 Object.assign(bankDesk18,{active:true,rows,currentKey:key,attemptKey,currentTitle:title,loaded:{},task:task?.id||'',scope:key.startsWith('module:')?'module':'paper'});
 qs.splice(0,qs.length,...rows.map((row,i)=>({bankTarget:row.target,type:row.type||row.part||'题目',stem:'',ask:'',opts:['','','',''],key:saved.answeredKeys?.[i]??row.key??-1,tags:[],why:[]})));
 titles11.splice(0,titles11.length,...rows.map((row,i)=>'第 '+(i+1)+' 题 · '+(row.type||row.part||'行测')));
 parts11.splice(0,parts11.length,...rows.map(row=>row.part||row.type||'题库'));
 const initial={attempt16:desired,examSubmitted12:false,examResult12:null,testStart16:0,lastExamReview16:false,penRound16:0};
 for(const k of bankStateKeys18)db[k]=saved[k]??(k in initial?initial[k]:{});
 activate16(desired,true);mode=desired;
 if(mode==='exam'){examStarted6=db.testStart16||Date.now();db.testStart16=examStarted6;if(!portrait19())grid.classList.remove('shutLeft')}
 else clearInterval(examClockTick6);
 n=Math.max(0,Math.min(saved.index19||0,qs.length-1));
 if(task&&task.done<task.qty&&db.answers[n]!=null){const next=qs.findIndex((_,i)=>db.answers[i]==null);if(next>=0)n=next}
 topic=parts11[n];
 if(tablet19())setBottom19(false);
 prevQuestion=-1;prevHtml='';undoStack=[];reset11();save();render(true);paper.scrollTop=0;
 if(tablet19())grid.classList.add('shutRight')
}
function bankExit18(){
 const base=bankDesk18.base;if(!base)return;
 bankCurrentState18();
 qs.splice(0,qs.length,...base.qs);titles11.splice(0,titles11.length,...base.titles);parts11.splice(0,parts11.length,...base.parts);
 topic=base.topic;mode=base.mode;n=base.index;
 Object.assign(db,base.state);Object.assign(bankDesk18,{active:false,rows:[],loaded:{},currentKey:'',base:null,task:'',currentTitle:''});
 if(mode==='exam')examStarted6=db.testStart16||Date.now();else clearInterval(examClockTick6);
 setBottom19(true);prevQuestion=-1;prevHtml='';undoStack=[];reset11();save();render(true)
}
async function ensureBankQuestion18(index){
 const state=bankDesk18,row=state.rows[index],loaded=state.loaded;
 if(!state.active||!row||loaded[index])return;
 loaded[index]='loading';
 try{
  const z=await ask18('question',row.target);
  if(state.loaded!==loaded)return;
  qs[index]={...z.question,bankTarget:row.target,bankTitle:z.title};loaded[index]=true;
  // Release off-screen images while keeping the answer key and text for grading.
  for(const k of Object.keys(loaded))if(loaded[k]===true&&Math.abs(k-n)>3&&qs[k]?.media?.length){
   delete loaded[k];delete qs[k].media
  }
 }catch(error){
  if(state.loaded!==loaded)return;
  loaded[index]='error';qs[index].error=error.message||'题目读取失败'
 }
 if(index!==n||space)return;
 prevHtml='';if(!manual16)page=first11();
 drawNav();drawPaper();drawAux()
}
async function loadBankGroups18(force=false){
 const d=bankDesk18;
 if(d.loading)return d.loading;
 if(!force&&d.ready)return d.groups;
 d.loading=ask18('bank').then(groups=>{
  for(const g of groups)for(const r of g.rows)r.paperTitle=g.title;
  Object.assign(d,{groups,modules:null,ready:true});return groups
 }).catch(e=>{d.ready=true;msg(e.message||'题库读取失败');return d.groups}).finally(()=>{
  d.loading=null;if(!space)drawNav()
 });
 return d.loading
}
function bankDrawPaper18(){
 const state=bankDesk18;
 if(!state.active||state.loaded[n]===true){
  drawPaper12();
  if(state.active){
   const row=state.rows[n];
   $('#paperInfo').textContent=[...new Set([topic,currentType(n)])].join(' · ')+' · 第 '+(row.seq||n+1)+' 题';
   $('#paperInfo').title=row.paperTitle||state.currentTitle
  }
  return
 }
 prevHtml='';
 const error=state.loaded[n]==='error';
 paper.innerHTML='<div class="sampleInfo">'+(error?esc(q().error)+' <button type="button" data-retry19>重新读取</button>':'正在读取题目…')+'</div>';
 $('#paperInfo').textContent=state.currentTitle+' · '+(n+1)+' / '+qs.length;
 if(!error)ensureBankQuestion18(n)
}
function bankRenderBottom18(){
 if(space)return;
 const bottom=$('#bottom'),d=bankDesk18,groups=bankRowsForScope18();
 const [heading,progress,nav,actions]=bottom.children;
 heading.remove();
 nav.className='paging19';actions.className='actions19';
 progress.textContent=modes[mode]+' · '+(mode==='exam'?'已答 '+Object.keys(db.chosen).length:'已答 '+Object.keys(db.answers).length)+' / '+qs.length;
 const line=document.createElement('div');line.className='bottomMain18';
 line.append(progress,nav,actions);
 const filter=document.createElement('div');filter.className='bankFilter18';
 const buttons=['paper','module'].map(k=>'<button type="button" data-bank-scope18="'+k+'" aria-pressed="'+(k===d.scope)+'">'+(k==='paper'?'按卷子':'按模块')+'</button>').join('');
 const options=groups.map(g=>'<option value="'+esc(g.id)+'" '+(g.id===d.currentKey?'selected':'')+'>'+esc(g.title)+'（'+g.rows.length+' 题）</option>').join('');
 filter.innerHTML='<div class="bankScopeButtons18">'+buttons+'</div><select id="bankPick18" aria-label="题库范围"><option value="">'+(!d.ready?'正在读取题库…':groups.length?(d.scope==='module'?'选择模块':'选择试卷'):'题库暂无题目')+'</option>'+options+'</select>'+
  (d.active?'<button type="button" data-bank-exit18>示例</button>':'')+'<button type="button" data-refresh19 aria-label="刷新题库" title="刷新题库">↻</button>';
 bottom.replaceChildren(line,filter);bottom.classList.add('hasBankFilter18');
 modeBar20();
 $('#handle19').title=d.active?d.currentTitle+' · '+(n+1)+' / '+qs.length:'底栏';
 if(!d.ready&&!d.loading)loadBankGroups18()
}
function setBottom19(open){
 document.body.classList.toggle('foldBottom19',!open);
 const b=$('#handle19');b.setAttribute('aria-expanded',String(open));
 b.setAttribute('aria-label',open?'收起底栏':'展开底栏');b.textContent=open?'⌄':'⌃'
}
const tablet19=()=>boot18.tablet||boot18.mode==='pad'||matchMedia('(pointer:coarse) and (min-width:650px)').matches;
const portrait19=()=>tablet19()&&innerHeight>innerWidth;
function initBankDesk18(){
 const button=document.createElement('button');button.id='handle19';button.type='button';
 button.setAttribute('aria-controls','bottom');document.body.append(button);setBottom19(true);
 let portrait=null;
 function orient(){
 const next=portrait19();
  document.body.classList.toggle('pad19',tablet19());
  document.body.classList.toggle('portrait19',next);
  if(portrait!==next){
   if(next){grid.classList.add('shutLeft','shutRight')}
   else if(tablet19())grid.classList.add('shutRight');
   portrait=next
  }
 }
 orient();window.addEventListener('resize',orient);
 let drag=null,skipClick=false;
 button.onpointerdown=e=>{skipClick=false;drag=e.clientY;button.setPointerCapture(e.pointerId)};
 button.onpointerup=e=>{
  if(drag!==null&&Math.abs(e.clientY-drag)>10){skipClick=true;setBottom19(e.clientY<drag)}
  drag=null
 };
 button.onpointercancel=()=>drag=null;
 button.onclick=()=>{if(!skipClick)setBottom19(document.body.classList.contains('foldBottom19'));skipClick=false};
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-bank-scope18')){bankDesk18.scope=b.dataset.bankScope18;drawNav()}
  else if(b.hasAttribute('data-bank-exit18'))bankExit18();
  else if(b.hasAttribute('data-refresh19'))loadBankGroups18(true);
  else if(b.hasAttribute('data-retry19')){delete bankDesk18.loaded[n];drawPaper()}
 });
 document.addEventListener('change',e=>{
  if(e.target.id!=='bankPick18')return;
  const group=bankRowsForScope18().find(r=>r.id===e.target.value);
  if(group)bankSetQuestions18(group.rows,group.title,group.id)
 });
}
