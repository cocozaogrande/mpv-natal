# Vitrine de Natal

MVP completo de um estúdio de campanhas de Natal para pequenos lojistas brasileiros. Oferta proposta: Essencial R$ 27 e Completo R$ 47, pagamento único, 12 meses de acesso. A proposta é uma hipótese comercial pesquisada, não garantia de vendas.

## O que está pronto

- Landing page original inspirada na sequência e no ritmo do Petorna: responsiva, demonstração de tom, FAQ, animações, progresso de leitura, redução de movimento e imagens originais.
- Cadastro, login, cookies HttpOnly, confirmação de e-mail, recuperação de senha, exportação e exclusão de conta.
- Estúdio com 12 combinações base (3 cores × 4 composições); Completo adiciona 3 formatos, totalizando 36 variações. Download PNG 1080×1080, 1080×1350 e 1080×1920. Até três fotos próprias por arte, com ordem ajustável e composições de uma foto ou mosaico. As fotos são processadas localmente e não armazenadas no servidor.
- Textos por modelo e Gemini opcional, calendário persistente, calculadora de margem, campanhas isoladas por conta.
- Painel administrativo: Gemini, links Kiwify, IDs dos produtos, token do webhook, dados do vendedor e cortesias.
- Webhook autenticado, pedidos idempotentes, reversão em reembolso/chargeback e confirmação de e-mail antes de atribuir compras.
- SQLite persistente; segredos criptografados com AES-256-GCM; senhas com scrypt; CSRF, validação, rate limits e CSP.

## Rodar

Node.js **24+**. SQLite usa `node:sqlite`, sem serviço externo.

```bash
npm ci
npm run build
npm start
```

A aplicação serve frontend e API na porta 3000. Na primeira execução cria uma conta administradora com acesso completo. O e-mail padrão é `admin@vitrinedenatal.local`; a senha aleatória fica **somente** em `.data/admin-access.txt` (ignorado pelo Git). Não há senha pública ou bypass de login.

Em produção, configure `.env` a partir de `.env.example` e inicie com:

```bash
node --env-file=.env server/index.js
```

Para editar o frontend: execute o servidor e `npx vite` em terminais separados. Com Vite em 5173, defina `APP_ORIGIN=http://localhost:5173` no backend.

## Verificação

```bash
npm run check
npm run test:e2e
npm audit --omit=dev
```

O teste de navegador usa `/usr/bin/chromium`. Para o Chromium instalado pelo Playwright: `CHROMIUM_PATH=bundled npm run test:e2e`. Os testes usam bancos temporários e não alteram contas reais.

## O que depende de serviços externos

A amostra, o editor, os modelos, o calendário e a calculadora funcionam sem Gemini. Para operação comercial: domínio/hospedagem persistente, dados reais do vendedor, SMTP, produtos/links Kiwify, token e eventos do webhook. Para IA: chave Gemini válida. A integração está implementada, mas transações reais, entrega SMTP e respostas reais do Gemini precisam ser validadas com as credenciais do operador. Nenhuma integração foi simulada como pagamento ou IA reais.

O ambiente Cloud é uma prévia privada, não hospedagem pública permanente. Não usar este SQLite em filesystem efêmero/serverless nem escalar múltiplas instâncias sem adaptar persistência e limites.

Na prévia da Vercel sem banco persistente, o botão **Entrar na demonstração completa** abre uma sessão local de teste. Campanhas e calendário dessa sessão ficam apenas no navegador. Cadastro e login reais da prévia ainda não estão disponíveis; `supabase/schema.sql` prepara as tabelas, mas a integração Supabase Auth/API ainda precisa ser implementada e configurada antes de receber usuários reais.

Veja [decisão comercial](docs/OFERTA.md), [operação](docs/OPERACAO.md) e [segurança](docs/SEGURANCA.md).
