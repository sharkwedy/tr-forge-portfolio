const assert = require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const root=require('node:path').resolve(__dirname,'..');const src=fs.readFileSync(root+'/assets/download.js','utf8');
const slugs=fs.readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory() && fs.existsSync(root+'/'+x.name+'/baixar/index.html') && fs.existsSync(root+'/'+x.name+'/beta/baixar/index.html')).map(x=>x.name);
let checks=0;
async function run(html, ua, platform='', touch=0, betaHtml='') {
 const made=[],calls=[], classes=[];
 function node(tag='div',text='') { return {tag,textContent:text,children:[],events:{},value:'',setAttribute(k,v){this[k]=v},append(...args){this.children.push(...args)},addEventListener(k,v){this.events[k]=v},remove(){this.removed=true},reportValidity(){return this.value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.value)}} }
 const status=node('span',html.match(/<span class="status [^"]*"><span aria-hidden="true"><\/span>([^<]*)<\/span>/)?.[1]||'');
 const para=node('p'),button=node('span'),head=node('small','Android'); const card=node();
 card.querySelector=s=>({'.platform-head small':head,'.status':status,p:para,'.button.unavailable':button}[s]);
 const prod=node('h1',html.match(/<h1>([^<]*)<\/h1>/)?.[1]||'');
 const desc=node('p'),note=node();
 const rootNode={dataset:{channel:html.includes('data-channel="beta"')?'beta':'public',autoRedirect:'all'},querySelector(s){if(s==='.download-title h1')return prod;if(s==='.download-title p')return desc;if(s==='.download-note')return note;const kind=s.match(/data-download-platform="(android|ios)"/)?.[1];if(kind){let h=html.match(new RegExp('data-download-platform="'+kind+'" href="([^"]+)"'))?.[1];return h?{href:h}:null;}},querySelectorAll(){return [card]},classList:{add:c=>classes.push(c)}};
 const parser = class { parseFromString(markup) { return { querySelector: () => markup.includes('data-channel="beta"') ? { querySelector: () => {const h=markup.match(/data-download-platform="android" href="([^"]+)"/)?.[1];return h?{href:h}:null;} } : null }; } };
 const document={querySelector:s=>s==='[data-download-page]'?rootNode:null,createElement:t=>{const n=node(t);made.push(n);return n;}};
 const fetches=[]; const fetch=async (url,options)=>{fetches.push([url,options.credentials]);return {ok:true,text:async()=>betaHtml}};
 vm.runInNewContext(src,{document,fetch,DOMParser:parser,navigator:{userAgent:ua,platform,maxTouchPoints:touch},URL,encodeURIComponent,window:{location:{href:'https://trforge.thalesmelo.com.br/product/baixar/',assign:u=>calls.push(['assign',u]),replace:u=>calls.push(['replace',u])}}});
 await new Promise(resolve=>setImmediate(resolve));
 return {made,calls,classes,card,prod,desc,note,fetches};
}
(async()=>{for(const slug of slugs){const betaHtml=fs.readFileSync(root+'/'+slug+'/beta/baixar/index.html','utf8'); for(const beta of [false,true]){const html=fs.readFileSync(root+'/'+slug+'/'+(beta?'beta/':'')+'baixar/index.html','utf8');for(const [dev,ua,p,t] of [['android','Android','',1],['ios','iPhone','',1],['desktop','Linux','',0],['ios','Macintosh','MacIntel',5]]){
const r=await run(html,ua,p,t,betaHtml);const android=html.match(/data-download-platform="android" href="([^"]+)"/)?.[1];const ios=html.match(/data-download-platform="ios" href="([^"]+)"/)?.[1];const expected=dev==='android'?android:dev==='ios'?ios:null;const form=r.made.find(x=>x.tag==='form');assert.equal(!!form,!beta&&!android,slug);checks++;
if(expected)assert.deepEqual(r.calls,[['replace',expected]]);else assert.equal(r.calls.length,0);checks++;
if(form){ const betaLink=betaHtml.match(/data-download-platform="android" href="([^"]+)"/)?.[1]; const link=r.made.find(x=>x.className==='button ghost beta-existing-download'); assert.equal(link?.href,betaLink,slug); assert.equal(r.fetches.length,1); assert.equal(r.fetches[0][0],'https://trforge.thalesmelo.com.br/product/beta/baixar/'); assert.equal(r.fetches[0][1],'omit'); checks+=4; if(link){assert.equal(link.textContent,'Já está no beta? Baixe aqui! ↗');checks++;} const input=r.made.find(x=>x.tag==='input');assert.equal(input.type,'email');assert.equal(input.required,true);assert.equal(input.maxLength,254);checks+=3;
input.value='invalid email';let prevented=false;const before=r.calls.length;form.events.submit({preventDefault(){prevented=true}});assert(prevented);assert.equal(r.calls.length,before);checks+=2;
input.value='  tester+qa@example.com  ';form.events.submit({preventDefault(){}});const [method,url]=r.calls.at(-1);assert.equal(method,'assign');const dest=new URL(url);assert.equal(dest.origin,'https://wa.me');assert.equal(dest.pathname,'/5551997776576');assert.equal(dest.searchParams.get('text'),'Oi! Tenho interesse em entrar no beta do '+r.prod.textContent+' no Android. Meu e-mail da Play Store é: tester+qa@example.com.');checks+=4;
}
}}}
const bad=fs.readFileSync(root+'/consistencia/baixar/index.html','utf8').replace('https://play.google.com/store/apps/details?id=br.com.projetomonstro.app','https://malicious.example/store/apps/details?id=br.com.projetomonstro.app');
let r=await run(bad,'Android');assert.equal(r.calls.length,0);assert(r.made.some(x=>x.tag==='form'));checks+=2;console.log('PASS',slugs.length,'produtos;',checks,'verificações JS/DOM simulado; nenhuma navegação ou WhatsApp real.');})().catch(e=>{console.error(e);process.exit(1)});
