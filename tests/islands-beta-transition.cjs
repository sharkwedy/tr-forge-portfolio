const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'assets/download.js'),'utf8');
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const detail=read('isis-islands/index.html');
const stable=read('isis-islands/baixar/index.html');
const beta=read('isis-islands/beta/baixar/index.html');
const domain='https://trforge.thalesmelo.com.br/isis-islands/';
const play='https://play.google.com/store/apps/details?id=br.com.thalesmelo.isisislands';
const apple='https://apps.apple.com/br/app/id6844061278';
assert.match(detail,/Disponível no Android e iOS/);
assert.match(detail,/<span>Testes Android<\/span><span>Pausados<\/span>/);
assert.match(detail,/<span>TestFlight \(iOS\)<\/span><span>Aguardando liberação<\/span>/);
assert.doesNotMatch(detail,/Canal de teste disponível|href="beta\/baixar\/"|>Versão beta/);
assert.doesNotMatch(stable,/Quer participar dos testes|beta\/baixar/);
assert.match(beta,/Transição da versão beta/);
assert.match(beta,/Testes pausados/);
assert.match(beta,/<h3>TestFlight<\/h3>[\s\S]*?Aguardando liberação/);
assert.doesNotMatch(beta,/play\.google\.com\/apps\/testing|data-download-platform="android"|data-download-platform="ios"/);
const anchor=beta.match(/<a class="button primary" href="([^"]+)">Baixar versão pública/)[1];
assert.equal(new URL(anchor,domain+'beta/baixar/').href,domain+'baixar/');
const run=(html,userAgent,platform,maxTouchPoints)=>{
 const calls=[];
 const get=(s)=>{
  const kind=s.match(/data-download-platform="(android|ios)"/)?.[1];
  if(!kind)return null;
  const href=html.match(new RegExp('data-download-platform="'+kind+'" href="([^"]+)"'))?.[1];
  return href?{href}:null;
 };
 const page={dataset:{channel:html.includes('data-channel="beta"')?'beta':'public',autoRedirect:'all'},querySelector:get,querySelectorAll:()=>[]};
 vm.runInNewContext(source,{document:{querySelector:()=>page},navigator:{userAgent,platform,maxTouchPoints},URL,window:{location:{replace:url=>calls.push(url)}}});
 return calls;
};
for(const [ua,platform,touch,target] of [['Android','Linux',1,play],['iPhone','iPhone',1,apple],['iPad','iPad',1,apple],['Macintosh','MacIntel',5,apple],['Macintosh','MacIntel',0,null],['Windows NT','Win32',0,null]]){
 assert.deepEqual(run(beta,ua,platform,touch),[]);
 assert.deepEqual(run(stable,ua,platform,touch),target?[target]:[]);
}
console.log('PASS Islands: transição manual para produção com link sem JS; nenhum redirect beta; Google Play, App Store, desktop e iPadOS preservados.');
