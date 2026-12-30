// A scheduled practice keeps the exact question paths it was planned with.
const scopeByName20={'卷子':'paper','专题':'module','模块':'module','题型':'type','弱点复习':'weak'};
const scopeNames20={paper:'卷子',module:'模块',type:'题型',weak:'弱点复习'};
const scopeKinds20=Object.keys(scopeByName20);
const scope20=(id='')=>['module','type','weak'].find(k=>id.startsWith(k+':'))||'paper';
const pathIndex20=()=>new Map(bankDesk18.groups.flatMap(g=>g.rows.map(r=>[r.target,r])));
const goals20=()=>db.goals20||[];
const startWeek20=s=>monday17(s);
const endWeek20=s=>future6(monday17(s),6);
const finished20=t=>t.done>=t.qty;
const weekTasks20=(s,m)=>db.tasks.filter(t=>t.scope19&&(!m||m===t.mode19)&&t.day>=startWeek20(s)&&t.day<=endWeek20(s)).sort((a,b)=>a.day.localeCompare(b.day)||a.start.localeCompare(b.start));
const percent20=a=>a.length?Math.floor(100*a.reduce((v,z)=>v+z,0)/a.length+1e-7):0;
const ratio20=t=>finished20(t)?1:t.unset20?0:t.mode19==='exam'?0:Math.min(.9999,Math.max(t.done/t.qty,(t.seen19||0)/(t.kind==='卷子'?t.size19:t.qty)||0));
const todayProgress20=(tasks,plans,s)=>percent20([...tasks.map(ratio20),...plans.map(p=>Math.min(1,done17(p,s)/p.qty))]);
const taskVerb20=t=>t.unset20?'选卷':finished20(t)?'回看':t.paused20?'恢复':t.seen19?'继续':'开始';
const taskSummary20=t=>t.unset20?'待选卷':(t.paused20?'已暂停 · ':'')+(finished20(t)?'已完成':(t.seen19||0)+' / '+(t.kind==='卷子'?t.size19:t.qty)+' 题');
const pauseButton20=t=>!t.unset20&&!finished20(t)?b6('pause20',t.paused20?'恢复任务':'暂停',t.id,'link'):'';
const compactTitle20=t=>t.replace(/公务员录用考试《行测》题/,'行测').replace(/网友回忆版/g,'').replace('（）','');
function groups20(scope){
 if(scope==='paper'||scope==='module')return bankGroups19(scope);
 const lookup=pathIndex20(),groups=new Map(),wrong=new Set(),types=new Map();
 const add=(id,title,row)=>{
  if(!groups.has(id))groups.set(id,{id,title,rows:[]});
  groups.get(id).rows.push(row)
 };
 if(bankDesk18.active)bankCurrentState18();
 for(const [id,b] of Object.entries(db.bankAttempts18||{})){
  const task=id.startsWith('task:')?ordered(db.tasks,id.slice(5)):null;
  const key=task?.scope19||id;
  const source=bankGroups19(scope20(key)==='module'?'module':'paper').find(g=>g.id===key);
  function pathAt(i){
   return b.answeredPaths20?.[i]||task?.paths20?.[i]||source?.rows[Number(i)+(task?.offset19||0)]?.target
  }
  for(const [i,name] of Object.entries(b.types||{}))if(name)types.set(pathAt(i),name);
  if(scope!=='weak')continue;
  for(const m of Object.keys(modes)){
   if(m==='exam'&&!b.examSubmitted12)continue;
   const attempt=b.attempt16===m?b:b.parked16?.[m];if(!attempt)continue;
   for(const [i,value] of Object.entries(attempt.answers||{})){
    const p=pathAt(i),row=lookup.get(p),key=b.answeredKeys?.[i]??row?.key;
    if(row&&key!=null&&key!==-1&&value!=null&&value!==-1&&value!==key&&!attempt.sample?.[i])wrong.add(p)
   }
  }
 }
 for(const row of lookup.values()){
  if(scope==='weak'&&!wrong.has(row.target))continue;
  const name=types.get(row.target)||row.type||row.part||'未分类';
  add(scope+':item:'+name,name+(scope==='weak'?' · 历史错题':''),row);
  if(scope==='weak'){
   if(row.part)add('weak:module:'+row.part,'模块 · '+row.part+'错题',row);
   add('weak:all','全部历史错题',row)
  }
 }
 return [...groups.values()].sort((a,b)=>Number(b.id==='weak:all')-Number(a.id==='weak:all')||b.rows.length-a.rows.length||a.title.localeCompare(b.title,'zh'))
}
function pinTask20(t,g=group19(t.scope19)){
 if(t.unset20||!g?.rows.length)return;
 const rows=g.rows;
 t.size19=rows.length;
 t.paths20=Array.from({length:t.kind==='卷子'?rows.length:Math.min(t.qty,rows.length)},(_,i)=>rows[((t.offset19||0)+i)%rows.length].target)
}
function planTop20(){
 return '<div class="top20">'+b6('goals20','目标与周任务','','primary')+b6('monthly20','按月分到每周','','soft')+b6('countdown20','考试倒计时','','soft')+'</div>'
}
function summary20(kind,s){
 const rows=kind==='week'?db.tasks.filter(t=>t.day>=monday17(s)&&t.day<=endWeek20(s)):tasks17(s);
 const plans=kind==='week'?db.cycles17.filter(p=>p.period!=='每月').flatMap(p=>{
  const dates=Array.from({length:7},(_,i)=>future6(monday17(s),i)).filter(d=>d>=p.start&&(!p.end||d<=p.end));
  return (p.period==='每周'?dates.slice(-1):dates).map(d=>Math.min(1,done17(p,d)/p.qty))
 }):cycles17(s).map(p=>Math.min(1,done17(p,s)/p.qty));
 const total=rows.length+plans.length;
 const progress=percent20([...rows.map(ratio20),...plans]);
 const pending=rows.filter(t=>t.paused20).length;
 return '<section class="summary20"><div class="spaced"><b>'+(kind==='week'?'本周学习任务':'当天任务')+(total?' · '+progress+'%':' · 暂无安排')+'</b>'+b6('goals20','查看目标与周任务','','link')+'</div>'+
  (total?'<progress max="100" value="'+progress+'"></progress><small>完成 '+(rows.filter(finished20).length+plans.filter(p=>p===1).length)+' / '+total+' 项'+(pending?' · 暂停 '+pending+' 项':'')+'　按各项完成比例平均，考试交卷后计入</small>':'')+
  goals20().filter(g=>g.start<=s&&g.end>=s||g.sprint&&g.end>=today()).map(goalBadge20).join('')+'</section>'
}
function goalBadge20(g){
 const items=db.tasks.filter(t=>t.goal20===g.id),done=items.filter(finished20).length;
 const left=diff17(g.end,today());
 return '<div class="goalBadge20"><div class="spaced"><b>'+esc(g.name)+'</b><small>'+(left>0?'还剩 '+left+' 天':left===0?'今天截止':'已到期')+'</small></div>'+
 '<small>'+g.start+' 至 '+g.end+' · 完成 '+done+' / '+items.length+' 项 · 剩余 '+(items.length-done)+' 项</small>'+
 '<progress max="100" value="'+percent20(items.map(ratio20))+'"></progress></div>'
}
function openMode20(m){
 const tasks=weekTasks20(today(),m),next=tasks.find(t=>!t.paused20&&!t.unset20&&!finished20(t));
 if(next&&!(mode===m&&tasks.some(t=>t.id===bankDesk18.task&&!t.paused20&&!finished20(t))))return openTask19(next);
 if(!next&&tasks.length)return taskBoard20(m);
 switchMode11(m);
 if(tablet19())grid.classList.add('shutRight')
}
function modeBar20(){
 const header=$('#centerTitle')?.parentElement;if(!header)return;
 let btn=header.querySelector('#weekShortcut20');
 if(!btn){btn=document.createElement('button');btn.className='link';btn.id='weekShortcut20';btn.dataset.x='modeBoard20';header.insertBefore(btn,$('#paperInfo'))}
 const list=weekTasks20(today(),mode),current=ordered(db.tasks,bankDesk18.task);
 btn.hidden=!list.length&&!current;
 btn.textContent=current&&current.mode19===mode?(current.paused20?'已暂停 · ':list.some(t=>t.id===current.id)?'本周 · ':'任务 · ')+compactTitle20(current.name)+' ⌄':'本周 '+list.length+' 项 ⌄';
 btn.title='切换、暂停或提前开始下周任务';banner17()
}
function taskRow20(t){
 const progress=Math.floor(ratio20(t)*100);
 return '<article class="task20"><div><small>'+t.day+' · '+modes[t.mode19]+' · '+t.kind+'</small><b>'+esc(t.name)+'</b><small>'+taskSummary20(t)+'</small><progress max="100" value="'+progress+'"></progress></div><div class="row">'+
 b6('start20',taskVerb20(t),t.id,'soft')+(t.paused20?'':pauseButton20(t))+b6('editTask20','调整',t.id,'link')+b6('remove20','移除',t.id,'link')+'</div></article>'
}
let boardState20=null;
function closeBoard20(){document.getElementById('taskBoard20')?.close()}
function taskBoard20(filter='',date=today(),goal=''){
 closePeek18();closeBoard20();
 const d=dialog14('目标与周任务','');d.id='taskBoard20';d.classList.add('planDialog20');
 boardState20={filter,date,goal};
 const group=goals20().find(g=>g.id===goal);
 const rows=group?db.tasks.filter(t=>t.goal20===goal&&(!filter||t.mode19===filter)).sort((a,b)=>a.day.localeCompare(b.day)):weekTasks20(date,filter);
 d.insertAdjacentHTML('beforeend',planTop20().replace(b6('goals20','目标与周任务','','primary'),'')+
 goals20().map(g=>'<section class="goal20">'+goalBadge20(g)+'<div class="row">'+b6('showGoal20','查看全部任务',g.id,'link')+b6('dropGoal20','移除目标',g.id,'link')+'</div></section>').join('')+
 '<div class="top20">'+[['','全部'],...Object.entries(modes)].map(([k,label])=>b6('filter20',label,k,k===filter?'soft':'link')).join('')+'</div>'+
 '<div class="spaced"><b>'+esc(group?.name||monday17(date)+' 至 '+endWeek20(date))+'</b><div class="row">'+b6('moveWeek20','上周','-1')+b6('moveWeek20','本周','0')+b6('moveWeek20','下周','1')+'</div></div>'+
 (rows.map(taskRow20).join('')||'<p>这里还没有'+(filter?modes[filter]:'')+'任务。</p>')+
 '<div class="top20">'+b6('schedule20','按卷子、模块、题型或弱点排练习','','primary')+(filter?b6('free20','自由练习',filter,'link'):'')+'</div>');
}
function refreshBoard20(){
 const x=boardState20;
 if($('#taskBoard20[open]')&&x)taskBoard20(x.filter,x.date,x.goal);
 if(space==='agenda')mainRefresh();else if(!space)modeBar20();banner17()
}
function editTask20(id){
 const t=ordered(db.tasks,id);if(!t)return;
 const fixed=!!(t.seen19||t.done||db.bankAttempts18?.['task:'+id]);
 const d=dialog14('调整任务',field6('changeDay20','日期',t.day,false,'type="date"')+
 (fixed?'<p>已有练习记录，只调整日期。</p>':selectID12('changeMode20','模式',Object.entries(modes),t.mode19)+
 (t.kind==='卷子'?'<input type="search" id="changeFilter20" placeholder="筛选地区和年份">'+selectID12('changeScope20','试卷',[['','稍后选卷'],...bankDesk18.groups.map(g=>[g.id,g.title])],t.scope19):'<p>'+esc(t.name)+'</p>'))+
 '<p role="status"></p><button id="changeSave20" class="primary">保存调整</button>');
 if($('#changeFilter20'))$('#changeFilter20').oninput=e=>{for(const opt of $('#changeScope20').options)opt.hidden=!!opt.value&&!opt.textContent.includes(e.target.value.trim())};
 $('#changeSave20').onclick=()=>{
  const date=$('#changeDay20').value,goal=goals20().find(g=>g.id===t.goal20);
  if(!date||goal&&(date<goal.start||date>goal.end||goal.sprint&&date===goal.end)){d.querySelector('[role=status]').textContent='请选目标时间内的日期。';return}
  const next={...t,day:date,mode19:$('#changeMode20')?.value||t.mode19};
  if($('#changeScope20')){
   const g=group19($('#changeScope20').value);
   Object.assign(next,{name:g?.title||'待选卷',scope19:g?.id||'pending:'+id,unset20:!g,paths20:[],size19:g?.rows.length||0});
   if(g)pinTask20(next,g)
  }
  if(!next.unset20&&db.tasks.some(r=>r.id!==id&&r.day===date&&r.mode19===next.mode19&&r.scope19===next.scope19)){
   d.querySelector('[role=status]').textContent='当天已安排同一任务。';return
  }
  if(date!==t.day){
   const others=db.tasks.filter(z=>z.id!==id);
   if(others.some(z=>z.day===date&&z.start<t.end&&t.start<z.end)){
    const slot=freeTime20(date,others);
    if(!slot){d.querySelector('[role=status]').textContent='当天没有可用时段，请换一天。';return}
    Object.assign(next,slot)
   }
  }
  if(!patchDB12({tasks:db.tasks.map(z=>z===t?next:z)}))return;
  d.close();refreshBoard20();msg('已调整任务')
 }
}
commands12({
 goals20(){taskBoard20()},modeBoard20(){taskBoard20(mode)},
 filter20(k){taskBoard20(k,boardState20.date,boardState20.goal)},
 showGoal20(id){taskBoard20('',today(),id)},
 moveWeek20(k){taskBoard20(boardState20.filter,+k?future6(boardState20.date,+k*7):today())},
 schedule20(){closeBoard20();planKind='卷子';day=today();enter6('agenda','newPlan')},
 free20(k){closeBoard20();if(space)leaveStudio();if(bankDesk18.task)bankExit18();switchMode11(k);setBottom19(true)},
 start20(id){const t=ordered(db.tasks,id);if(t?.unset20)return editTask20(id);closeBoard20();return openTask19(t)},
 pause20(id){
  const t=ordered(db.tasks,id);if(!t)return;
  if(bankDesk18.task===id)bankCurrentState18();
  t.paused20=!t.paused20;save();
  if(t.paused20&&bankDesk18.task===id){
   if(space)leaveStudio();bankExit18()
  }
  refreshBoard20();
  if(t.paused20&&!$('#taskBoard20[open]'))taskBoard20(t.mode19,t.day)
 },
 editTask20,
 remove20(id){confirm12('移除学习任务？','从日历和目标中移除此项，保留已有作答记录。',()=>{
  db.tasks=db.tasks.filter(t=>t.id!==id);save();refreshBoard20()
 },'移除')},
 dropGoal20(id){confirm12('移除整个目标？','关联任务也会从日历中移除。保留原卷和已有作答记录。',()=>{
  db.goals20=goals20().filter(g=>g.id!==id);db.tasks=db.tasks.filter(t=>t.goal20!==id);save();refreshBoard20()
 },'移除目标')},
 monthly20(){return createGoal20(false)},countdown20(){return createGoal20(true)}
});

function freeTime20(day,others){
 const time=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
 for(let n=450;n<1380;n+=30){
  const start=time(n),end=time(n+30);
  if(!others.some(t=>t.day===day&&t.start<end&&start<t.end))return {start,end}
 }
}
function weekSlots20(start,end,total){
 const weeks=[];
 for(let d=start;d<=end;d=future6(endWeek20(d),1)){
  weeks.push({start:d,end:[end,endWeek20(d)].sort()[0],count:0})
 }
 // Keep the last partial week free when four earlier weeks can hold five sessions.
 const size=Math.min(weeks.length,total===5?4:total);
 for(let i=0;i<total;i++)weeks[i%size].count++;
 return weeks
}
function weaknessSources20(g,count,offset=0){
 if(!g?.rows.length)return '';
 return '<details class="sources20"><summary>查看错题来源 · '+count+' 题</summary>'+
 Array.from({length:Math.min(count,g.rows.length)},(_,i)=>{
  const row=g.rows[(i+offset)%g.rows.length];
  return '<div>'+esc((row.paperTitle||'')+' · 第 '+row.seq+' 题 · '+(row.type||row.part||''))+'</div>'
 }).join('')+'</details>'
}
function goalRow20(i,row,groups,sprint){
 const select=(field,values,value,label)=>'<select data-part20="'+field+'" aria-label="'+label+'">'+values.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
 const list=groups[row.scope],g=list.find(g=>g.id===row.id);
 return '<div class="goalRow20" data-row20="'+i+'"><input aria-label="练习日期" type="date" value="'+row.date+'" data-part20="date">'+
 select('mode',Object.entries(modes),row.mode,'模式')+
 (sprint?'':select('scope',Object.entries(scopeNames20),row.scope,'范围'))+
 select('id',[[ '',row.scope==='paper'?'稍后选卷':list.length?'请选择'+scopeNames20[row.scope]:'暂无题目' ],...list.map(g=>[g.id,compactTitle20(g.title)])],row.id,'学习内容')+
 (row.scope==='paper'?'':'<label><input type="number" min="1" max="'+(g?.rows.length||1)+'" aria-label="题数" data-part20="qty" value="'+row.qty+'"> 题</label>')+
 (row.scope==='weak'&&g?weaknessSources20(g,row.qty,row.offset||0):'')+'</div>'
}
async function createGoal20(sprint){
 closePeek18();closeBoard20();await loadBankGroups18();
 const groups=Object.fromEntries(Object.keys(scopeNames20).map(k=>[k,groups20(k)]));
 const regions=[...new Set(groups.paper.map(g=>g.region))],region=regions.find(r=>r.includes('河南'))||regions[0];
 const month=ym17(diff17(nextMonth19(today()),today())<14?nextMonth19(today()):today());
 const d=dialog14(sprint?'考试倒计时目标':'月目标与每周分配',
 field6('goalName20','目标名称','',false,'placeholder="'+(sprint?'例如　河南省考冲刺':'例如　行测精读')+'" maxlength="60"')+
 (sprint?'<div class="goalFields20">'+field6('examDate20','考试日期','',false,'type="date" min="'+future6(today(),1)+'"')+
 selectID12('region20','地区',regions.map(r=>[r,r]),region)+field6('years20','最近几年',10,false,'type="number" min="1" max="50"')+'</div>'+
 '<div class="top20">'+Object.entries(modes).map(([m,title])=>'<label><input type="checkbox" data-mode20="'+m+'" checked> '+title+'</label>').join('')+'</div>':
 '<div class="goalFields20">'+field6('month20','目标月份',month,false,'type="month" min="'+ym17(today())+'"')+
 field6('total20','本月任务数',5,false,'type="number" min="1" max="80"')+selectID12('defaultMode20','默认模式',Object.entries(modes),'read')+'</div>')+
 '<div id="weeks20"></div><p id="summaryGoal20"></p><div id="goalRows20"></div><p>整卷算一项，专项可单独设题量。计划从早上 7 点半起按空闲半小时排入日历，做题不限时。</p>'+
 '<div class="commit20"><span role="status"></span><button class="primary" id="goalSave20" disabled>确认安排</button></div>');
 d.classList.add('planDialog20');
 const summary=$('#summaryGoal20'),list=$('#goalRows20'),weeksBox=$('#weeks20'),submit=$('#goalSave20'),warn=d.querySelector('[role=status]');
 let weeks=[],rows=[],start,end;
 function draw(){
  const offsets={};
  list.innerHTML=rows.map((r,i)=>{
   r.offset=offsets[r.id]||0;
   offsets[r.id]=r.offset+Number(r.qty);
   return goalRow20(i,r,groups,sprint)
  }).join('')
 }
 function build(changedWeeks=false){
  warn.textContent='';list.innerHTML='';submit.disabled=true;
  const old=rows;rows=[];
  if(sprint){
   const years=Number(v6('years20')),area=v6('region20');
   const selected=[...d.querySelectorAll('[data-mode20]:checked')].map(b=>b.dataset.mode20);
   start=today();end=v6('examDate20');
   if(!end||end<=start||!selected.length||!Number.isInteger(years)||years<1||years>50){
    summary.textContent='请选未来的考试日期、1 至 50 年和至少一种模式。';return
   }
   const papers=new Map();
   for(const g of groups.paper)if(g.region===area&&/^\d{4}$/.test(g.year)&&!papers.has(g.year))papers.set(g.year,g);
   const recent=[...papers.values()].sort((a,b)=>b.year-a.year).slice(0,years);
   if(!recent.length){summary.textContent='该地区没有标注年份的试卷。';return}
   const days=diff17(end,start),total=recent.length*selected.length;
   for(const g of recent)for(const mode of selected)rows.push({scope:'paper',id:g.id,qty:1,mode,date:future6(start,Math.floor(days*rows.length/total))});
   summary.textContent='距考试 '+days+' 天 · '+area+' 有 '+recent.length+' 个年份 × '+selected.length+' 种模式，共 '+total+' 项。每年默认取一套，可在下方换卷。'
  }else{
   const total=Number(v6('total20')),month=v6('month20');
   if(!Number.isInteger(total)||total<1||total>80||!month||month<ym17(today())){
    summary.textContent='请选本月或今后的月份，任务数为 1 至 80。';weeksBox.innerHTML='';return
   }
   start=[month+'-01',today()].sort()[1];end=future6(nextMonth19(start),-1);
   if(!changedWeeks){
    weeks=weekSlots20(start,end,total);
    weeksBox.innerHTML=weeks.map((w,i)=>'<label>第 '+(i+1)+' 周<small>'+w.start.slice(5)+' 至 '+w.end.slice(5)+'</small><input type="number" min="0" max="80" data-week20="'+i+'" value="'+w.count+'"></label>').join('')
   }
   const sum=weeks.reduce((n,w)=>n+w.count,0);
   summary.textContent='已分配 '+sum+' / '+total+' 项 · 可修改每周数量、日期和练习范围。';
   if(sum!==total||weeks.some(w=>!Number.isInteger(w.count)||w.count<0)){rows=old;warn.textContent='每周任务数之和需等于月目标。';return}
   for(const w of weeks)for(let i=0;i<w.count;i++){
    const r=old[rows.length]||{scope:'paper',id:'',qty:1};
    rows.push({...r,mode:changedWeeks&&r.mode||v6('defaultMode20'),date:future6(w.start,Math.floor(i*(diff17(w.end,w.start)+1)/w.count))})
   }
  }
  draw();submit.disabled=false
 }
 d.onchange=e=>{
  const el=e.target,part=el.dataset.part20;
  if(part){
   const r=rows[+el.closest('[data-row20]').dataset.row20];r[part]=part==='qty'?+el.value:el.value;
   if(part==='scope')r.id=groups[r.scope][0]?.id||'';
   if(part==='scope'||part==='id')r.qty=r.scope==='paper'?1:Math.min(20,groups[r.scope].find(g=>g.id===r.id)?.rows.length||1);
   if(['scope','id','qty'].includes(part))draw();
   if(part==='date'&&!sprint){
    for(const [i,w] of weeks.entries()){
     w.count=rows.filter(r=>r.date>=w.start&&r.date<=w.end).length;
     weeksBox.querySelectorAll('input')[i].value=w.count
    }
   }
   return
  }
  if(el.id==='goalName20')return;
  if(el.dataset.week20!=null){weeks[+el.dataset.week20].count=+el.value;build(true)}else build()
 };
 submit.onclick=()=>{
  const goal={id:newID(),name:v6('goalName20')||(sprint?v6('region20')+'考试':ym17(start)+' 月目标'),start,end,sprint};
  const tasks=[],offsets={};
  for(const [i,r] of rows.entries()){
   const group=groups[r.scope].find(g=>g.id===r.id),id=newID(),other=[...db.tasks,...tasks];
   const error=text=>{warn.textContent='第 '+(i+1)+' 项，'+text};
   if(!r.date||r.date<start||r.date>end||sprint&&r.date===end)return error('日期应在目标内，考试当天不排练习。');
   if(!group&&r.scope!=='paper')return error('请选择有题目的练习。');
   if(!Number.isSafeInteger(r.qty)||r.qty<1||group&&r.qty>group.rows.length)return error('请检查练习题数。');
   if(group&&other.some(t=>t.day===r.date&&t.scope19===r.id&&t.mode19===r.mode))return error('这天已有相同练习。');
   const time=freeTime20(r.date,other);if(!time)return error('当天任务较多，请换一天。');
   const t={id,goal20:goal.id,kind:scopeNames20[r.scope],scope19:r.id||'pending:'+id,unset20:!group,mode19:r.mode,name:group?.title||'待选卷',day:r.date,...time,qty:r.qty,done:0,time:0,seen19:0,offset19:offsets[r.id]||0};
   if(group){pinTask20(t,group);offsets[r.id]=t.offset19+t.qty}
   tasks.push(t)
  }
  if(!tasks.length||!patchDB12({goals20:[...goals20(),goal],tasks:[...db.tasks,...tasks]}))return;
  d.close();day=start;refreshBoard20();taskBoard20('',start,goal.id)
 };
 build()
}

// From the analysis page, retain the exact filtered subset (including error causes).
commands12({weakPractice20(){
 const g=activeWeak17();if(!g||!bankDesk18.active)return;
 const rows=g.ids.map(i=>bankDesk18.rows[i]).filter(Boolean);
 if(!rows.length)return;
 const d=dialog14('按弱点安排复习','<p>'+esc(g.name)+' · '+rows.length+' 道错题</p>'+
  field6('weakDay20','开始日期',today(),false,'type="date"')+
  selectID12('weakMode20','复习模式',Object.entries(modes),'read')+
  field6('weakCount20','每天几题',Math.min(rows.length,5),false,'type="number" min="1" max="'+rows.length+'"')+
  weaknessSources20({rows},rows.length)+'<p role="status"></p><button id="weakSubmit20" class="primary">加入计划</button>');
 $('#weakSubmit20').onclick=()=>{
  const count=Number(v6('weakCount20')),first=v6('weakDay20'),mode19=v6('weakMode20');
  const warn=d.querySelector('[role=status]');
  if(!first||!Number.isSafeInteger(count)||count<1||count>rows.length){warn.textContent='请检查日期和题量。';return}
  const tasks=[];
  for(let i=0;i<rows.length;i+=count){
   const paths20=rows.slice(i,i+count).map(r=>r.target);
   const day=future6(first,i/count),slot=freeTime20(day,db.tasks);
   if(!slot||db.tasks.some(t=>t.day===day&&t.mode19===mode19&&t.paths20?.some(p=>paths20.includes(p)))){
    warn.textContent=day+' 已有相同题目或时段已满，请调整开始日期。';return
   }
   const id=newID();
   tasks.push({day,id,...slot,name:g.name+' · 错题复盘',kind:'弱点复习',mode19,scope19:'weak:selection:'+id,qty:paths20.length,size19:paths20.length,paths20,seen19:0,time:0,done:0})
  }
  if(patchDB12({tasks:[...db.tasks,...tasks]})){d.close();taskBoard20(mode19,first)}
 }
}});
