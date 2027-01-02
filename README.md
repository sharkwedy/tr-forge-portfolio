# TR Forge — Portfólio oficial

![Logo oficial TR Forge](.github/branding/tr-forge-logo.png)

Site estático oficial: https://trforge.thalesmelo.com.br/ . Cada produto tem página própria, `/baixar` (versão pública) e `/beta/baixar` (teste autorizado). O roteamento de dispositivo só utiliza links oficiais confirmados na respectiva modalidade; quando indisponível, apresenta alternativas e estado de publicação. O logo original fica em `.github/branding/tr-forge-logo.png`, e o site usa uma versão reduzida em `assets/tr-forge-logo.webp`.


Wordmark horizontal oficial: [arte original](.github/branding/tr-forge-wordmark.png). Use o derivado `assets/tr-forge-wordmark.webp` no site, mantendo o emblema original do estúdio no cabeçalho/favicon.

## Solicitação de beta Android

Quando não existir link público oficial confirmado no Google Play, `/baixar/` mostra um formulário de interesse com e-mail da conta Google. O botão abre uma mensagem pré-preenchida para o atendimento WhatsApp da TR Forge, mediante ação explícita do visitante; a pessoa confere e envia a mensagem. O site não coleta, persiste nem transmite o e-mail antes desse clique. Quando a ficha pública for confirmada e cadastrada, o redirecionamento oficial substitui o formulário automaticamente. Os links de TestFlight e de testes já existentes permanecem separados. Projetos sem beta ativo aceitam apenas manifestações de interesse, não prometem acesso. Teste de roteamento: `node tests/download-beta.cjs` (DOM simulado, nenhum envio real).

O botão “Já está no beta? Baixe aqui!” busca o link oficial do Google Play na página beta do próprio produto, sem duplicar o catálogo. Ele aparece somente quando existe um link de teste válido; não exige preencher e-mail e não envia mensagem.

## Privacidade e exclusão de dados — Pão Diário

- **Política de Privacidade:** `/pao-diario/privacidade/` (`pao-diario/privacidade/index.html`) — política pública completa do Pão Diário (Android, iOS e PWA), auditada contra a build Android publicada (`2.0.4(33)` / `fe89a577`), `sharkwedy/holyverse_app` (`main`) e `sharkwedy/holygpt` (`public/privacidade.md`, `package.json`). Teste: `node tests/pao-diario-privacy.cjs`.
- **Exclusão de dados:** `/pao-diario/excluir-dados/` (`pao-diario/excluir-dados/index.html`) — rota pública dedicada para exclusão opcional de dados vinculados ao UUID da instalação (`sharkwedy/holygpt` `public/privacidade.md` e `docs/pao-account-deletion-rollout.md`; `sharkwedy/holyverse_app` `docs/ios-account-deletion.md`). Teste: `node tests/pao-diario-deletion.cjs`.

Ao alterar dependências, SDKs, permissões ou o fluxo de exclusão no app ou no backend, reaudite ambas as páginas e execute as duas suítes antes do push.
