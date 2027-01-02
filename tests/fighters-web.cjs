const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root=path.resolve(__dirname,'..');
const exact='https://sharkwedy.github.io/isis-fighters-web/';
const changed='isis-fighters/index.html';
let checks=0;
function check(v, label){assert.ok(v,label);checks++}
const detail=fs.readFileSync(path.join(root,changed),'utf8');
check(/<a class="button primary" href="https:\/\/sharkwedy\.github\.io\/isis-fighters-web\/">Jogar na web/.test(detail),'primary verified URL');
check(detail.includes('href="baixar/"'),'public download unchanged');
check(detail.includes('href="beta/baixar/"'),'beta route unchanged');
check(detail.indexOf('Jogar na web')<detail.indexOf('Baixar versão pública'),'web first');
check(!/Safari.*homologad/i.test(detail),'no unsupported Safari claim');
function walk(d){
 for(const e of fs.readdirSync(d,{withFileTypes:true})){
   if(e.name.startsWith('.') || e.name==='tests')continue;
   const abs=path.join(d,e.name);
   if(e.isDirectory()) walk(abs);
   else if(e.name.endsWith('.html') && path.relative(root,abs).split(path.sep).join('/')!==changed)check(!fs.readFileSync(abs,'utf8').includes(exact),'no web CTA on other page '+abs);
 }
}
walk(root);
console.log('FIGHTERS WEB CTA:',checks,'checks, 0 failures');
