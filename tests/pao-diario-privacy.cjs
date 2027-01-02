const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const privacyPath = path.join(root, 'pao-diario', 'privacidade', 'index.html');
const deletionPath = path.join(root, 'pao-diario', 'excluir-dados', 'index.html');
const detailPath = path.join(root, 'pao-diario', 'index.html');

assert.ok(fs.existsSync(privacyPath), 'pao-diario/privacidade/index.html deve existir');
const html = fs.readFileSync(privacyPath, 'utf8');
const deletionHtml = fs.readFileSync(deletionPath, 'utf8');
const detailHtml = fs.readFileSync(detailPath, 'utf8');

let checks = 0;
function check(cond, msg) {
  assert.ok(cond, msg);
  checks++;
}

// 1. HTML semântico, acessibilidade e ausência de formulários/scripts/trackers
check(/<html lang="pt-BR">/i.test(html), 'Página deve declarar lang="pt-BR"');
check(/<meta name="viewport" content="width=device-width,initial-scale=1">/i.test(html), 'Viewport responsivo obrigatório');
check(/<a class="skip" href="#main">/i.test(html) && /<main id="main"/.test(html), 'Skip link e landmark main obrigatórios');
check(!/<form\b/i.test(html), 'Política não pode conter <form>');
check(!/<input\b/i.test(html), 'Política não pode conter <input>');
check(!/<script\b/i.test(html), 'Política estática não deve carregar <script>');
check(!/(gtag|google-analytics|googletagmanager|doubleclick|googlesyndication|facebook\.net|clarity\.ms)/i.test(html),
  'Política não pode conter analytics ou trackers');

// 2. Identidade, contato oficial, LGPD e ausência de prazos inventados
check(html.includes('Pão Diário') && html.includes('TR Forge') && html.includes('Thales Melo da Silva'),
  'Deve identificar Pão Diário, TR Forge e o responsável');
check(html.includes('mailto:thalesmelodasilva@gmail.com?subject=Privacidade%20%E2%80%94%20P%C3%A3o%20Di%C3%A1rio'),
  'Deve conter link mailto oficial');
check(html.includes('Privacidade — Pão Diário'), 'Deve indicar assunto recomendado');
check(html.includes('LGPD'), 'Deve mencionar direitos previstos na LGPD');
check(html.includes('sem exigir criação de conta'), 'Deve informar ausência de criação de conta/login');
check(/Nunca solicitaremos senhas nem tokens secretos/i.test(html),
  'Deve esclarecer que não pede senhas nem tokens');
check(!/\b\d+\s*(dias|horas|semanas|meses)\b/i.test(html),
  'Não deve inventar prazos numéricos de retenção ou exclusão');

// 3. Dados verificados, operadores, IA, ausência de SDK de ads e precisão Android/PWA vs iOS
for (const term of ['UUID', 'Favoritos', 'progresso', 'conquistas', 'Notificações', 'Koyeb', 'Firebase Cloud Messaging', 'Google Gemini', 'marcador irreversível de revogação', 'cópias de segurança']) {
  check(html.toLowerCase().includes(term.toLowerCase()), `Deve cobrir: ${term}`);
}
check(html.includes('não inclui SDK de publicidade (Google Mobile Ads)'),
  'Deve declarar ausência verificada do SDK Google Mobile Ads na versão auditada');
check(html.includes('não há fluxo de exclusão direta no aplicativo nessas plataformas'),
  'Não pode declarar exclusão direta no Android/PWA');

// 4. Cross-links entre Política, Exclusão de Dados e Ficha Pão Diário
check(html.includes('href="../excluir-dados/"'), 'Política deve apontar para ../excluir-dados/');
check(deletionHtml.includes('href="../privacidade/"'), 'Exclusão de Dados deve apontar para ../privacidade/');
check(detailHtml.includes('href="privacidade/"') && detailHtml.includes('href="excluir-dados/"'),
  'Ficha Pão Diário deve conter links discretos para privacidade/ e excluir-dados/');

// 5. Integridade de todas as referências relativas da página de privacidade
const relRefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
for (const ref of relRefs) {
  if (/^(mailto:|https?:|#)/.test(ref)) continue;
  const clean = ref.split('#')[0].split('?')[0];
  let target = path.resolve(path.dirname(privacyPath), clean);
  if (clean.endsWith('/') || (fs.existsSync(target) && fs.statSync(target).isDirectory())) {
    target = path.join(target, 'index.html');
  }
  check(fs.existsSync(target), `Referência relativa inválida: ${ref} -> ${target}`);
}

// 6. Preservação dos 19 produtos do catálogo
const productDirs = fs.readdirSync(root, { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(path.join(root, d.name, 'baixar', 'index.html')))
  .map(d => d.name)
  .sort();
check(productDirs.length >= 19, `Esperado >= 19 produtos no catálogo, encontrado ${productDirs.length}`);

console.log(`PASS pao-diario-privacy: ${checks} verificações concluídas (${productDirs.length} produtos preservados).`);
