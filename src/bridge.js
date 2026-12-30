const boot18=/*YSD_BOOT*/null;
const post18=(op,args,id)=>parent.postMessage({ns:'yanshan-study-desk',op,args,id},'*');
const pending18=new Map();
let serial18=0,ready18=false;
function ask18(op,args){
 return new Promise((resolve,reject)=>{
  const id=++serial18;
  const timer=setTimeout(()=>{pending18.delete(id);reject(Error('等待超时，请确认文件已同步到本机。'))},op==='library20'?600000:35000);
  pending18.set(id,{resolve,reject,timer});post18(op,args,id)
 })
}
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.ns!=='yanshan-study-desk')return;
 const {id,value,error,show}=e.data;
 if(show&&ready18&&show!==touch18.mode)return show18(show);
 const wait=pending18.get(id);if(!wait)return;
 clearTimeout(wait.timer);pending18.delete(id);error?wait.reject(Error(error)):wait.resolve(value)
});
window.addEventListener('error',e=>{if(!ready18)post18('failed',e.message)});
const asset18=(...args)=>ask18('asset',args);
