// Portable resources stored as versioned vault files.
const libraryRoot20='砚山研习台', indexPath20=libraryRoot20+'/同步/资料索引.md';
const libraryFolders20=['词典','技巧/题型笔记','技巧/笔记','技巧/PDF','技巧/手写板','网页资源/文章','网页资源/读书笔记','网页资源/图片','集锦','同步/历史','同步/批注'];
const libraryFields20=('books11 emptyBooks12 words words6 wordImports6 skillNotes12 skillFiles6 skillMarks6 skillTemplates15 defaultTemplate15 typeMethods12 movedSkillMD12 methodMarkdown13 customTypes14 hiddenTypes14 typeRules14 templates14 skillTypeBindings12 skillTypeKeywords12 webSites12 hiddenDocs12 hiddenSites12 archive6 webArticles12 webNotes12 mark6 clips6 collections12').split(' ');
const resourceInk20=k=>typeof k==='string'&&/^(?:original-|ink16:\["(?:article|book)")/.test(k);
const libraryData20=study=>JSON.parse(JSON.stringify(Object.fromEntries(libraryFields20.filter(k=>Object.hasOwn(study,k)).map(k=>[k,study[k]]))));
const libraryName20=name=>(String(name||'笔记').normalize('NFC').replace(/\.(?:pdf|md)$/i,'').replace(/[^\p{Letter}\p{Number}_-]/gu,'_').slice(0,42)||'资料');
const libraryStats20=data=>({
 books:data.books11?.length||0,notes:(data.skillNotes12?.length||0)+Object.keys(data.methodMarkdown13||{}).length,
 pdf:data.skillFiles6?.filter(f=>f.pdfKey).length||0,sites:data.webSites12?.length||0,articles:data.archive6?.length||0,
 collections:data.collections12?.length||0
});
async function digest20(data){
 const raw=typeof data==='string'?new TextEncoder().encode(data):data;
 const hash=await crypto.subtle.digest('SHA-256',raw);
 return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')
}
function binary64_20(bytes){
 let s='';const u=new Uint8Array(bytes);
 for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));
 return btoa(s)
}
function readIndex20(raw){
 const block=raw.match(/\n\x60{3}json\n([^\n]+)\n\x60{3}\s*$/);
 if(!block)throw Error('资料索引无法识别，已停止。请检查同步状态。');
 const manifest=JSON.parse(block[1]);
 if(manifest.format!=='ysd.resources/1'||!/^[a-z0-9-]+$/.test(manifest.rev)||!Array.isArray(manifest.files)||!manifest.data)throw Error('资料索引版本不匹配。');
 for(const key of ['skillFiles6','books11','skillNotes12','archive6','collections12','webSites12']){
  if(!Array.isArray(manifest.data[key]))throw Error('索引中缺少资料目录，请检查文件是否完整。')
 }
 if(!manifest.data.methodMarkdown13||!manifest.data.webNotes12)throw Error('索引中缺少笔记目录。');
 return manifest
}
function indexText20(value){
 return '# 砚山研习台 · 资料索引\n\n'+value.time+' · '+value.files.length+' 个资料文件\n\n由研习台生成。请在插件内修改资料，保留本文件和附件的名称及位置。\n\n\x60\x60\x60json\n'+JSON.stringify(value)+'\n\x60\x60\x60\n'
}
class Library20{
 constructor(view){this.v=view;this.vault=view.app.vault}
 file(path){return this.vault.getAbstractFileByPath(path)}
 async current(){
  const file=this.file(indexPath20);
  if(!file)return {file:null,raw:null,index:null};
  const raw=await this.vault.read(file);
  return {file,raw,index:readIndex20(raw)}
 }
 async folders(){
  for(const name of libraryFolders20){
   let path=libraryRoot20;
   for(const part of ['',...name.split('/')]){
    if(part)path+='/'+part;
    if(!this.file(path))await this.vault.createFolder(path)
   }
  }
 }
 async publish(data,previous){
  const v=this.v,files=[],rev=uniqueId();
  const put=async(folder,name,ext,value,info)=>{
   const hash=await digest20(value);
   const leaf=libraryName20(name)+'-'+hash.slice(0,12)+'.'+ext;
   const path=libraryRoot20+'/'+folder+'/'+leaf;
   const prior=this.file(path);
   if(prior){
    const raw=ext==='md'?await this.vault.read(prior):await this.vault.readBinary(prior);
    if(await digest20(raw)!==hash)throw Error('资料文件已有其他改动，未覆盖。请先保留改动并恢复原文件。'+path)
   }else if(ext==='md')await this.vault.create(path,value);
   else await this.vault.createBinary(path,value);
   files.push({...info,path,hash});return leaf
  };
  await this.folders();
  const docs=async(key,field,folder)=>{
   for(const [i,x] of data[key].entries())if(typeof x[field]==='string'){
    await put(folder,x.name,'md',x[field],{kind:'entry',key,i,field});
    delete x[field]
   }
  };
  await docs('books11','raw','词典');
  await docs('skillNotes12','body','技巧/笔记');
  await docs('skillFiles6','body','技巧/笔记');
  for(const [i,group] of data.collections12.entries()){
   const parent=data.collections12.find(z=>z.id===group.parent);
   const header=['# '+group.name,'','- 所属目录　'+(parent?.name||'根目录'),'- 继承上级筛选　'+(group.inherit===false?'否':'是'),'- 匹配方式　'+(group.mode||''),'- 关键词或表达式　'+(group.keywords||''),'','## 内容','',''].join('\n');
   await put('集锦',group.name,'md',header+(group.body||''),{kind:'collection',i,skip:header.length});
   delete group.body
  }
  for(const f of data.skillFiles6)if(f.pdfKey){
   const pdf=await v.asset('originals','get',f.pdfKey);
   if(!pdf?.size)throw Error('这台设备缺少原 PDF，请在有原件的设备上写入。'+f.name);
   await put('技巧/PDF',f.name,'pdf',await pdf.arrayBuffer(),{kind:'pdf',key:f.pdfKey})
  }
  for(const [i,article] of data.archive6.entries()){
   if(!article.mdKey)continue;
   const md=await v.asset('files','get',article.mdKey);
   if(!md)throw Error('缺少文章原件。'+article.name);
   const images=[];let start=0,output='';
   for(const m of md.matchAll(/data:image\/(png|jpeg|avif|webp|gif);base64,([a-zA-Z0-9+/=]+)/gi)){
    const bytes=Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0));
    const leaf=await put('网页资源/图片',article.name+'-'+(images.length+1),m[1].toLowerCase(),bytes.buffer,{kind:'image',i,prefix:m[0].slice(0,m[0].indexOf(',')+1)});
    const url='../图片/'+leaf;
    images.push(url);output+=md.slice(start,m.index)+url;start=m.index+m[0].length
   }
   await put('网页资源/文章',article.name,'md',output+md.slice(start),{kind:'article',i,imageCount:images.length})
  }
  for(const [i,a] of data.archive6.entries())if(!a.mdKey&&typeof a.body==='string'){
   await put('网页资源/文章',a.name,'md',a.body,{kind:'entry',key:'archive6',field:'body',i});delete a.body
  }
  for(const key of ['methodMarkdown13','webNotes12'])for(const [id,body] of Object.entries(data[key])){
   const note=key==='webNotes12';
   const name=note?data.archive6.find(d=>d.id===id)?.name||id:id;
   await put(note?'网页资源/读书笔记':'技巧/题型笔记',name,'md',body,{kind:'note',key,id});
   delete data[key][id]
  }
  for(const row of await v.asset('sheets','all')){
   await put('技巧/手写板',row.name,'md',JSON.stringify(row),{kind:'board'})
  }
  for(const key of await v.asset('ink','keys')){
   if(!resourceInk20(key))continue;
   const lines=await v.asset('ink','get',key);
   if(lines?.length)await put('同步/批注',key,'md',JSON.stringify(lines),{kind:'ink',key})
  }
  const manifest={format:'ysd.resources/1',rev,time:new Date().toISOString(),data,files,stats:libraryStats20(v.record.study)};
  const doc=indexText20(manifest);readIndex20(doc);
  const log=libraryRoot20+'/同步/历史/'+rev+'.md';
  await this.vault.create(log,doc);
  if(previous.file){
   await this.vault.process(previous.file,raw=>{
    if(raw!==previous.raw)throw Error('其他设备已更新资料，请重新预览。');
    return doc
   })
  }else await this.vault.create(indexPath20,doc);
  return manifest
 }
 async import(index,bucket){
  const {data,files}=index,images=new Map();
  const write=(store,key,value)=>this.v.asset(store,'put',key,value,bucket);
  const entries={books11:'raw',skillNotes12:'body',skillFiles6:'body',collections12:'body',archive6:'body'};
  for(const f of files){
   const {path,key,i,id,kind,field}=f;
   const dir=path.slice(0,path.lastIndexOf('/')),leaf=path.slice(dir.length+1);
   if(!libraryFolders20.some(name=>dir===libraryRoot20+'/'+name)||!/^[-_\p{Letter}\p{Number}]+\.(md|pdf|png|jpeg|webp|avif|gif)$/u.test(leaf))throw Error('资料路径不符合目录规则。');
   const file=this.file(path);if(!file||file.path!==path)throw Error('文件尚未同步，请等待后重试。'+path);
   const content=path.endsWith('.md')?await this.vault.read(file):await this.vault.readBinary(file);
   if(await digest20(content)!==f.hash)throw Error('文件不完整或有外部修改。'+path);
   if(kind==='entry'&&Object.hasOwn(entries,key)&&entries[key]===field&&Number.isInteger(i)&&data[key][i])data[key][i][field]=content;
   else if(kind==='collection'&&Number.isInteger(i)&&data.collections12[i]&&Number.isInteger(f.skip))data.collections12[i].body=content.slice(f.skip);
   else if(kind==='note'&&['methodMarkdown13','webNotes12'].includes(key)&&typeof id==='string'&&id!=='__proto__')data[key][id]=content;
   else if(kind==='pdf'&&/^original-/.test(key)&&data.skillFiles6.some(x=>x.pdfKey===key))await write('originals',key,new Blob([content],{type:'application/pdf'}));
   else if(kind==='image'&&/^data:image\/(png|jpeg|avif|webp|gif);base64,$/i.test(f.prefix)){
    if(!images.has(i))images.set(i,[]);
    images.get(i).push(['../图片/'+leaf,f.prefix+binary64_20(content)])
   }else if(kind==='article'&&Number.isInteger(i)&&data.archive6[i]?.mdKey){
    if((images.get(i)?.length||0)!==f.imageCount)throw Error('图片清单不完整。');
    let md=content;
    for(const [path,raw] of images.get(i)||[])md=md.replace(path,()=>raw);
    images.delete(i);
    await write('files',data.archive6[i].mdKey,md)
   }else if(kind==='board'){
    const row=JSON.parse(content);
    if(!row.id||!Array.isArray(row.lines))throw Error('手写板数据不完整。');
    await write('sheets',row.id,row)
   }else if(kind==='ink'&&resourceInk20(key))await write('ink',key,JSON.parse(content));
   else throw Error('无法识别资料文件。'+path)
  }
  if(images.size||data.books11.some(x=>typeof x.raw!=='string')||data.skillFiles6.some(x=>x.pdfKey&&!files.some(f=>f.kind==='pdf'&&f.key===x.pdfKey))||data.archive6.some((x,i)=>x.mdKey&&!files.some(f=>f.kind==='article'&&f.i===i)))throw Error('资料索引不完整，请检查同步状态。');
  return libraryData20(data)
 }
}

// Swapping the resource store only happens after every file has been verified.
// Question ink, plans, answers and themes continue to use their original store.
async function libraryAction20(v,op,expected){
 if(v.libraryBusy)throw Error('上一次同步还未结束。');
 v.libraryBusy=true;
 try{
  await v.flush();
  if(v.next)throw Error('请先重试保存本机数据。');
  const lib=new Library20(v),record=v.record,study=record.study;
  const {libraryRev20:local=null,libraryBucket20:bucket=''}=study;
  const backup=await v.asset('originals','get','backup:20');
  const prior=await lib.current(),index=prior.index,revision=index?.rev||null;
  if(op==='status')return {local,revision,backup:backup?.time,device:libraryStats20(study),remote:index?.stats,time:index?.time};
  if(expected!==revision)throw Error('资料索引已变化，请关闭并重新预览。');
  if(op==='publish'&&local!==revision)throw Error('本机和库内版本不同，请先载入库内版本。');
  const next={...study};
  if(op==='publish'){
   const fresh=await lib.publish(libraryData20(study),prior);
   next.libraryRev20=fresh.rev
  }else if(op==='load'||op==='restore'){
   if(op==='load'&&!index||op==='restore'&&!backup)throw Error('没有可载入的资料。');
   const target=op==='load'?uniqueId():backup.bucket;
   const incoming=op==='load'?await lib.import(index,target):backup.data;
   if((await lib.current()).raw!==prior.raw)throw Error('库内版本已更新，请重试。');
   for(const key of libraryFields20)delete next[key];
   Object.assign(next,incoming,{libraryBucket20:target,libraryRev20:op==='load'?revision:backup.local});
   delete next.bookLast11;delete next.prevBook11;delete next.lastSite12
  }else throw Error('未知资料操作。');
  const disk=await v.plugin.loadData();
  if(v.next||v.record!==record||(disk?.rev??null)!==record.rev||disk&&disk.id!==record.id)throw Error('操作期间记录发生变化。请重新打开研习台核对后再试。');
  if(op!=='publish')await v.asset('originals','put','backup:20',{data:libraryData20(study),bucket,local,time:new Date().toISOString()});
  const saved={...record,study:next,rev:uniqueId()};
  await v.plugin.saveData(saved);v.record=saved;
  return next.libraryRev20
 }finally{v.libraryBusy=false}
}
