// Plan real papers and topics in the same dated task list as the calendar.
let schedule19=null;
function group19(id){
 return groups20(scope20(id)).find(g=>g.id===id)
}
function progress19(){
 if(!bankDesk18.active)return;
 const seen=Object.keys(mode==='exam'?db.chosen:db.answers).length;
 for(const task of db.tasks){
  if(task.scope19!==bankDesk18.currentKey||task.mode19!==mode)continue;
  if(task.id!==bankDesk18.task)continue;
  if(task.paused20)return;
  task.seen19=seen;
  task.done=mode==='exam'?(db.examSubmitted12?task.qty:0):task.kind==='卷子'?Number(seen>=qs.length):Math.min(seen,task.qty)
 }
}
async function openTask19(task){
 if(!task?.scope19)return;
 closePeek18();
 if(task.unset20)return editTask20(task.id);
 const resume=()=>{if(task.paused20){task.paused20=false;save()}};
 await loadBankGroups18();
 if(task.paths20?.length){
  const lookup=pathIndex20();
  const rows=task.paths20.map(p=>lookup.get(p));
  if(rows.some(r=>!r))return msg('有题目尚未同步或路径已改变，请刷新题库后重试。');
  resume();if(space)leaveStudio();
  return bankSetQuestions18(rows,task.name,task.scope19,task)
 }
 let g=group19(task.scope19);
 if(!g){await loadBankGroups18(true);g=group19(task.scope19)}
 if(!g)return msg('未找到这套题，请检查当前库的题库目录和同步状态。');
 resume();if(space)leaveStudio();
 const rows=task.kind!=='卷子'?Array.from({length:Math.min(task.qty,g.rows.length)},(_,i)=>g.rows[((task.offset19||0)+i)%g.rows.length]):g.rows;
 bankSetQuestions18(rows,g.title,g.id,task)
}
commands12({
 paperPlan19(){planKind='卷子';schedule19=null;delete formPocket.qty;switch6('newPlan')},
 runPaper19(id){openTask19(ordered(db.tasks,id))}
});
function nextMonth19(s,count=1){
 const d=date17(monthStart17(s));d.setUTCMonth(d.getUTCMonth()+count);return d.toISOString().slice(0,10)
}
function ranges19(scope,first,cycles){
 return Array.from({length:cycles},(_,i)=>{
  const from=scope==='week'?future6(monday17(first),7*i):scope==='month'?nextMonth19(first,i):future6(first,i);
  const end=scope==='week'?future6(from,6):scope==='month'?future6(nextMonth19(from),-1):from;
  return {start:i===0?first:from,end}
 })
}
function setupSchedule19(){
 const input=$('#taskName');if(!input)return;
 const special=scopeKinds20.includes(planKind);
 const submit=$('[data-do=taskSave]');
 $('#schedule19')?.remove();
 input.parentElement.hidden=special;$('#qty').parentElement.hidden=special;
 if(!special){submit.disabled=false;submit.textContent='安排到 '+day;schedule19=null;return}
 const host=document.createElement('section');host.id='schedule19';input.parentElement.before(host);
 const draft=schedule19?.keepSelection?schedule19:null;
 const state=schedule19={chosen:draft?.chosen||[],period:draft?.period||'day',cycles:draft?.cycles||1,mode:draft?.mode||'read',rows:draft?.rows||[]};
 host.innerHTML='<div class="pair19">'+selectID12('period19','计划周期',[['day','单日'],['week','每周'],['month','每月']],'day')+
 selectID12('studyMode19','做题模式',Object.entries(modes),'read')+'</div>'+
 '<label class="input" id="cyclesLabel19" hidden>连续安排几期<input id="cycles19" type="number" value="1" min="1" max="12"></label>'+
 '<div class="row" id="selectType19"><button type="button" data-browse19="paper">卷子</button><button type="button" data-browse19="module">模块</button><button type="button" data-browse19="type">题型</button><button type="button" data-browse19="weak">弱点复习</button></div>'+
 '<input type="search" id="query19" placeholder="搜年份、卷名、模块或题型" aria-label="筛选学习内容">'+
 '<div class="pickList19">正在读取题库…</div><div id="preview19"></div>';
 const list=host.querySelector('.pickList19');
 let scope=draft?.scope||scopeByName20[planKind];
 const indexed=new Map();
 const choices=k=>{
  if(!indexed.has(k))indexed.set(k,groups20(k));
  return indexed.get(k)
 };
 const selected=id=>choices(scope20(id)).find(g=>g.id===id);
 $('#period19').value=state.period;$('#studyMode19').value=state.mode;$('#cycles19').value=state.cycles;
 function drawList(){
  state.scope=scope;
  const filter=compact12($('#query19').value);
  for(const b of host.querySelectorAll('[data-browse19]'))b.classList.toggle('soft',b.dataset.browse19===scope);
  list.replaceChildren();
  for(const g of choices(scope)){
   if(filter&&!compact12([g.region,g.year,g.title].join(' ')).includes(filter))continue;
   const label=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.checked=state.chosen.includes(g.id);box.dataset.add19=g.id;
   const name=document.createElement('span');name.textContent=g.title;
   const count=document.createElement('small');count.textContent=g.rows.length+' 题';
   label.append(box,name,count);list.append(label)
  }
  if(!list.children.length)list.textContent=scope==='weak'?'暂无匹配的错题。先在题库完成精读、蒙题或交卷。':'没有找到匹配的内容。请检查题库或调整搜索。'
 }
 function refresh(){
  if(!host.isConnected)return;
  state.period=$('#period19').value;state.mode=$('#studyMode19').value;
  $('#cyclesLabel19').hidden=state.period==='day';
  state.cycles=state.period==='day'?1:Number($('#cycles19').value);
  const total=state.chosen.length,papers=state.chosen.filter(x=>scope20(x)==='paper').length;
  const valid=Number.isInteger(state.cycles)&&state.cycles>=1&&state.cycles<=12;
  const target=$('#preview19');
  target.innerHTML='<div class="spaced"><b>每期 '+papers+' 套卷子 · '+(total-papers)+' 项专项练习</b><small>'+modes[state.mode]+'</small></div>';
  const existing=state.rows;state.rows=[];submit.disabled=!total||!valid;
  if(!valid){target.insertAdjacentHTML('beforeend','<small>连续期数请填 1 至 12。</small>');return}
  const schedule=ranges19(state.period,day,state.cycles);
  for(const {start,end} of schedule){
   const span=diff17(end,start)+1;
   state.chosen.forEach((id,i)=>{
    const g=selected(id);if(!g)return;
    const date=future6(start,Math.floor(i*span/total)),kind=scopeNames20[scope20(id)];
    const previous=existing.find(r=>r.scope19===id&&r.periodStart===start);
    state.rows.push({scope19:id,kind,mode19:state.mode,day:previous?.customDay?previous.day:date,name:g.title,size19:g.rows.length,qty:previous?.qty??(kind!=='卷子'?Math.min(20,g.rows.length):1),periodStart:start,customDay:previous?.customDay});
   })
  }
  if(!total)target.insertAdjacentHTML('beforeend','<small>勾选内容即可预览。按勾选顺序分配到所选日期至本期末。</small>');
  else if(state.period!=='day')target.insertAdjacentHTML('beforeend','<small>首期 '+day+' 至 '+schedule[0].end+'，共 '+state.cycles+' 期。可逐项改日期。</small>');
  const offsets={};
  for(const [i,row] of state.rows.entries()){
   const item=document.createElement('div');item.className='planned19';
   item.innerHTML='<input type="date" data-date19="'+i+'" value="'+row.day+'" aria-label="第 '+(i+1)+' 项日期"><span>'+esc(row.name)+'</span>'+
    (row.kind!=='卷子'?'<label><input type="number" data-count19="'+i+'" value="'+row.qty+'" min="1" max="'+row.size19+'" aria-label="专题题数"> 题</label>':'<small>整套</small>')+
    '<button class="link" type="button" data-remove19="'+esc(row.scope19)+'" aria-label="取消勾选这项内容">×</button>';
   target.append(item);
   if(row.kind==='弱点复习'){
    const offset=offsets[row.scope19]||0;
    target.insertAdjacentHTML('beforeend',weaknessSources20(selected(row.scope19),row.qty,offset));
    offsets[row.scope19]=offset+row.qty
   }
  }
  submit.textContent=total?'保存 '+state.rows.length+' 项学习任务':'请先勾选练习内容'
 }
 host.oninput=e=>{if(e.target.id==='query19')drawList();if(e.target.id==='cycles19')refresh()};
 host.onchange=e=>{
  const el=e.target,d=el.dataset;
  if(d.date19!=null){Object.assign(state.rows[d.date19],{day:el.value,customDay:true});return}
  if(d.count19!=null){state.rows[d.count19].qty=Number(el.value);if(state.rows[d.count19].kind==='弱点复习')refresh();return}
  if(el.id==='query19')return;
  if(d.add19)state.chosen=el.checked?[...state.chosen,d.add19]:state.chosen.filter(id=>id!==d.add19);
  refresh()
 };
 host.onclick=e=>{
  const d=e.target.dataset;
  if(d.browse19){scope=d.browse19;$('#query19').value='';drawList()}
  if(d.remove19){state.chosen=state.chosen.filter(id=>id!==d.remove19);drawList();refresh()}
 };
 refresh();loadBankGroups18().then(()=>{if(host.isConnected){indexed.clear();drawList();refresh()}})
}
function saveSchedule19(){
 const start=v6('start'),end=v6('end'),rows=schedule19?.rows;
 if(!start||!end||start>=end)return msg('请设置有效的当日起止时间。');
 if(!rows?.length)return msg('请先勾选练习内容。');
 const next=[];
 for(const row of rows){
  if(!row.day||!Number.isSafeInteger(row.qty)||row.qty<1||row.qty>row.size19)return msg('请检查日期和专题题数。');
  if([...db.tasks,...next].some(t=>t.day===row.day&&t.scope19===row.scope19&&t.mode19===row.mode19))return msg(row.day+' 已有该任务，请调整日期。');
  if(db.tasks.some(t=>t.day===row.day&&t.start<end&&start<t.end))return msg(row.day+' 的时段已占用，请更换日期或时段。');
  const offset19=row.kind!=='卷子'?next.filter(t=>t.scope19===row.scope19).reduce((a,t)=>a+t.qty,0):0;
  const {periodStart,customDay,...task}=row;
  next.push({...task,offset19,start,end,id:newID(),time:0,done:0,seen19:0})
 }
 // Split the selected time window if several tasks share one day.
 const hhmm=n=>[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
 for(const date of new Set(next.map(t=>t.day))){
  const items=next.filter(t=>t.day===date),step=(minutes(end)-minutes(start))/items.length;
  if(step<1)return msg('同一天的任务过多，请分散到其他日期。');
  items.forEach((t,i)=>{t.start=hhmm(Math.floor(minutes(start)+i*step));t.end=hhmm(Math.floor(minutes(start)+(i+1)*step))})
 }
 const groups=new Map();
 for(const t of next){
  const k=scope20(t.scope19);
  if(!groups.has(k))groups.set(k,groups20(k));
  const g=groups.get(k).find(x=>x.id===t.scope19);
  if(!g||t.qty>g.rows.length)return msg('练习内容有变化，请重新选择。');
  pinTask20(t,g)
 }
 if(!patchDB12({tasks:[...db.tasks,...next]}))return;
 day=next[0].day;schedule19=null;switch6('plan');msg('已安排 '+next.length+' 项学习任务。')
}
