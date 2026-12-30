function note18(){return db.touchNotes18?.[id18(live18())]||{text:'',lines:[]}}
function changeNote18(changes){
 if(!live18())return;
 const k=id18(live18()),note={...note18(),...changes},all={...db.touchNotes18};
 if(note.text||note.lines.length)all[k]=note;else delete all[k];
 patchDB12({touchNotes18:all})
}
function notes18(el){
 el.innerHTML='<div class="note18"><div class="meta18"><b>本卡笔记</b><small>随写随存</small></div><textarea id="memo18" placeholder="写下记忆线索或错因…" aria-label="本卡文字笔记"></textarea><div class="meta18"><b>手写板</b>'+tButton18('undo','撤销')+tButton18('clear','清空')+'</div><canvas width="960" height="990" id="sketch18" aria-label="手写板"></canvas></div>';
 el.querySelector('textarea').value=note18().text;
 const pad=el.querySelector('canvas'),ctx=pad.getContext('2d');let points=null,pen=null;
 function draw(){
  ctx.clearRect(0,0,pad.width,pad.height);ctx.lineWidth=5;ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=getComputedStyle(pad).color;
  for(const line of [...note18().lines,points].filter(Boolean)){
   ctx.beginPath();ctx.moveTo(...line[0]);ctx.lineTo(line[0][0]+.2,line[0][1]+.2);
   for(const p of line)ctx.lineTo(...p);
   ctx.stroke()
  }
 }
 function add(e){
  const r=pad.getBoundingClientRect();
  points.push([Math.round(960*(e.clientX-r.left)/r.width),Math.round(990*(e.clientY-r.top)/r.height)]);draw()
 }
 pad.onpointerdown=e=>{if(pen!==null||e.button!==0)return;pen=e.pointerId;pad.setPointerCapture(pen);points=[];add(e)};
 pad.onpointermove=e=>{if(e.pointerId===pen)add(e)};
 pad.onpointercancel=pad.onlostpointercapture=pad.onpointerup=e=>{
  if(pen!==e.pointerId)return;pen=null;
  if(points?.length)changeNote18({lines:[...note18().lines,points]});points=null;draw()
 };
 pad.refresh=draw;draw()
}
function list18(type){
 const d=touch18;
 if(type==='记录'){
  const history=db.activity17.slice(-80).reverse();
  return '<h3>'+count18()+'</h3>'+history.map(r=>'<div class="hist18"><small>'+esc(r.date)+' · '+esc(r.mode)+'复习 · '+esc(r.kind)+'</small><div>'+esc(r.name||r.target)+'</div></div>').join('')+(!history.length?'<p>完成听读或翻卡自评后，可在这里回看。</p>':'')
 }
 if(type==='范围'){
  const items=Object.values(libraries16).map(kind=>({kind,rows:eligible6(kind)}));
  d.choices=items;
  return '<h3>今天的计划</h3>'+tButton18('today','到期与计划 · '+(todayRows17().length+bankDue18().length)+' 项','item18')+
   cycles17(today()).map((p,i)=>tButton18('cy:'+i,esc(p.name)+'　'+done17(p,today())+' / '+p.qty,'item18')).join('')+
   '<h3>按内容复习</h3>'+items.map(({kind,rows},i)=>tButton18('kind:'+i,kind+'<small>'+rows.length+' 项</small>','item18',!rows.length?'disabled':'')).join('')+
   '<small>可在电脑端「计划」里调整周期和任务量。</small>'
 }
 return ''
}
function filterList18(search=''){
 const d=touch18,list=$('#list18');if(!list)return;
 const rows=d.sheet==='题库'?(d.bank||[]):d.rows;
 const result=[];
 rows.forEach((r,i)=>{
  const bank=d.sheet==='题库',label=bank?r.title:title18(r);
  const detail=bank?[r.region,r.year,r.variant,r.rows.length+' 题'].filter(Boolean).join(' · '):(i+1)+'　'+r.kind;
  if(!compact12(detail+label).includes(compact12(search)))return;
  if(result.length<d.limit){
   const info='<span><small>'+esc(detail)+'</small>'+esc(label)+'</span>';
   result.push(bank?'<div class="paperCard19">'+info+'<div>'+tButton18('paper:'+i,'看 / 听复习','thin18')+tButton18('start19:'+i,'三模式做题','on18')+'</div></div>':tButton18('pick:'+i,info,i===d.at?'item18 on18':'item18'))
  }
  else if(result.length===d.limit)result.push(tButton18('more','继续显示','item18'))
 });
 list.innerHTML=result.join('')||'<p>'+(!search&&d.sheet==='题库'?'未找到试卷。请确认「题库」中的 Markdown 题目已同步并完成索引。':'没有匹配的内容。')+'</p>'
}
function closeSheet18(){
 $('#sheet18')?.remove();touch18.sheet='';
 const root=$('#touch18');if(root)for(const el of root.children)el.inert=false
}
async function drawer18(name){
 pause18();closeSheet18();
 const d=touch18;d.sheet=name;d.limit=80;
 const root=$('#touch18');for(const el of root.children)el.inert=true;
 const layer=document.createElement('div');layer.id='sheet18';
 layer.innerHTML='<section role="dialog" aria-label="'+name+'" aria-modal="true"><div class="meta18"><h2>'+name+'</h2>'+tButton18('close',ico18('close'),'thin18','aria-label="收起"')+'</div><div id="listHost18"></div></section>';
 layer.onclick=e=>{if(e.target===layer)closeSheet18()};root.append(layer);
 const host=$('#listHost18');
 if(name==='笔记')return notes18(host);
 if(name==='目录'||name==='题库'){
  const bank=name==='题库';
  host.innerHTML='<div class="search18"><input type="search" id="filter18" placeholder="'+(bank?'按地区、年份或卷名查找':'查找本轮卡片')+'" aria-label="筛选">'+(bank?tButton18('refresh','刷新'):'')+'</div><div id="list18">正在读取…</div>';
  if(bank){
   const current=weekTasks20(today());
   host.insertAdjacentHTML('afterbegin','<div class="weekly20">'+tButton18('plans20','本周任务'+(current.length?' · '+current.filter(finished20).length+'/'+current.length:''),'thin18')+
   ['read','guess','exam'].filter(m=>current.some(t=>t.mode19===m)).map(m=>tButton18('study20:'+m,modes[m]+' ›','on18')).join('')+
   tButton18('sync20','资料同步','thin18')+'</div>')
  }
  if(bank&&!d.bank){
   try{d.bank=await ask18('bank')}catch(e){if(layer.isConnected)$('#list18').textContent=e.message;return}
  }
  if(layer.isConnected)filterList18($('#filter18').value)
 }else host.innerHTML=list18(name)
}
async function tap18(key,button){
 const d=touch18,[op,v]=key.split(':'),index=+v;
 switch(op){
  case 'study20':show18('desk');return openMode20(v);
  case 'plans20':show18('desk');taskBoard20();return;
  case 'sync20':closeSheet18();return libraryDialog20();
  case 'plan19':show18('desk');day=today();enter6('agenda','plan');return;
  case 'start19':{
   const group=d.bank[index];if(!group)return;
   show18('desk');if(space)leaveStudio();await loadBankGroups18();
   const current=bankGroups19('paper').find(g=>g.id===group.id)||group;
   bankSetQuestions18(current.rows,current.title,current.id);return
  }
  case 'desk':show18('desk');if(space)leaveStudio();return;
  case 'today':todayDeck18();return;
  case '题库':case '范围':case '记录':case '目录':case '笔记':return drawer18(op);
  case 'refresh':d.bank=null;return drawer18('题库');
  case 'close':return closeSheet18();
  case 'phone':case 'pad':
   if(op===d.tab&&op==='phone'){if(!d.playing)play18();return}
   d.tab=op;d.seen=false;d.index=0;return drawTouch18(op==='phone');
  case 'paper':{
   const group=d.bank[index];
   const rows=group.rows.map((r,i)=>({kind:'库内题目',target:r.target,label:'第 '+(r.seq||i+1)+' 题 · '+(r.type||r.part||'行测')}));
   return setDeck18(rows,group.title)
  }
  case 'cy':{
   const plan=cycles17(today())[index];return setDeck18(remaining17(plan,today()),plan.name)
  }
  case 'kind':{
   const {kind,rows}=d.choices[index];return setDeck18(rows.map(([target,label])=>({target,kind,label})),kind+'复习')
  }
  case 'source':return ask18('source',live18().target);
  case 'more':d.limit+=80;return filterList18($('#filter18').value);
  case 'pick':closeSheet18();return go18(index,false);
  case 'restart':return go18(0,false);
  case 'retry':return drawTouch18(false);
  case 'prev':case 'next':return go18(d.at+(op==='next'?1:-1));
  case 'play':return d.playing?pause18():play18();
  case 'flip':{
   const prev=$('#content18').scrollTop;
   d.seen=!d.seen;renderCard18();
   if(d.tab==='phone'){status18(d.playing?'朗读中':'点播放继续');$('#content18').scrollTop=prev}
   return
  }
  case 'grade0':case 'grade1':case 'grade2':
   if(d.tab==='pad'&&d.seen&&live18()){button.disabled=true;record18(+op.slice(-1))}return;
  case 'undo':changeNote18({lines:note18().lines.slice(0,-1)});$('#sketch18').refresh();return;
  case 'clear':
   if(!note18().lines.length)return;
   if(button.textContent==='确认清空'){changeNote18({lines:[]});$('#sketch18').refresh();button.textContent='清空'}
   else{button.textContent='确认清空';setTimeout(()=>button.textContent='清空',3000)}return
 }
}
