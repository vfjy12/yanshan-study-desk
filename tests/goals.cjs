const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../src/goals.js','utf8');
const bank=[{id:'paper-a',title:'Paper',rows:[
 {target:'q1',part:'言语',type:'中心理解',key:0,seq:1},
 {target:'q2',part:'言语',type:'中心理解',key:'BC',seq:2},
 {target:'q3',part:'言语',type:'词语',key:-1,seq:3}
]}];
const db={tasks:[],bankAttempts18:{}};
const future=(s,k)=>new Date(Date.parse(s)+86400000*k).toISOString().slice(0,10);
const monday=s=>future(s,-(new Date(s).getUTCDay()+6)%7);
const {groups20,weekSlots20,pinTask20,ratio20,weekTasks20,freeTime20,openMode20}=Function(
 'db','commands12','bankDesk18','bankGroups19','modes','monday17','future6','today','openTask19','mode',
 src+'\nreturn {groups20,weekSlots20,pinTask20,ratio20,weekTasks20,freeTime20,openMode20}'
)(db,()=>{},{groups:bank},()=>bank,{read:'精读',guess:'蒙题',exam:'考试'},monday,future,()=>'2027-01-08',t=>t.id,'guess');

test('Month boundaries, editable paper slots and half hour allocation',()=>{
 const weeks=weekSlots20('2027-01-01','2027-01-31',5);
 assert.deepEqual(weeks.map(w=>w.count),[2,1,1,1,0]);
 assert.equal(weeks[0].end,'2027-01-03');
 assert.equal(weeks.at(-1).end,'2027-01-31');
 assert.deepEqual(weekSlots20('2028-02-28','2028-02-29',2),[{start:'2028-02-28',end:'2028-02-29',count:2}]);
 assert.equal(freeTime20('2027-01-02',[{day:'2027-01-02',start:'07:30',end:'08:20'}]).start,'08:30')
});
test('Only submitted wrong answers qualify, deduplicated across modes and multiple selections',()=>{
 const a=db.bankAttempts18['paper-a']={attempt16:'read',answers:{0:1,1:'BC',2:2},parked16:{
  guess:{answers:{0:2,1:'AC'},sample:{1:true}},exam:{answers:{1:'AB'}}
 }};
 const wrong=()=>groups20('weak').find(g=>g.id==='weak:all').rows.map(x=>x.target);
 assert.deepEqual(wrong(),['q1']);
 a.examSubmitted12=true;
 assert.deepEqual(wrong(),['q1','q2']);
 assert.equal(groups20('weak').find(g=>g.id==='weak:module:言语').rows.length,2);
 const planned={kind:'题型',qty:1,offset19:1};
 pinTask20(planned,groups20('type').find(g=>g.title==='中心理解'));
 a.answers[0]=0;a.parked16={};
 assert.deepEqual(planned.paths20,['q2']);
 assert.deepEqual(groups20('weak'),[])
});
test('Mode launch skips paused and pending tasks and stays in current week',()=>{
 const r={day:'2027-01-08',start:'07:30',scope19:'paper-a',mode19:'read',kind:'卷子',qty:1,done:0,size19:100,seen19:25};
 db.tasks=[{...r,id:'paused',paused20:true},{...r,id:'later',day:'2027-01-11'},{...r,id:'open'},{...r,id:'pending',unset20:true}];
 assert.equal(ratio20(r),.25);assert.equal(ratio20({...r,mode19:'exam'}),0);
 assert.equal(weekTasks20(r.day,'read').length,3);
 assert.equal(openMode20('read'),'open')
});
