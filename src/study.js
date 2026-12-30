// A bank question may have only a prompt, only a stimulus, or both.
function letter19(value){
 return typeof value==='string'&&/^[A-D]+$/.test(value)?value:ABC[value]||'待核对'
}
function isPick19(value,i){return typeof value==='string'?value.includes(ABC[i]):value===i}
function figure19(r){
 const token=r?.stem?.match(/[\uE000-\uE0FF]/)?.[0];
 return token&&r.media?.[token.charCodeAt(0)-0xE000]?.image
}
function hasFigure19(r){return r.demoRotation||r.diagram||figure19(r)}
function drawFigure19(c,image){
 const scale=Math.min(774/image.naturalWidth,590/image.naturalHeight);
 const w=image.naturalWidth*scale;
 c.drawImage(image,(820-w)/2,38,w,image.naturalHeight*scale)
}
function withImages19(markup,r){
 return markup.replace(/[\uE000-\uE0FF]/g,token=>{
  const item=r.media?.[token.charCodeAt(0)-0xE000];
  if(!item?.image)return esc(item?.text||'〔图片未加载〕');
  return '<img class="'+(item.inline?'formula19':'figure19')+'" alt="'+(item.inline?'公式':'原题插图')+'" src="'+esc(item.image)+'"><span hidden>'+token+'</span>'
 })
}
function bankMarkup19(text,area,offset=0){
 return withImages19(markText11(text,area,area.startsWith(O),offset),q())
}
function lineBucket19(index){
 return qs[index]?.bankTarget||'demo:'+index
}
function paragraphNotes19(){
 return db.lineNotes19?.[lineBucket19(n)]||{}
}
function stem19(r){
 if(r.diagram||r.demoRotation)return '<div class="passage">'+puzzleSVG()+'</div>';
 const lines=r.stem.split('\n');
 let offset=0;
 const body=lines.map((s,i)=>{
  const text=bankMarkup19(s,M,offset);offset+=s.length+1;
  if(!s.trim())return '';
  const note=paragraphNotes19()[i]||'';
  const label='第 '+(i+1)+' 段备注';
  // Generated labels and textarea.value never enter the offset map for the smart pen.
  return '<span class="line19"><span>'+text+'</span>'+
   '<button type="button" class="penLine19" data-line19="'+i+'" aria-label="'+label+'" aria-expanded="'+!!note+'" title="写备注或手写转文字"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12 4 4L8 20l-5 1zM14 6l4 4"/></svg></button>'+
   '<span class="inlineNote19" '+(note?'':'hidden')+'><textarea rows="1" aria-label="'+label+'" data-note19="'+i+'" placeholder="写下判断或疑问…"></textarea><button type="button" data-hand19="'+i+'" aria-label="第 '+(i+1)+' 段手写转文字"></button></span></span>'
 }).join('\n');
 return '<div class="passage bankPassage19" data-area="'+M+'">'+body+'</div>'
}
function fitNote19(el){
 el.style.height='auto';el.style.height=Math.max(34,Math.min(170,el.scrollHeight+2))+'px'
}
function bindNotes19(){
 for(const el of paper.querySelectorAll('[data-note19]')){
  el.value=paragraphNotes19()[el.dataset.note19]||'';
  if(el.value)fitNote19(el)
 }
}
function explanation19(r,pick){
 const detail=r.bankTarget?r.explanation:[...new Set([r.why[pick],r.why[r.key]].filter(Boolean))].join('\n');
 return withImages19(esc(detail||'这道题的原文没有提供解析。'),r)
}
function answer19(r,pick,review){
 const multiple=typeof r.key==='string';
 if(!review&&mode==='exam'&&!multiple)return '';
 if(!review){
  if(multiple)return '<div class="region"><div class="spaced"><b>多选题</b>'+(mode==='exam'?'<small>可选多项，交卷后查看解析</small>':btn('confirmMulti19','确认选择','primary','',pick?'':'disabled'))+'</div></div>';
  return '<div class="region"><div class="spaced"><span class="cap">答案区</span><small>选答后显示解析</small></div></div>'
 }
 const verdict=(pick==null?'未答':pick===r.key?'回答正确':'已选 '+letter19(pick))+' · '+(r.key===-1?'答案待核对':'正确答案 '+letter19(r.key));
 return '<div class="region explanation19"><div class="spaced"><span class="cap">答案解析</span><strong class="verdict">'+verdict+'</strong></div>'+
  '<div class="reason19">'+explanation19(r,pick)+'</div><div class="row">'+
  (r.bankTarget?'<button type="button" class="link" data-source19>打开原题</button>':'')+
  (mode==='exam'?'':'<button type="button" class="link" data-redo19>重新作答</button>')+'</div></div>'
}
function showExplanation19(){
 requestAnimationFrame(()=>{
  const el=paper.querySelector('.explanation19');
  if(!el||space)return;
  const distance=el.getBoundingClientRect().top-paper.getBoundingClientRect().top;
  if(distance>paper.clientHeight*.58||distance<0)paper.scrollTop+=distance-Math.min(120,paper.clientHeight*.24)
 })
}
function choose19(i,confirm=false){
 const r=q();
 if(mode==='exam'&&db.examSubmitted12)return;
 if(closed(n))return inspect(i);
 if(!confirm){
  opt=i;
  if(typeof r.key==='string'){
   const old=db.chosen[n]||'';
   const value=[...ABC].filter(c=>c===ABC[i]?!String(old).includes(c):String(old).includes(c)).join('');
   if(value)db.chosen[n]=value;else delete db.chosen[n];
   if(mode==='exam')progress19();
   save();drawPaper();drawNav();return
  }
  db.chosen[n]=i
 }
 if(mode==='exam'){progress19();save();drawPaper();drawNav();return}
 if(db.chosen[n]==null)return;
 db.answers[n]=db.chosen[n];
 if(side==='option'){side='show';chosenArea=O}
 if(mode==='guess')reset11();
 progress19();save();render();showExplanation19()
}
paper.addEventListener('input',e=>{
 const el=e.target;
 if(!el.matches('[data-note19]'))return;
 const all=db.lineNotes19??={},id=lineBucket19(n);
 const notes=all[id]??={},k=el.dataset.note19;
 if(el.value)notes[k]=el.value;else delete notes[k];
 if(!Object.keys(notes).length)delete all[id];
 fitNote19(el);save();if(mode==='exam')updateCard14()
});
paper.addEventListener('click',e=>{
 const b=e.target.closest('[data-line19],[data-hand19],[data-redo19],[data-source19],[data-do=confirmMulti19]');
 if(!b)return;
 e.stopPropagation();
 const d=b.dataset;
 if(d.do==='confirmMulti19')return choose19(0,true);
 if('source19' in d)return ask18('source',q().bankTarget).catch(e=>msg(e.message));
 if('redo19' in d){
  if(mode==='exam')return;
  delete db.chosen[n];delete db.answers[n];progress19();reset11();save();render();paper.querySelector('.choice')?.scrollIntoView({block:'nearest'});return
 }
 const row=b.closest('.line19'),el=row.querySelector('textarea'),wrap=el.parentElement;
 if('hand19' in d)return writeField16(el);
 wrap.hidden=!wrap.hidden;b.setAttribute('aria-expanded',String(!wrap.hidden));
 if(!wrap.hidden){fitNote19(el);el.focus();el.scrollIntoView({block:'nearest'})}
});
