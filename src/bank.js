// Read only the active vault's question notes. No scan of file bodies at startup.
const bankPath=/^题库\/.+\.md$/i;
function bankIndex(app){
 const groups=new Map();
 for(const f of app.vault.getMarkdownFiles()){
  if(!bankPath.test(f.path))continue;
  const m=app.metadataCache.getFileCache(f)?.frontmatter||{};
  if(m.note_type&&m.note_type!=='question')continue;
  if(!m.question_id&&!m.question_no&&!/^P-.+-\d{2}-\d{3}/.test(f.basename))continue;
  const dir=f.path.split('/').slice(0,-1).join('/');
  const key=dir+'/'+(m.paper_id||f.basename.replace(/-\d{2}-\d{3}.*$/,''));
  if(!groups.has(key))groups.set(key,{id:key,title:String(m.paper_title||key.split('/').pop()),region:String(m.region||dir.split('/')[1]||''),year:String(m.year||dir.split('/')[2]||''),variant:String(m.paper_variant||''),rows:[]});
  groups.get(key).rows.push({target:f.path,id:String(m.question_id||f.basename),seq:+m.question_no||0,part:String(m.major_module||m.module||''),type:String(m.question_type||'')})
 }
 return [...groups.values()].map(g=>({...g,rows:g.rows.sort((a,b)=>a.seq-b.seq||a.target.localeCompare(b.target))})).sort((a,b)=>b.year.localeCompare(a.year)||a.region.localeCompare(b.region,'zh')||a.title.localeCompare(b.title,'zh'))
}
function textOnly(input){
 return input.replace(/<(?:br|\/p|\/div|\/tr)\b[^>]*>/gi,'\n').replace(/<\/?[a-zA-Z][^>]*>/g,'').replace(/&nbsp;/gi,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\*\*/g,'').replace(/\n{3,}/g,'\n\n').trim()
}
async function bankQuestion(app,path){
 if(typeof path!=='string'||!bankPath.test(path)||path.split('/').some(x=>x==='.'||x==='..')||path.includes('\\'))throw Error('题目路径有误');
 const file=app.vault.getAbstractFileByPath(path);
 if(!file||file.path!==path||file.extension!=='md')throw Error('原题已移动，请刷新题库');
 const m=app.metadataCache.getFileCache(file)?.frontmatter||{};
 const raw=(await app.vault.cachedRead(file)).replace(/\r/g,'').replace(/^\uFEFF?---\n[\s\S]*?\n---\s*\n/,'').split(/^##\s+(?:来源|关联|我的笔记)\s*$/m)[0];
 const body=raw.replace(/^#\s+.*$/m,'').replace(/^##\s+(?:题目|材料[^\n]*)\s*$/gm,'').trim();
 const mark=body.search(/^(?:\?\s*$|\*{0,2}(?:参考)?答案\*{0,2}\s*[：:]|##\s*(?:答案|解析))/m);
 const front=mark<0?body:body.slice(0,mark);
 const back=mark<0?String(m.answer||''):body.slice(mark).replace(/^\?\s*/,'');
 const frontText=textOnly(front);
 const optionMatches=[...frontText.matchAll(/^\s*-\s*(?:\*\*)?([A-D])(?:\*\*)?[.．、:]?\s*(.+?)\s*$/gmi)];
 let stem=frontText,ask='';
 if(optionMatches.length){
  const before=frontText.slice(0,optionMatches[0].index).trim();
  const lines=before.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  ask=lines.pop()||'';stem=lines.join('\n');
 }
 const opts=['','','',''];
 for(const hit of optionMatches){const index='ABCD'.indexOf(hit[1].toUpperCase());if(index>=0)opts[index]=hit[2]}
 const answer=String(m.answer||'').trim().toUpperCase().match(/[ABCD]/)?.[0]||'';
 const question={
  stem:stem||frontText,
  ask:ask||String(m.title||file.basename),
  opts,
  key:Math.max(0,'ABCD'.indexOf(answer)),
  tags:Array.isArray(m.topics)?m.topics.map(String):[String(m.question_type||m.module||'')].filter(Boolean),
  why:opts.map(()=>textOnly(back)),
  type:String(m.question_type||m.module||m.major_module||'题目'),
  module:String(m.major_module||m.module||''),
  paper:String(m.paper_title||m.paper_id||''),
  questionNo:+m.question_no||0
 };
 if(!front.trim())throw Error('没有找到题干，请打开原笔记核对');
 let count=0;
 async function parts(input){
  const result=[];let start=0;
  const re=/<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>|!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]|!\[[^\]]*\]\(([^)]+)\)/gi;
  for(const hit of input.matchAll(re)){
   const text=textOnly(input.slice(start,hit.index));if(text)result.push({text});
   start=hit.index+hit[0].length;
   try{
    const src=decodeURIComponent(hit[1]||hit[2]||hit[3]);
    if(/^[a-z]+:|^\/\//i.test(src)||++count>28)throw Error();
    const dirs=path.split('/').slice(0,-1);
    for(const bit of src.split('/')){if(bit==='..')dirs.pop();else if(bit&&bit!=='.')dirs.push(bit)}
    const asset=app.vault.getAbstractFileByPath(dirs.join('/'))||app.metadataCache.getFirstLinkpathDest(src,path);
    if(!asset||! /^(?:png|jpe?g|webp|gif)$/i.test(asset.extension)||asset.stat.size>6000000)throw Error();
    const bytes=new Uint8Array(await app.vault.readBinary(asset));let binary='';
    for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
    result.push({image:'data:image/'+asset.extension.toLowerCase().replace(/^jpg$/,'jpeg')+';base64,'+btoa(binary),inline:/flag=["']tex/i.test(hit[0])})
   }catch{result.push({text:'〔图片未加载，请查看原笔记〕'})}
  }
  const tail=textOnly(input.slice(start));if(tail)result.push({text:tail});
  return result
 }
 return {title:String(m.title||file.basename),front:await parts(front),question,back:await parts(back||'原笔记没有提供答案。')}
}

