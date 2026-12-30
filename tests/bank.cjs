// Synthetic examples only. No test vault or Obsidian instance is required.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const context = {btoa};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/bank.js'),'utf8'), context);
const parse = (text,kind='政治理论',key='B') =>
  context.parseBank19('## 题目\n'+text+'\n- **A**. 甲\n- **B**. 乙\n- **C**. 丙\n- **D**. 丁<br>\n?\n**答案**：'+key+'<br>\n**官方解析**<br>\n逐项分析。\n第二行。',{major_module:kind});

test('lists before or after a question keep their line breaks',()=>{
  const list='①甲\n②乙\n③丙\n④丁';
  const ask='关于这组材料，下列说法正确的有几项？';
  for(const input of ['背景。'+ask+'\n'+list,'背景。'+ask+list,'背景。\n'+list+'\n'+ask]){
    const q=parse(input);
    assert.equal(q.stem,'背景。\n'+list);
    assert.equal(q.ask,ask);
    assert.deepEqual([...q.opts],['甲','乙','丙','丁']);
    assert.equal(q.key,1);
    assert.equal(q.explanation,'逐项分析。\n第二行。');
  }
});

test('no stimulus does not copy options into a stem',()=>{
  const q=parse('下列说法正确的是：','常识判断');
  assert.equal(q.stem,'');
  assert.equal(q.ask,'下列说法正确的是：');
  const multi=parse('下列说法正确的是：','常识判断','CB');
  assert.equal(multi.key,'BC');
  assert.equal(multi.explanation,'逐项分析。\n第二行。');
});

test('question cues and legacy sections',()=>{
  const q=parse('材料给出了几个现象，关于图书馆，下列说法正确的有（  ）项。\n①甲\n②乙');
  assert.equal(q.stem,'材料给出了几个现象，\n①甲\n②乙');
  assert.equal(q.ask,'关于图书馆，下列说法正确的有（  ）项。');
  assert.equal(parse('甲。<br>\n乙。\n\n丙。这段文字意在说明什么？','言语理解').stem,'甲。\n乙。\n\n丙。');
  assert.equal(parse('甲。<br>乙。\n\n\n丙。这段文字意在说明什么？','言语理解').stem,'甲。\n乙。\n\n\n丙。');
  assert.equal(parse('下列表述正确的有几项？①第一②第二③第三').stem,'①第一\n②第二\n③第三');
  const inline='在①甲、②乙和③丙这三个城市中，人口最多的是：';
  assert.equal(parse(inline,'资料分析').ask,inline);
  assert.equal(parse('根据材料可以得出什么？\n①观点甲\n②观点乙').ask,'根据材料可以得出什么？');
  assert.equal(parse('甲：乙','类比推理').ask,'');
  const old=context.parseBank19('## 材料\n首段\n次段\n## 题目\n题干\n## 问题\n提问\n## 选项A\n一\n## 选项B\n二\n## 选项C\n三\n## 选项D\n四\n## 答案\nD\n## 解析\n理由', {});
  assert.equal(old.stem,'首段\n次段\n题干');
  assert.equal(old.ask,'提问');
  assert.equal(old.explanation,'理由');
  assert.equal(old.key,3);
  assert.deepEqual([...old.opts],['一','二','三','四']);
});

test('mixed inline and block choices, no assumed correct answer',()=>{
  const q=context.parseBank19('题干。请问结果是多少？\nA. 3 B. 4\nC. 5 D. 6', {module:'数量关系'});
  assert.equal(q.stem,'题干。');
  assert.equal(q.ask,'请问结果是多少？');
  assert.deepEqual([...q.opts],['3','4','5','6']);
  assert.equal(q.key,-1);
});

test('real figure comes only from the question file',async()=>{
  const file={path:'题库/练习/5.md',extension:'md',basename:'5'};
  const app={vault:{
    getAbstractFileByPath:p=>p===file.path?file:p==='题库/练习/图.png'?{extension:'png',stat:{size:2}}:null,
    cachedRead:()=> '## 题目\n![[图.png]]\n下列哪个正确？\nA. 一\nB. 二\nC. 三\nD. 四\n?\nA\n解析：示意。',
    readBinary:()=>Uint8Array.of(1,2)
  },metadataCache:{getFileCache:()=>({frontmatter:{question_no:5}})}};
  const {question}=await context.bankQuestion(app,file.path);
  assert.equal(question.stem,'\uE000');
  assert.equal(question.ask,'下列哪个正确？');
  assert.equal(question.media[0].image,'data:image/png;base64,AQI=');
  assert.ok(!question.demoRotation);
  assert.equal(question.explanation,'示意。');
});
