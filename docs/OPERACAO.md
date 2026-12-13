# Operação

## Acesso administrativo e produção

Na primeira inicialização, o servidor cria um administrador. Defina `ADMIN_EMAIL` e `ADMIN_PASSWORD` ou leia a senha aleatória criada em `.data/admin-access.txt`. Mantenha `DATA_DIR` e `.env` privados. Use Node 24, HTTPS, disco persistente e `APP_ORIGIN` com a origem exata. Configure `TRUST_PROXY` apenas conforme os proxies reais. O servidor foi projetado para uma instância SQLite.

Execute `npm ci`, `npm run build` e `npm start`. Verifique `GET /api/health`. Faça backup do banco SQLite e de `encryption.key` juntos; com o aplicativo em execução, use o backup do SQLite em vez de copiar apenas `app.db` enquanto houver WAL.

## E-mail

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` e `APP_ORIGIN`. A confirmação do e-mail libera a associação segura de compras. Recuperação de senha usa link de 30 minutos. Sem SMTP, o sistema informa a indisponibilidade.

## Kiwify

1. Crie produtos de pagamento único Essencial (R$ 24,90) e Completo (R$ 35,90) e confira os valores no checkout real.
2. Em Administração, informe dados do vendedor, suporte, links `https://pay.kiwify.com.br/...` e IDs de produto.
3. Crie token aleatório de no mínimo 24 caracteres e configure o webhook `POST https://DOMINIO/api/webhooks/kiwify?token=TOKEN` para aprovação, reembolso e chargeback.
4. Teste o fluxo real e o reembolso. O comprador deve usar o e-mail da conta e confirmá-lo.

O webhook é idempotente. Configure o proxy para não registrar a query string com o token nos logs.

## Gemini

Em Administração, defina a chave e o modelo Gemini e use **Testar conexão com Gemini** para confirmar uma resposta real antes de abrir vendas do Completo. A chave fica criptografada no servidor e não é devolvida ao navegador. O padrão é `gemini-2.5-flash-lite`. O assistente responde perguntas de até 800 caracteres. A requisição inclui até seis mensagens recentes, os nomes das receitas disponíveis e, opcionalmente, a receita escolhida como contexto. A conversa fica na sessão do navegador até ser limpa. Até 20 respostas bem-sucedidas por conta Completo a cada dia UTC. Falhas devolvem erro claro e restituem a cota. Configure orçamento e limites no Google para controlar o custo. Sem chave, a página de IA explica o estado e mantém as receitas disponíveis.

## Limites da prévia

A Vercel usa uma sessão local de demonstração, com favoritos e lista armazenados no navegador. Cadastro, checkout, IA real e banco persistente não estão ativos nesse modo. A operação comercial requer hospedagem persistente e as integrações configuradas; a demonstração não deve receber compradores reais.
