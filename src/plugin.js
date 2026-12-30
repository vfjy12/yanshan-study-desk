const {Plugin,ItemView,Platform,Notice}=require('obsidian');
const VIEW='yanshan-study-desk';
const uniqueId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const modeFor=()=>!Platform.isMobile?'desk':Platform.isTablet||Math.max(screen.width,screen.height)>=1000||Math.min(screen.width,screen.height)>=650?'pad':'phone';
const jsonLiteral=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
class StudyView extends ItemView{
 constructor(leaf,plugin){super(leaf);this.plugin=plugin;this.tail=Promise.resolve();this.mode=modeFor()}
 getViewType(){return VIEW}
 getDisplayText(){return '砚山研习台'}
 getIcon(){return 'book-open-check'}
 async onOpen(){
  const root=this.contentEl;root.empty();root.classList.add('ysd-host');
  this.warn=root.createDiv({cls:'ysd-warning'});
  const busy=root.createDiv({cls:'ysd-loading',text:'正在打开砚山研习台…'});
  try{
   await this.plugin.pending;
   const previous=await this.plugin.loadData();
   if(previous&&!(previous.format===1&&previous.study&&typeof previous.study==='object'&&previous.id))throw Error('已有数据格式无法识别，为保护原记录已停止加载。');
   this.record=previous||{format:1,id:uniqueId(),rev:null,study:{}};
   const frame=this.frame=root.createEl('iframe',{cls:'ysd-frame'});
   frame.setAttribute('title','砚山研习台');
   frame.setAttribute('sandbox','allow-scripts allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox');
   const win=this.win=root.ownerDocument.defaultView;
   this.receive=e=>{
    if(!frame.contentWindow||e.source!==frame.contentWindow||!e.data||e.data.ns!==VIEW)return;
    const {op,args,id}=e.data;
    if(op==='ready'){this.ready=true;busy.remove();clearTimeout(this.startTimer);this.display(this.mode);if(this.openLibrary20){this.openLibrary20=false;frame.contentWindow.postMessage({ns:VIEW,library20:true},'*')}return}
    if(op==='failed'){busy.remove();clearTimeout(this.startTimer);this.warning('工作台启动失败，记录已保留。'+String(args||''));return}
    if(op==='save'){this.schedule(args);return}
    const reply=(value,error)=>frame.contentWindow?.postMessage({ns:VIEW,id,value,error},'*');
    this.call(op,args).then(x=>reply(x),e=>reply(null,e?.message||'读取失败'))
   };
   win.addEventListener('message',this.receive);
   this.startTimer=setTimeout(()=>{if(!this.ready){busy.remove();this.warning('工作台未能启动，请重新打开视图并检查 Obsidian 版本。')}},18000);
   frame.srcdoc=PAGE.replace('/*YSD_BOOT*/null',()=>jsonLiteral({study:this.record.study,mode:this.mode,tablet:modeFor()==='pad'}))
  }catch(err){busy.remove();this.warning('无法打开砚山研习台。'+err.message)}
 }
 display(mode){
  if(!mode)return;
  this.mode=mode;
  if(this.ready)this.frame.contentWindow?.postMessage({ns:VIEW,show:mode},'*')
 }
 warning(text,retry=false){
  this.warn.textContent=text;
  if(retry)this.warn.createEl('button',{text:'重试保存'}).onclick=()=>this.flush();
  new Notice(text,7000)
 }
 schedule(data){
  if(!data||typeof data!=='object'||Array.isArray(data))return;
  data.libraryBucket20=this.record.study.libraryBucket20;
  data.libraryRev20=this.record.study.libraryRev20;
  this.next=data;clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),200)
 }
 flush(){
  clearTimeout(this.timer);
  if(!this.next)return this.tail;
  const study=this.next;this.next=null;
  this.tail=this.tail.then(async()=>{
   const disk=await this.plugin.loadData();
   if((disk?.rev??null)!==this.record.rev||(disk&&disk.id!==this.record.id)){
    throw Error('库内进度已在别处更新，未覆盖其他设备的记录。请先保留当前的笔记，再重新打开研习台。')
   }
   const record={format:1,id:this.record.id,study,rev:uniqueId()};
   await this.plugin.saveData(record);this.record=record;this.warn.empty()
  }).catch(e=>{this.next??=study;this.warning('进度未写入。'+e.message,true)});
  this.plugin.pending=this.tail;return this.tail
 }
 async call(op,args){
  if(op==='bank')return bankIndex(this.app);
  if(op==='question')return bankQuestion(this.app,args);
  if(op==='source'){
   if(!bankPath.test(args)||args.includes('..'))throw Error('非题库文件');
   const f=this.app.vault.getAbstractFileByPath(args);
   if(!f||f.extension!=='md'||f.path!==args)throw Error('原题已移动');
   await this.app.workspace.getLeaf('tab').openFile(f);return true
  }
  if(op==='asset')return this.asset(...args.slice(0,4));
  if(op==='library20')return libraryAction20(this,args.op,args.rev);
  if(op==='reopen20'){
   setTimeout(async()=>{if(this.frame?.isConnected){await this.onClose();await this.onOpen()}},40);return true
  }
  throw Error('不支持的操作')
 }
 async asset(name,op,key,value,bucket=this.record.study.libraryBucket20||''){
  if(name==='ink'&&op!=='keys'&&!resourceInk20(key)||name==='originals'&&!String(key).startsWith('original-'))bucket='';
  const storesById=this.assetStores??=Object.create(null);
  const stores=['sheets','originals','ink','files'];
  if(!stores.includes(name)||!['get','put','delete','all','deleteInk','keys'].includes(op))throw Error('无效附件操作');
  const db=await (storesById[bucket]??=new Promise((resolve,reject)=>{
   const req=indexedDB.open('ysd-local-'+this.record.id+(bucket?'-lib-'+bucket:''),1);
   req.onupgradeneeded=()=>stores.forEach(s=>req.result.createObjectStore(s));
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  }));
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(name,['get','all','keys'].includes(op)?'readonly':'readwrite'),store=tx.objectStore(name);
   const result=op==='put'?store.put(value,key):op==='all'?store.getAll():op==='keys'?store.getAllKeys():op==='deleteInk'?store.delete(IDBKeyRange.bound(key+':',key+':\uffff')):store[op](key);
   tx.oncomplete=()=>resolve(result.result);tx.onabort=()=>reject(tx.error)
  })
 }
 async onClose(){
  clearTimeout(this.startTimer);this.win?.removeEventListener('message',this.receive);
  await this.flush();for(const db of Object.values(this.assetStores||{}))db.then(handle=>handle.close()).catch(()=>{});
  this.assetStores=null;
  this.frame?.remove();this.ready=false
 }
}
module.exports=class StudyDesk extends Plugin{
 async onload(){
  this.registerView(VIEW,leaf=>new StudyView(leaf,this));
  this.addCommand({id:'resources',name:'资料同步与备份',callback:async()=>{
   const view=await this.show();
   if(view.ready)view.frame.contentWindow.postMessage({ns:VIEW,library20:true},'*');
   else view.openLibrary20=true
  }});
  this.addRibbonIcon('book-open-check','打开砚山研习台',()=>this.show());
  for(const [id,name,mode] of [['open','打开砚山研习台'],['desktop','电脑工作台','desk'],['tablet','平板看复习','pad'],['phone','手机听复习','phone']]){
   this.addCommand({id,name,callback:()=>this.show(mode)})
  }
 }
 async show(mode){
  const ws=this.app.workspace;let leaf=ws.getLeavesOfType(VIEW)[0];
  if(!leaf){leaf=ws.getLeaf('tab');await leaf.setViewState({type:VIEW,active:true})}
  await ws.revealLeaf(leaf);leaf.view.display?.(mode);return leaf.view
 }
}
