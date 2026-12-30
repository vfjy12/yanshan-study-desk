const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
process.chdir(__dirname);
const read=name=>fs.readFileSync('src/'+name,'utf8');
let html=read('desktop.html').replace(/\r\n/g,'\n');
function swap(from,to){
 if(!html.includes(from))throw Error('Missing '+from);
 html=html.replace(from,()=>to)
}
function block(a,b,x){
 const i=html.indexOf(a),j=html.indexOf(b,i+1);
 if(i<0||j<i)throw Error('Missing block '+a);
 html=html.slice(0,i)+x+'\n'+html.slice(j)
}
swap('</style>',read('touch.css')+'\n'+read('study.css')+'\n'+read('desk20.css')+'\n</style>');
swap('<script>','<script>\n'+read('bridge.js')+'\n');
block("const baseKey='study-layout-06'","const db=Object.assign","const saved=boot18.study;");
block('function save(){try{localStorage','const btn=',"function save(){try{post18('save',bankSnapshot19());return true}catch{msg('无法保存当前进度。');return false}}");
block('function pdfStore12(){','function pdfLibrary12(){',"const pdfOp12=asset18;");
block('  const req=indexedDB.open(\'yanshan-method-boards-v1\'',' }).then(()=>{',"  asset18('sheets','all').then(rows=>{boardDB13=true;boards13=rows.sort((a,b)=>b.updated-a.updated);resolve()}).catch(reject);");
block('function boardOp13(op,data){','async function storeBoard13',"function boardOp13(op,data){return asset18('sheets',op,data.id||data,data)}");
block('function fileDB14(){','function parseArticle14',"const mdFile14=(...args)=>asset18('files',...args);");
swap("pdfOp12('ink','delete',IDBKeyRange.bound(f.pdfKey+':',f.pdfKey+':\\uffff'))","pdfOp12('ink','deleteInk',f.pdfKey)");
swap("href=\"./'+guideZip14+'\" download","href=\"https://github.com/vfjy12/yanshan-study-desk/releases/latest/download/web-clipper.zip\" target=\"_blank\" rel=\"noopener noreferrer\"");
swap('<button type="button" data-x="themes17"','<button type="button" id="portable18">题库复习</button><button type="button" data-x="themes17"');
swap('function cardData6(kind,target){',"function cardData6(kind,target){if(kind==='库内题目')return [db.bankTitles18?.[target]||target.split('/').pop(),'可在头图「题库复习」中打开库内原题和解析。'];");
swap('init6();\n// MORE',['touch.js','organize.js','bank-desk.js','study.js','schedule.js','goals.js','desk20.js'].map(read).join('\n')+'\ninit6();\ninitTouch18();\ninitDesk20();\nready18=true;post18("ready");\n// MORE');
new vm.Script(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>')));
const main="'use strict';\nconst PAGE="+JSON.stringify(html)+';\n'+read('bank.js')+'\n'+read('library.js')+'\n'+read('plugin.js');
new vm.Script(main);
fs.writeFileSync('main.js',main);
console.log('Built',main.length,'characters');
