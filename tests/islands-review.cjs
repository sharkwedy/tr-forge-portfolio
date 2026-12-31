const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(base, 'isis-islands/avaliar/index.html'), 'utf8');
const js = fs.readFileSync(path.join(base, 'assets/islands-review.js'), 'utf8');
const expected = {
  android: 'https://play.google.com/store/apps/details?id=br.com.thalesmelo.isisislands&hl=pt-BR&gl=BR',
  ios: 'https://apps.apple.com/br/app/id6844061278?action=write-review'
};
const links = Object.fromEntries([...html.matchAll(/<a[^>]*data-review-platform="(android|ios)" href="([^"]+)"[^>]*>/g)].map(([,os,url])=>[os,url.replaceAll('&amp;','&')]));
// These real, ordinary anchors work even with scripting disabled.
assert.deepEqual(links, expected);
assert.match(html, /<noscript>/);
assert.match(html, /<h1>Avalie o jogo<\/h1>/);
assert.match(html, /Abra a página do jogo e encontre a seção de avaliações/);
assert.doesNotMatch(html, /data-download-page|apps\/testing|testflight\.apple\.com/);
const run=(userAgent, platform, maxTouchPoints, targetLinks=links, pageExists=true)=>{
  const calls = [];
  vm.runInNewContext(js,{
    navigator:{userAgent,platform,maxTouchPoints},
    document:{querySelector(selector){
      assert.equal(selector,'[data-islands-review]');
      if (!pageExists) return null;
      return {querySelector(selector){
        const platform = selector.match(/data-review-platform="(android|ios)"/)?.[1];
        return targetLinks[platform] ? {href:targetLinks[platform]} : null;
      }};
    }},
    window:{location:{href:'https://trforge.thalesmelo.com.br/isis-islands/avaliar/?url=https://example.com',replace(url){calls.push(url);}}}
  });
  return calls;
};
const fixtures=[
  ['Mozilla/5.0 (Linux; Android 15; Pixel) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36','Linux armv8l',5,'android'],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)','iPhone',5,'ios'],
  ['Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)','iPad',5,'ios'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18 Safari/605.1.15','MacIntel',5,'ios'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)','MacIntel',0,null],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)','Win32',5,null],
  ['Mozilla/5.0 (X11; Linux x86_64)','Linux x86_64',0,null],
  ['','','0',null],
];
for (const [ua,platform,touch,os] of fixtures) assert.deepEqual(run(ua,platform,touch),os?[expected[os]]:[]);
assert.deepEqual(run('Android','Linux',5,{...links,android:'https://attacker.example'}),[]);
assert.deepEqual(run('iPhone','iPhone',5,{}),[]);
assert.deepEqual(run('iPhone','iPhone',5,links,false),[]);
console.log('PASS: fallback HTML, neutral copy, 8 device cases, 3 negative redirects.');
