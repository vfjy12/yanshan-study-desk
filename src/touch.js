// Compact views share the workbench queue, grades, notes and calendar.
const touch18={mode:'desk',rows:[],at:0,seen:false,epoch:0,rate:1,gap:3,tab:'pad',name:'',bank:null,tabSide:'笔记'};
const live18=()=>touch18.rows[touch18.at];
const id18=r=>JSON.stringify([r.kind,r.target]);
const bankDue18=(s=today())=>(db.bankDue18||[]).filter(r=>r.due<=s);
const title18=r=>r.label||db.bankTitles18?.[r.target]||cardData6(r.kind,r.target)[0];
const tButton18=(id,text,cls='',attr='')=>'<button type="button" data-tap="'+id+'" class="'+cls+'" '+attr+'>'+text+'</button>';
const icons18={
 play:'<path fill="currentColor" stroke="none" d="M6 3v18l15-9z"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 next:'<path d="m8 5 7 7-7 7M19 5v14"/>',prev:'<path d="m16 5-7 7 7 7M5 5v14"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
 pen:'<path d="M4 20l4-1L21 6l-3-3L5 16zM14 7l3 3"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 ear:'<path d="M3 16v-5a9 9 0 0 1 18 0v5M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z"/>',
 book:'<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14"/>'
};
const ico18=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons18[k]+'</svg>';
function initTouch18(){
 const root=document.createElement('div');root.id='touch18';root.hidden=true;document.body.append(root);
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-tap]');
  if(b&&!b.disabled)tap18(b.dataset.tap,b).catch(err=>msg(err.message))
 });
 root.addEventListener('input',e=>{
  if(e.target.id==='memo18')changeNote18({text:e.target.value});
  if(e.target.id==='filter18')filterList18(e.target.value)
 });
 root.addEventListener('change',e=>{
  if(e.target.id==='rate18'||e.target.id==='gap18'){
   const k=e.target.id==='rate18'?'rate':'gap';
   touch18[k]=+e.target.value;db[k==='rate'?'speed17':'gap17']=touch18[k];save();
   if(touch18.playing){pause18();play18()}
  }
 });
 $('#portable18').onclick=()=>{show18('pad');drawer18('题库')};
 document.addEventListener('keydown',e=>{
  if(touch18.mode==='desk'||$('dialog[open]')||e.target.matches('textarea,input,select'))return;
  if(e.key==='Escape'&&$('#sheet18'))return closeSheet18();
  if($('#sheet18'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go18(touch18.at+(e.key==='ArrowRight'?1:-1))}
 });
 let origin;
 root.addEventListener('touchstart',e=>{
  origin=e.touches.length===1&&e.target.closest('#content18')&&!e.target.closest('button,textarea,canvas')?e.touches[0]:null
 },{passive:true});
 root.addEventListener('touchend',e=>{
  if(!origin||getSelection()?.toString())return;
  const end=e.changedTouches[0],dx=end.clientX-origin.clientX,dy=end.clientY-origin.clientY;origin=null;
  if(Math.abs(dx)>68&&Math.abs(dx)>2*Math.abs(dy))go18(touch18.at+(dx<0?1:-1))
 },{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&touch18.playing)pause18('已暂停，回到前台后点播放继续')});
 window.addEventListener('pagehide',()=>pause18());
 touch18.rate=db.speed17||1;touch18.gap=db.gap17??3;
 show18(boot18.mode)
}
function cardRail19(){
 const side=$('#aside18');
 const b=document.createElement('button');
 b.id='cardRail19';b.type='button';b.setAttribute('aria-controls','aside18');
 side.before(b);
 const update=open=>{
  touch18.aside19=open;
  side.parentElement.classList.toggle('showNotes19',open);
  b.setAttribute('aria-expanded',String(open));
  b.setAttribute('aria-label',open?'收起本卡笔记':'展开本卡笔记');
  b.textContent=open?'› 收起':'‹ 笔记'
 };
 let x=null,swiped=false;
 b.onpointerdown=e=>{swiped=false;x=e.clientX;b.setPointerCapture(e.pointerId)};
 b.onpointerup=e=>{
  if(x!==null&&Math.abs(e.clientX-x)>16){swiped=true;update(e.clientX<x)}
  x=null
 };
 b.onpointercancel=()=>x=null;
 b.onclick=()=>{if(!swiped)update(!touch18.aside19);swiped=false};
 update(!!touch18.aside19)
}
function todayDeck18(){
 const rows=[...bankDue18(),...todayRows17()];
 if(rows.length)return setDeck18(rows,'今日到期与计划');
 const fallback=launchRows17('');
 setDeck18(fallback.rows,fallback.label)
}
function show18(mode){
 if(!['desk','pad','phone'].includes(mode))return;
 closePeek18();pause18();stopAudio17();closeSheet18();
 const d=touch18;d.mode=mode;
 document.body.classList.toggle('using18',mode!=='desk');$('#touch18').hidden=mode==='desk';
 if(mode==='desk'){banner17();return}
 d.tab=mode;
 if(!d.name)todayDeck18();else drawTouch18()
}
function setDeck18(rows,name){
 const d=touch18;d.name=name;d.rows=rows;d.at=0;d.seen=false;d.index=0;d.loaded=null;closeSheet18();drawTouch18()
}
function go18(at,play=touch18.playing){
 const d=touch18;if(at<0||at>d.rows.length||d.at===at)return;
 d.at=at;d.seen=false;d.index=0;d.loaded=null;drawTouch18(play)
}
function count18(){
 const date=today(),runs=db.runs6.filter(x=>x.date===date).length,listens=db.activity17.filter(x=>x.date===date&&x.mode==='听').length;
 return '今日已评 '+runs+'　听完 '+listens
}
function face18(parts){
 return parts.map(p=>p.image?'<img class="'+(p.inline?'formula18':'figure18')+'" alt="题目插图" src="'+p.image+'">':esc(p.text)).join('')
}
function renderCard18(){
 const d=touch18,r=live18(),c=d.loaded,content=$('#content18'),bar=$('#bar18');if(!r||!c||!content||!bar)return;
 let info='';
 if(r.kind==='库内题目')info=tButton18('source','原笔记 ↗','source18');
 const listen=d.tab==='phone',answer=!!d.seen;
 content.innerHTML='<div class="badge18">'+esc(r.kind)+' '+info+'</div><h2>'+esc(c.title)+'</h2>'+
  (c.front?'<div class="text18">'+c.front+'</div>':'')+
  (answer?'<div class="answer18"><b>核对答案</b><div class="text18">'+c.back+'</div></div>':'')+
  (listen?'<div class="say18" aria-live="polite" id="say18">点播放开始，读完自动接下一项</div>':'');
 const arrow=(by,name)=>tButton18(by,ico18(by),'arrow18','aria-label="'+name+'" '+(by==='prev'&&!d.at?'disabled':''));
 const flip=tButton18('flip',answer?'收起答案':'翻面核对',listen?'thin18':'cta18');
 bar.innerHTML=listen?'<div class="sets18">'+[['rate18','语速',[.75,1,1.25,1.5,1.75,2],d.rate,' 倍'],['gap18','回想',[0,2,3,5,8],d.gap,' 秒']].map(([id,l,values,val,u])=>'<label>'+l+' <select id="'+id+'">'+[...new Set([...values,val])].sort((a,b)=>a-b).map(v=>'<option value="'+v+'" '+(v===val?'selected':'')+'>'+v+u+'</option>').join('')+'</select></label>').join('')+flip+'</div><div class="transport18">'+arrow('prev','上一项')+tButton18('play',ico18('play')+'播放','cta18','id="speak18"')+arrow('next','下一项')+'</div><small id="voice18">优先使用本机中文语音，系统也可能使用联网语音</small>':
  '<div class="transport18">'+arrow('prev','上一项')+(!answer?flip:gradeNames.map((label,i)=>tButton18('grade'+i,label+'<small>'+(db.reviewGaps[i]?'隔 '+db.reviewGaps[i]+' 天':'当天再练')+'</small>',i===2?'cta18':'grade18')).join(''))+arrow('next','下一项')+'</div>';
 if(answer&&!listen)content.querySelector('.answer18')?.scrollIntoView({block:'nearest'})
}
async function drawTouch18(auto=false){
 const d=touch18;pause18();const token=++d.epoch;
 if(d.mode==='desk')return;
 const root=$('#touch18'),r=live18(),listen=d.tab==='phone';
 root.dataset.device=d.mode;
 root.innerHTML='<div class="hero18"><div><b>砚山研习台</b><small>'+shortDate17(today())+' · 周'+weekNames17[weekday17(today())]+'</small></div>'+'<div>'+tButton18('plan19','计划','thin18')+tButton18('desk','三模式','thin18')+'</div>'+'</div>'+
 '<div class="tabs18">'+tButton18('today','今日')+tButton18('题库','题库')+tButton18('范围','范围')+tButton18('记录','记录')+tButton18('目录',ico18('list')+' 目录')+'</div>'+
 '<div class="split18"><div class="study18"><div class="meta18"><span>'+esc(d.name)+'</span><small>'+Math.min(d.at+1,d.rows.length)+' / '+d.rows.length+'</small></div>'+
 '<div class="line18"><i style="width:'+(100*Math.min(d.rows.length,d.at+(d.seen?1:0))/Math.max(1,d.rows.length))+'%"></i></div>'+
 '<div class="mode18">'+tButton18('pad',ico18('book')+'看复习',listen?'':'on18')+tButton18('phone',ico18('ear')+'听复习',listen?'on18':'')+(r?tButton18('笔记',ico18('pen')+'笔记','noteKey18'):'')+'</div>'+
 '<div id="content18" tabindex="0">读取中…</div><div id="bar18"></div></div><aside id="aside18"></aside></div>';
 $('.hero18').style.backgroundImage='linear-gradient(90deg,var(--art) 8%,transparent 62%),url("'+origCover+'")';
 if(!r){
  $('#content18').innerHTML='<div class="finished18"><h2>'+(d.rows.length?'本轮结束':'暂无卡片')+'</h2><p>'+count18()+'</p>'+(d.rows.length?tButton18('restart','再来一轮','cta18'):'')+tButton18('范围','选择复习范围')+tButton18('题库','打开题库')+'</div>';
  $('#aside18').innerHTML=list18('记录');return
 }
 if(d.mode==='pad'){notes18($('#aside18'));cardRail19()}
 try{
  if(!d.loaded){
   if(r.kind==='库内题目'){
    const z=await ask18('question',r.target);if(d.epoch!==token||d.mode==='desk')return;
    const plain=arr=>arr.map(a=>a.text||'此处有图片').join('。');
    d.loaded={title:z.title,front:face18(z.front),back:face18(z.back),say:[z.title+'。'+plain(z.front),plain(z.back)]}
   }else{
    const z=reviewItem17(r),fig=z.q&&(z.q.demoRotation||z.q.diagram);
    d.loaded={title:z.title,front:(fig?puzzleSVG(+r.target):'')+esc(fig?z.front.split('\n').slice(1).join('\n'):z.front),back:esc(z.back)+boardReview16(r.kind,r.target),say:[z.title+'。'+z.front,z.back]}
   }
  }
  renderCard18();if(auto&&listen)play18()
 }catch(err){
  $('#content18').innerHTML='<p>'+esc(err.message)+'</p>'+tButton18('retry','重新读取')+tButton18('next','跳过')
 }
}
function record18(grade){
 const r=live18();if(!r)return;
 const date=today(),listen=grade===null,bank=r.kind==='库内题目',name=touch18.loaded.title;
 const activity=bank?{date,name,kind:r.kind,target:r.target,mode:listen?'听':'看'}:activity17(r,listen);
 const change={activity17:[...db.activity17,activity]};
 if(!listen){
  const k=bank?'bankDue18':'queue6',queue=db[k]||[],old=queue.find(x=>id18(x)===id18(r));
  const updated={...(old||{id:newID(),time:'07:30'}),kind:r.kind,target:r.target,grade,due:future6(date,db.reviewGaps[grade])};
  if(bank)updated.label=name;
  change[k]=[...queue.filter(x=>x!==old),updated];change.runs6=[...db.runs6,{...updated,date,name}];
 }
 if(patchDB12(change)){go18(touch18.at+1,listen);banner17()}
}
function status18(text){
 const s=$('#say18'),b=$('#speak18');
 if(s)s.textContent=text;
 if(b)b.innerHTML=touch18.playing?ico18('pause')+'暂停':ico18('play')+'播放'
}
function pause18(text='已暂停'){
 const d=touch18;d.token=(d.token||0)+1;d.playing=false;clearTimeout(d.timeout);
 if(d.speech){d.speech=null;window.speechSynthesis?.cancel()}
 status18(text)
}
function play18(){
 const d=touch18;if(!live18()||!d.loaded||d.tab!=='phone')return;
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance)return status18('此设备未提供朗读，请切换到看复习。');
 const token=++d.token;d.playing=true;
 const pieces=t=>String(t).replace(/[#*\[\]>]/g,'').match(/[^。！？\n]{1,80}[。！？]?/gu)?.filter(t=>t.trim())||[];
 const lines=[...pieces(d.loaded.say[0]),null,...pieces(d.loaded.say[1])];
 const fail=()=>{if(token===d.token)pause18('朗读中断，请检查系统中文语音或点播放重试。')};
 const next=()=>{
  if(token!==d.token||!d.playing)return;
  if(d.index>=lines.length){d.playing=false;record18(null);return}
  const line=lines[d.index];
  if(line===null){status18('回想一下 · '+d.gap+' 秒');d.timeout=setTimeout(()=>{if(token===d.token){d.index++;next()}},d.gap*1000);return}
  status18(line);
  try{
   const u=d.speech=new SpeechSynthesisUtterance(line),voices=synth.getVoices().filter(v=>/^zh/i.test(v.lang));
   const v=voices.find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))||voices.find(v=>/^zh[-_](CN|Hans)/i.test(v.lang))||voices[0];
   if(v){u.voice=v;$('#voice18').textContent=(v.localService?'本机语音':'联网语音')+' · '+v.name}
   u.lang='zh-CN';u.rate=d.rate;u.onerror=fail;
   u.onend=()=>{if(token!==d.token||d.speech!==u)return;clearTimeout(d.timeout);d.speech=null;d.index++;next()};
   d.timeout=setTimeout(fail,75000);synth.speak(u)
  }catch{fail()}
 };next()
}
