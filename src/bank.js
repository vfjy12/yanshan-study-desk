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
  groups.get(key).rows.push({target:f.path,id:String(m.question_id||f.basename),seq:+m.question_no||0,part:String(m.major_module||m.module||''),type:String(m.question_type||''),key:answerIndex19(m.answer)})
 }
 return [...groups.values()].map(g=>({...g,rows:g.rows.sort((a,b)=>a.seq-b.seq||a.target.localeCompare(b.target))})).sort((a,b)=>b.year.localeCompare(a.year)||a.region.localeCompare(b.region,'zh')||a.title.localeCompare(b.title,'zh'))
}
function textOnly(input){
 return input.replace(/<(?:br|\/p|\/div|\/tr)\b[^>]*>/gi,'\n').replace(/<\/?[a-zA-Z][^>]*>/g,'').replace(/&nbsp;/gi,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/\*\*/g,'').trim()
}
// Isolate the four choices before splitting a prompt. Never fall back to the
// complete front (which includes answers A-D) when the stem is empty.
const imagePattern19=/<img\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>|!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]|!\[[^\]]*\]\(([^)]+)\)/gi;
function answerIndex19(value){
 const s=String(value||'').trim().toUpperCase();
 if(!/^[A-D]{1,4}$/.test(s))return -1;
 const letters=[...new Set(s)].sort().join('');
 return letters.length===1?'ABCD'.indexOf(letters):letters
}
function splitPrompt19(input,kind){
 const text=input.trim();
 if(!text)return {stem:'',ask:''};
 const rules=[
  [/言语|理解|判断|填空|语句|排序|标题/,/^(?:依次填入|填入|将(?:上述|下列|以上|这|以下|①)|对(?:这|上述|上文|文中|下列)|这(?:段|则|篇)|上(?:述|文)|根据(?:上|这|文|原|材料)|与(?:上|这|文|原)|作者|文段|接下来|最适合|最恰当|画横线|划线|下文)/],
  [/判断|推理|定义|逻辑|类比/,/^(?:如果|若|由此|由上|据此|根据|从(?:所给|以上|上述)|在上述|假设|把下面|将下面|最能|能推出|与题干|要使|为使)/],
  [/数量|运算|数学/,/^(?:问|请问|则|那么|由此|该|此时|现有|若|如果|从中|至少|至多)/],
  [/资料|比重|增长|比率|基期|现期|倍数|平均/,/^(?:根据|从|与|[12]\d{3}年|能够|材料|可|上述)/]
 ];
 // A question can precede or follow a list of assertions, even on one line.
 const normalized=text.replace(/([？?：:])[ \t\u00a0]*(?=[①-⑳])/g,'$1\n')
  .replace(/([^\n \t\u00a0①-⑳])[ \t\u00a0]+(?=[①-⑳][^①-⑳])/g,'$1\n')
  .replace(/^①[^①-⑳\n]+(?:[②-⑳][^①-⑳\n]+)+/gm,line=>line.replace(/[②-⑳]/g,'\n$&'));
 const parts=normalized
  .split(/(?<=[。！？?])(?=[^”’」』）)》\n])|(?<=[。！？?]”)(?=[^，、\n])|(?<=\n)/u);
 const cue=/^(?:关于|下列|以下|有关|上述|根据|依据|按照|对于|针对|对上述|对此|据此|由此|由上|从上述|从下列|如上|哪|请问|问|这段|这篇|这则|填入|依次填入|最适合|最恰当|最能|文段|将以上|将上述|与上述|与这段|从所给|在下列|在上述|在以下|对这段)/;
 const ending=/(?:[？?：:]|[（(]\s*[)）](?:项|万?亿?元|万人|个|倍|%)?。?|(?:的是|有几项|一项|多少|哪项|为|最能|正确|错误|可以推出|最可能|最合适)[。]?)$/;
 const kindCues=rules.filter(([type])=>type.test(kind)).map(([,start])=>start);
 let start=-1,end=-1,best=-1,offset=0;
 for(const part of parts){
  const s=part.trim(),pos=offset+part.indexOf(s);offset+=part.length;
  if(!s||/^[\uE000-\uE0FF]+$/.test(s))continue;
  const explicit=s.match(/^(?:#{1,4}\s*)?(?:问题|设问)[：:]\s*(.+)/);
  if(explicit)return {stem:(normalized.slice(0,pos)+normalized.slice(pos+s.length)).trim(),ask:explicit[1]};
  const list=/^(?:[①-⑳]|[（(][一二三四五六七八九十\d]+[）)]|\d+[.、])/.test(s);
  const suffix=s.match(/[，,；;]\s*((?:请问|问(?!题)|那么|则|由此可知|由此可以(?:推出|推断)|依次填入|填入画横线|关于|下列|以下|据此|其核心要义是|主要是(?=[：:]$)|此时)[^。！？?\n]*[。？?:：]?)$/);
  if(list&&!(suffix&&ending.test(s))&&!/^[①-⑳]+处/.test(s))continue;
  const isCue=cue.test(s),isKind=kindCues.some(r=>r.test(s));
  const terminal=ending.test(s),question=/[？?]$/.test(s);
  const score=(terminal?6:0)+(question?4:0)+(isCue?5:0)+(isKind?2:0)+(suffix?2:0);
  if(score>=best&&(terminal||isCue||isKind||suffix)){
   best=score;start=pos;end=pos+s.length;
   if(suffix&&(!isCue||/^(?:请问|问)/.test(suffix[1])))start=end-suffix[1].length;
  }
 }
 if(start<0){
  if(/^[①-⑳\uE000-\uE0FF]|[\n][①-⑳]/.test(normalized)||/类比推理|数字推理/.test(kind)||!normalized.includes('\n')&&/(?:_{2,}|[\u00a0 ]{4,})/.test(normalized))return {stem:normalized,ask:''};
  start=normalized.lastIndexOf('\n')+1;end=normalized.length
 }
 const before=normalized.slice(0,start).trim(),after=normalized.slice(end).trim();
 return {stem:[before,after].filter(Boolean).join('\n'),ask:normalized.slice(start,end).trim()}
}
function parseBank19(body,m){
 const raw=textOnly(body.replace(/[ \t]*<br\s*\/?>[ \t]*\n/gi,'\n').replace(/<\/p>\s*<p\b[^>]*>/gi,'\n'))
  .replace(/^##[ \t]*选项[ \t]*([A-D])[ \t]*\n/gm,'- $1. ');
 const sep=raw.search(/^(?:\?\s*$|(?:参考|正确)?答案[ \t]*[：:]|(?:#{1,4}\s*)?(?:官方解析|答案解析|参考解析|解析|答案)[：:\s])/m);
 const front=(sep<0?raw:raw.slice(0,sep)).trim();
 const back=sep<0?'':raw.slice(sep).replace(/^\?\s*/,'').trim();
 const answer=String(m.answer||back.match(/^(?:#+\s*)?(?:(?:参考|正确)?答案\s*[：:]?\s*)?([A-D]+)(?:\s|$|[。；])/i)?.[1]||'').toUpperCase();
 const key=answerIndex19(answer);
 const head=front.match(/^##\s*题目[ \t]*$/m);
 const material=head?front.slice(0,head.index).replace(/^##\s*材料[^\n]*/gm,'').trim():'';
 const text=(head?front.slice(head.index+head[0].length):front).replace(/^##\s*(?:题干|选项|材料[^\n]*)[ \t]*$/gm,'').trim();
 const markers=[...text.matchAll(/(?:^|\n)[ \t]*(?:[-*+][ \t]*)?([A-D])[.．、:：)）][ \t]*/g)];
 let matches=markers;
 if(markers.length<4)matches=[...text.matchAll(/(?:^|\s+)(?:[-*+][ \t]*)?([A-D])[.．、:：)）][ \t]*/g)];
 const a=matches.findLastIndex((r,i)=>r[1]==='A'&&matches.slice(i,i+4).map(k=>k[1]).join('')==='ABCD');
 const found=a<0?matches:matches.slice(a,a+4);
 const opts=['','','',''];
 for(let i=0;i<found.length;i++){
  const f=found[i];opts[answerIndex19(f[1])]=text.slice(f.index+f[0].length,found[i+1]?.index??text.length).trim()
 }
 const prompt=text.slice(0,found[0]?.index??text.length).trim();
 const sections=prompt.split(/^##[ \t]*(?:问题|设问)[ \t]*$/m);
 const kind=[m.major_module,m.module,m.question_type].join(' ');
 const {stem,ask}=sections[1]?.trim()&&!/^请选择正确选项[。:：]?$/.test(sections[1].trim())
  ?{stem:sections[0].trim(),ask:sections[1].trim()}:splitPrompt19(sections[0],kind);
 const explanation=back.replace(/^(?:#+\s*)?(?:(?:参考|正确)?答案\s*[：:]?\s*)?[A-D]+[ \t]*[。]?(?:\n|$)/i,'').replace(/^(?:#+\s*)?(?:官方解析|答案解析|参考解析|解析)[：:\s]*/,'').trim();
 return {stem:[material,stem].filter(Boolean).join('\n'),ask,opts,key,answer,explanation,front:[material,text].filter(Boolean).join('\n'),back:back||String(m.answer||'')}
}

async function bankQuestion(app,path){
 if(typeof path!=='string'||!bankPath.test(path)||path.split('/').some(x=>x==='.'||x==='..')||path.includes('\\'))throw Error('题目路径有误');
 const file=app.vault.getAbstractFileByPath(path);
 if(!file||file.path!==path||file.extension!=='md')throw Error('原题已移动，请刷新题库');
 const m=app.metadataCache.getFileCache(file)?.frontmatter||{};
 const raw=(await app.vault.cachedRead(file)).replace(/\r/g,'').replace(/^\uFEFF?---\n[\s\S]*?\n---\s*\n/,'').split(/^##\s+(?:来源|关联|我的笔记)\s*$/m)[0];
 const images=[];
 const body=raw.replace(/^#\s+.*$/m,'').replace(/[\uE000-\uE0FF]/g,'').replace(imagePattern19,(tag,a,b,c)=>{
  if(images.length>=64)return '〔图片过多，请查看原笔记〕';
  images.push({src:a||b||c,inline:/flag=["']tex/i.test(tag)});
  return String.fromCharCode(0xE000+images.length-1)
 });
 const {stem,ask,opts,key,answer,explanation,front,back}=parseBank19(body,m);
 if(!front.trim())throw Error('没有找到题目，请打开原笔记核对');
 const media=[];
 for(const image of images){
  try{
   const src=decodeURIComponent(image.src);
   if(/^[a-z]+:|^\/\//i.test(src))throw Error();
   const dirs=path.split('/').slice(0,-1);
   for(const bit of src.split('/')){if(bit==='..')dirs.pop();else if(bit&&bit!=='.')dirs.push(bit)}
   const asset=app.vault.getAbstractFileByPath(dirs.join('/'))||app.metadataCache.getFirstLinkpathDest(src,path);
   if(!asset||! /^(?:png|jpe?g|webp|gif)$/i.test(asset.extension)||asset.stat.size>6000000)throw Error();
   const bytes=new Uint8Array(await app.vault.readBinary(asset));let binary='';
   for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
   media.push({image:'data:image/'+asset.extension.toLowerCase().replace(/^jpg$/,'jpeg')+';base64,'+btoa(binary),inline:image.inline})
  }catch{media.push({text:'〔图片未加载，请查看原笔记〕'})}
 }
 const parts=s=>s.split(/([\uE000-\uE0FF])/).filter(Boolean).map(t=>media[t.charCodeAt(0)-0xE000]||{text:t});
 const why=opts.map((_,i)=>{
  const label='ABCD'[i];
  const detail=explanation.split('\n').filter(line=>line.startsWith(label+'项')||line.startsWith(label+'、')||line.startsWith(label+'，'));
  return (detail.join('\n')||explanation||'原题暂无解析。').replace(/[\uE000-\uE0FF]/g,'〔插图〕')
 });
 const question={stem,ask,opts,key,answer,explanation,media,why,tags:opts.map((_,i)=>i===key?'':'看解析'),
  type:String(m.question_type||m.module||m.major_module||'题目'),
  module:String(m.major_module||m.module||''),paper:String(m.paper_title||m.paper_id||''),questionNo:+m.question_no||0};
 return {title:String(m.title||file.basename),front:parts(front),question,back:parts(back||'原笔记没有提供答案。')}
}
