const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pagePath = path.join(root, 'pao-diario', 'excluir-dados', 'index.html');
const detailPath = path.join(root, 'pao-diario', 'index.html');

assert.ok(fs.existsSync(pagePath), 'pao-diario/excluir-dados/index.html deve existir');
const html = fs.readFileSync(pagePath, 'utf8');
const detailHtml = fs.readFileSync(detailPath, 'utf8');

let checks = 0;
function check(cond, msg) {
  assert.ok(cond, msg);
  checks++;
}

// 1. Estrutura HTML semântica, acessibilidade e ausência de formulários/scripts/analytics
check(/<html lang="pt-BR">/i.test(html), 'Página deve declarar lang="pt-BR"');
check(/<meta name="viewport" content="width=device-width,initial-scale=1">/i.test(html), 'Viewport responsivo obrigatório');
check(/<a class="skip" href="#main">/i.test(html) && /<main id="main"/.test(html), 'Skip link e landmark main obrigatórios');
check(!/<form\b/i.test(html), 'Página não pode conter <form> de coleta de dados');
check(!/<input\b/i.test(html), 'Página não pode conter <input>');
check(!/<script\b/i.test(html), 'Página estática não precisa nem deve carregar scripts');
check(!/(gtag|google-analytics|googletagmanager|doubleclick|googlesyndication|admob|facebook\.net|clarity\.ms)/i.test(html),
  'Página não pode conter analytics ou trackers');
check(!/Google Mobile Ads|publicidade comportamental|an[uú]ncios/i.test(html),
  'Página não deve copiar texto antigo/amplo de anúncios');

// 2. Identidade Pão Diário / TR Forge, canal oficial e sem prazos inventados
check(html.includes('Pão Diário') && html.includes('TR Forge') && html.includes('Thales Melo da Silva'),
  'Deve identificar Pão Diário, TR Forge e o responsável');
check(html.includes('mailto:thalesmelodasilva@gmail.com?subject=Privacidade%20%E2%80%94%20P%C3%A3o%20Di%C3%A1rio'),
  'Deve conter link mailto oficial já documentado');
check(html.includes('Privacidade — Pão Diário'), 'Deve indicar assunto recomendado');
check(html.includes('não exige criação de conta'), 'Deve informar ausência de criação de conta/login');
check(/Nunca solicitamos senhas nem tokens secretos/i.test(html),
  'Deve esclarecer verificação de titularidade sem pedir senhas ou tokens');
check(!/\b\d+\s*(dias|horas|semanas|meses)\b/i.test(html),
  'Não deve inventar prazos numéricos de exclusão');

// 3. Precisão Android/PWA vs iOS e dados vinculados ao UUID
check(html.includes('não há fluxo de exclusão direta no aplicativo nessas plataformas'),
  'Não pode declarar exclusão direta no Android/PWA');
for (const term of ['UUID', 'Favoritos', 'Progresso', 'Conquistas', 'Notificações']) {
  check(html.includes(term), `Deve listar explicitamente: ${term}`);
}
check(html.includes('marcador irreversível de revogação'), 'Deve documentar marcador irreversível de revogação');
check(html.includes('cópias de segurança'), 'Deve documentar retenção limitada de cópias de segurança');

// 4. Todos os caminhos relativos (assets e navegação) devem resolver para arquivos reais
const relRefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
for (const ref of relRefs) {
  if (/^(mailto:|https?:|#)/.test(ref)) continue;
  const clean = ref.split('#')[0].split('?')[0];
  let target = path.resolve(path.dirname(pagePath), clean);
  if (clean.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) {
    target = path.join(target, 'index.html');
  }
  check(fs.existsSync(target), `Referência relativa inválida: ${ref} -> ${target}`);
}

// 5. Link discreto na ficha Pão Diário preservando canais existentes
check(detailHtml.includes('href="excluir-dados/"'), 'Ficha Pão Diário deve conter link discreto para excluir-dados/');
check(detailHtml.includes('href="baixar/"') && detailHtml.includes('href="beta/baixar/"'),
  'Ficha Pão Diário deve preservar links de versão pública e beta');

// 6. Preservação dos demais 19 apps e suas rotas
const productDirs = fs.readdirSync(root, { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(path.join(root, d.name, 'baixar', 'index.html')))
  .map(d => d.name)
  .sort();
check(productDirs.length >= 19, `Esperado >= 19 produtos no catálogo, encontrado ${productDirs.length}`);
for (const slug of productDirs) {
  check(fs.existsSync(path.join(root, slug, 'index.html')), `Falta ${slug}/index.html`);
  check(fs.existsSync(path.join(root, slug, 'baixar', 'index.html')), `Falta ${slug}/baixar/index.html`);
  check(fs.existsSync(path.join(root, slug, 'beta', 'baixar', 'index.html')), `Falta ${slug}/beta/baixar/index.html`);
}

console.log(`PASS pao-diario-deletion: ${checks} verificações concluídas (${productDirs.length} produtos preservados).`);
