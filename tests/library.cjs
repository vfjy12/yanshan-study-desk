const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const lib=fs.readFileSync(__dirname+'/../src/library.js','utf8');
let id=0;
const {action,indexPath}=Function('uniqueId',lib+'\nreturn {action:libraryAction20,indexPath:indexPath20}')(()=> 'v-'+(++id));
const exampleMD='# Test\n\n![text][ys-img-1]\n\n[ys-img-1]: data:image/png;base64,AQID\n![inline](data:image/jpeg;base64,BAUG)';
function fakeVault(){
 const files=new Map();
 function put(path,value){
  assert(!files.has(path));
  files.set(path,{path,value});return files.get(path)
 }
 return {files,getAbstractFileByPath:p=>files.get(p),createFolder:put,create:put,createBinary:put,read:f=>f.value,readBinary:f=>f.value,process(f,fn){f.value=fn(f.value)}}
}
function device(vault,id){
 const study={books11:[{name:'词'+id,raw:'题：释义'}],tasks:[{id}],answers:{0:id},skillFiles6:[],archive6:[],webSites12:[],skillNotes12:[],collections12:[],methodMarkdown13:{},webNotes12:{}};
 const stores=new Map();
 let disk={id,study,rev:null};
 const v={app:{vault},record:disk,flush(){},plugin:{loadData:()=>disk,saveData:r=>disk=r},
  asset(name,op,key,value,bucket=v.record.study.libraryBucket20||''){
   const nameKey=(key==='backup:20'?'':bucket)+name;
   if(!stores.has(nameKey))stores.set(nameKey,new Map());
   const s=stores.get(nameKey);
   if(op==='keys')return [...s.keys()];
   if(op==='all')return [...s.values()];
   if(op==='put')s.set(key,value);
   else return s.get(key)
  }
 };
 return v
}
function fixture(vault){
 const v=device(vault,'A');
 Object.assign(v.record.study,{
  skillFiles6:[{id:'f',name:'a.pdf',pdfKey:'original-1',body:''}],
  skillNotes12:[{name:'a.md',body:'tips'}],methodMarkdown13:{中心理解:'- Main idea'},
  webSites12:[{name:'site'}],archive6:[{name:'web',id:'a',body:'Text',mdKey:'raw'}],webNotes12:{a:'thoughts'},
  collections12:[{name:'法律',mode:'regex',body:'test',keywords:'《[^》]*法》',inherit:true}]
 });
 v.asset('originals','put','original-1',new Blob(['%PDF-test']));
 v.asset('ink','put','original-1:3',[{line:1}]);v.asset('ink','put','ink16:["paper",1]:body',[{private:true}]);
 v.asset('ink','put','ink16:["book","b"]:body',[{line:2}]);
 v.asset('files','put','raw',exampleMD);v.asset('sheets','put','s',{id:'s',name:'画板',lines:[[1,2]]});
 return v
}
test('Round trip between independent devices, resource backups, and revision conflict',async()=>{
 const vault=fakeVault(),a=fixture(vault),b=device(vault,'B');
 const rev=await action(a,'publish',null);
 assert.equal((await action(b,'status')).remote.pdf,1);
 const all=[...vault.files.keys()];
 assert.ok(all.some(x=>x.endsWith('.pdf')));
 assert.ok(all.some(x=>x.endsWith('.png')));
 assert.ok(all.some(x=>x.endsWith('.jpeg')));
 assert.ok(all.some(x=>x.includes('技巧/题型笔记/')));
 assert.doesNotMatch(vault.files.get(indexPath).value,/answers|tasks|"paper"|private/);
 await assert.rejects(action(b,'publish',rev),/版本不同/);
 await action(b,'load',rev);
 assert.equal(b.record.study.books11[0].name,'词A');
 assert.equal(b.record.study.tasks[0].id,'B');
 assert.equal(b.record.study.answers[0],'B');
 assert.equal(b.record.study.collections12[0].keywords,'《[^》]*法》');
 assert.equal(b.record.study.methodMarkdown13.中心理解,'- Main idea');
 assert.equal(b.record.study.webNotes12.a,'thoughts');
 assert.equal(b.asset('files','get','raw'),exampleMD);
 assert.equal(await b.asset('originals','get','original-1').text(),'%PDF-test');
 assert.equal(b.asset('ink','get','original-1:3')[0].line,1);
 assert.equal(b.asset('ink','get','ink16:["book","b"]:body')[0].line,2);
 assert.equal(b.asset('sheets','get','s').lines.length,1);
 await action(b,'restore',rev);assert.equal(b.record.study.books11[0].name,'词B');
 await action(b,'restore',rev);assert.equal(b.asset('files','get','raw'),exampleMD);
 b.record.study.books11[0].raw='updated';
 const rev2=await action(b,'publish',rev);
 assert.notEqual(rev,rev2);
 await assert.rejects(action(a,'publish',rev),/已变化/);
 await action(a,'load',rev2);assert.equal(a.record.study.books11[0].raw,'updated')
});
test('Missing image or partial PDF keeps local data and current attachments',async()=>{
 const vault=fakeVault(),a=fixture(vault),b=device(vault,'B');
 const rev=await action(a,'publish',null),before=b.record;
 const image=[...vault.files.values()].find(x=>x.path.endsWith('.png'));
 vault.files.delete(image.path);
 await assert.rejects(action(b,'load',rev),/尚未同步/);
 assert.equal(b.record,before);
 assert.equal(b.asset('originals','get','original-1'),undefined);
 vault.files.set(image.path,image);
 const pdf=[...vault.files.values()].find(x=>x.path.endsWith('.pdf'));
 pdf.value=new Uint8Array([2]).buffer;
 await assert.rejects(action(b,'load',rev),/不完整/);assert.equal(b.record,before);
 await assert.rejects(action(a,'publish',rev),/其他改动/);
 assert.equal((await action(b,'status')).revision,rev)
});
test('Concurrent changes never replace the new vault index',async()=>{
 const vault=fakeVault(),a=fixture(vault),rev=await action(a,'publish',null);
 const modified=vault.files.get(indexPath).value.replace('研习台','已更改');
 vault.process=(file,fn)=>{file.value=modified;file.value=fn(file.value)};
 await assert.rejects(action(a,'publish',rev),/其他设备/);
 assert.equal(vault.files.get(indexPath).value,modified)
});
