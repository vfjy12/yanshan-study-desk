// Apple Pencil draws on the question itself. Finger scroll, notes and buttons stay native.
function penInput20(layer){
 const {el,canvas}=layer;
 const controller=layer.input20=new AbortController();
 const options={signal:controller.signal,capture:true};
 let id=null,ignoreUntil=0;
 const enabled=e=>canvas.classList.contains('drawing16')&&
  !e.target.closest('input,textarea,select,.regionTop,.inlineNote19,.penLine19,button:not([data-do=choose])');
 el.addEventListener('touchstart',e=>{
  if(enabled(e)&&e.changedTouches[0]?.touchType==='stylus')e.preventDefault()
 },{...options,passive:false});
 el.addEventListener('pointerdown',e=>{
  if(!enabled(e)||e.pointerType==='touch'||e.button!==0||!e.isPrimary||id!==null)return;
  if(e.pointerType==='mouse'&&inkTool16==='书写'&&!mouseInk20)return;
  id=e.pointerId;ignoreUntil=0;
  layer.tapOption=e.target.closest('[data-do=choose]');
  canvas.onpointerdown(e)
 },options);
 el.addEventListener('pointermove',e=>{if(id===e.pointerId)canvas.onpointermove(e)},options);
 const finish=e=>{
  if(e.pointerId!==id)return;
  id=null;ignoreUntil=performance.now()+380;canvas.onpointerup(e)
 };
 for(const name of ['pointercancel','lostpointercapture','pointerup'])el.addEventListener(name,finish,options);
 el.addEventListener('click',e=>{
  if(e.isTrusted&&performance.now()<ignoreUntil&&enabled(e)){e.stopImmediatePropagation();e.preventDefault()}
 },options)
}
let mouseInk20=false;
function initDesk20(){
 // Handle toolbar contacts on release, even if Safari suppresses its synthetic click.
 let pressed=null,last=null;
 document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('#inkTools button,#more16 button');
  if(!b||b.disabled||e.pointerType==='mouse')return;
  pressed={b,id:e.pointerId,x:e.clientX,y:e.clientY}
 },true);
 document.addEventListener('pointercancel',()=>pressed=null,true);
 document.addEventListener('pointerup',e=>{
  const p=pressed;if(!p||p.id!==e.pointerId)return;
  pressed=null;
  if(!p.b.isConnected||p.b.disabled||Math.hypot(p.x-e.clientX,p.y-e.clientY)>13)return;
  e.preventDefault();last=performance.now();p.b.click()
 },true);
 window.addEventListener('click',e=>{
  if(e.isTrusted&&last&&performance.now()-last<500&&e.target.closest('#inkTools,#more16')){
   e.stopImmediatePropagation();e.preventDefault()
  }
 },true);
 window.addEventListener('message',e=>{
  if(e.source===parent&&e.data?.ns==='yanshan-study-desk'&&e.data.library20)libraryDialog20()
 });
 if(tablet19())grid.classList.add('shutRight');

}

async function libraryDialog20(){
 if($('#library20[open]'))return;
 const d=dialog14('资料同步','<p>库内路径　砚山研习台 / 词典、技巧、网页资源、集锦</p>'+
 '<p>先在有原件的设备写入资料。等 Obsidian Sync 或 iCloud 同步完文件夹、PDF 和图片，再在另一台设备载入。每次更改后手动同步，避免两端同时编辑。</p>'+
 '<div class="libraryList20"></div><p class="libraryState20" role="status">正在检查本机和库内版本…</p><div class="top20"></div>'+
 '<details><summary>同步范围与备份</summary><p>包括词典 MD、技巧原版 PDF、题型和个人笔记、方法手写板、网页文章和内嵌图片、读书笔记、集锦规则及资料批注。外链图片保留链接。计划、试卷、作答和试题笔迹仍按原方式保存。</p><p>每次写入会留下版本索引，原文件保留。请在插件内编辑，避免移动或修改生成的文件。载入会整体替换本机这四类资料，自动保留上次替换前的本机副本。请先保存正在编辑的笔记。</p></details>');
 d.id='library20';d.classList.add('planDialog20');
 const status=d.querySelector('[role=status]'),buttons=d.querySelector('.top20'),list=d.querySelector('.libraryList20');
 const stamp=t=>new Date(t).toLocaleString('zh-CN');
 const stats=s=>s.books+' 本词典 · '+s.notes+' 篇技巧笔记 · '+s.pdf+' 份 PDF\n'+s.sites+' 个自建网站 · '+s.articles+' 篇文章 · '+s.collections+' 组集锦';
 const error=e=>{status.textContent=e.message||'同步未完成，请重试。'};
 try{
  save();
  const x=await ask18('library20',{op:'status'});
  list.textContent='本机\n'+stats(x.device)+'\n\n'+(x.remote?'库内　'+stamp(x.time)+'\n'+stats(x.remote):'库内尚无同步版本。首次写入后会创建资料文件夹。');
  status.textContent=x.revision!==x.local?'库内与本机版本不同。请先确认本机内容已备份，再载入库内版本。':'本机改动需要手动写入。';
  const add=(op,title,detail,primary=false)=>{
   const b=document.createElement('button');b.textContent=title;b.className=primary?'primary':'soft';buttons.append(b);
   b.onclick=()=>confirm12(title+'？',detail,async()=>{
    const close=d.querySelector('button');close.disabled=true;buttons.replaceChildren();
    d.oncancel=e=>e.preventDefault();status.textContent='正在检查和保存文件，请保持研习台打开…';
    try{
     await ask18('library20',{op,rev:x.revision});
     if(op==='publish'){d.close();msg('资料已写入库内。等文件同步后，在另一设备载入。');return}
     status.textContent='已载入，正在重新打开研习台…';await ask18('reopen20')
    }catch(e){error(e)}
    finally{close.disabled=false;d.oncancel=null}
   },title)
  };
  if(x.local===x.revision)add('publish','写入库内','将本机四类资料写入「砚山研习台」目录，包含 PDF 和图片。旧版本会保留，占用额外空间。',true);
  if(x.revision)add('load','载入库内版本','将用库内版本替换本机这四类资料并重新打开研习台。本机资料会先备份，原有计划和做题记录保留。',x.revision!==x.local);
  if(x.backup)add('restore','恢复本机备份','恢复到 '+stamp(x.backup)+' 的本机资料，当前资料会保存为可恢复副本。')
 }catch(e){error(e)}
}
commands12({library20:libraryDialog20});
