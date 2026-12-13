# Operação

## Acesso administrativo

Primeiro bootstrap cria um administrador. Use `ADMIN_EMAIL` e `ADMIN_PASSWORD` apenas na primeira execução, ou deixe a senha vazia para criar uma senha aleatória em `.data/admin-access.txt`. Mantenha esse arquivo privado. A senha não entra no Git nem no frontend. Alterações de senha são feitas em Minha conta. Nunca copie o banco local para um repositório público.

## Produção

Execute em Node 24 com HTTPS no proxy e disco persistente. Defina `NODE_ENV=production`, `APP_ORIGIN` com origem exata do site e `TRUST_PROXY` conforme o número real de proxies confiáveis. Cookies passam a usar Secure. O proxy deve encaminhar Host e X-Forwarded-Proto corretamente e impedir acesso direto ao backend. Não exponha o tráfego sem HTTPS.

O Dockerfile fornece imagem não root com volume em `/app/data`. Sua plataforma deve montar armazenamento persistente nesse caminho. A aplicação é de instância única. O Dockerfile foi preparado; valide o build no provedor escolhido antes de publicar. `GET /api/health` verifica servidor e SQLite.

O frontend de produção é gerado com `npm run build`. Recrie o build depois de alterar código. Reinicie o servidor após alterações no backend. Não publique `.data`, `.env`, `work` ou credenciais.

## E-mail

Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM e APP_ORIGIN. A porta 465 usa TLS direto; a porta 587 usa STARTTLS. Use provedor e domínio autenticados com SPF/DKIM/DMARC. Esses registros dependem do provedor e domínio reais, não foram inventados.

O usuário solicita a confirmação em Minha conta. O token é aleatório, armazenado por hash, válido por 24h e descartado após uso. A recuperação de senha funciona por link de 30 minutos, descarta tokens usados e encerra sessões anteriores. A resposta de recuperação é genérica; falhas no envio são auditadas sem revelar a existência da conta. Sem SMTP, a UI informa a indisponibilidade em vez de simular envio.

## Kiwify

1. Crie dois produtos de pagamento único, Essencial R$ 27 e Completo R$ 47. Configure entrega/acesso ao endereço real do aplicativo.
2. Em Administração, preencha os dados reais do vendedor/suporte, links `https://pay.kiwify.com.br/...` e os IDs reais dos produtos. Não há URL de compra fictícia.
3. Crie token aleatório de no mínimo 24 caracteres. Salve no painel e configure um webhook Kiwify apontando para `https://DOMINIO/api/webhooks/kiwify?token=TOKEN`.
4. Selecione eventos de pagamento aprovado, reembolso e chargeback. O endpoint aceita o payload padrão com `order_id`, `order_status`, `Customer.email` e `Product.product_id`. Estados aceitos: `paid`, `refunded`, `chargedback`, `waiting_payment`, `refused`.
5. Use exatamente o mesmo e-mail da conta e confirme esse e-mail. A compra pode chegar antes do cadastro; o acesso é associado após cadastro e verificação.
6. Valide um evento de teste do painel Kiwify e o fluxo real no ambiente do vendedor. Confirme também reembolso. O contrato foi testado com fixtures locais; não houve transação real nesta implementação.

Token em query não deve aparecer em logs de acesso: configure o proxy para remover query strings dos logs dessa rota. Webhooks duplicados não estendem o acesso, e eventos atrasados não reativam pedidos reembolsados. O comprador nunca recebe um pacote apenas por visitar uma URL de retorno. Cortesias são independentes de compras e duram 12 meses.

## Gemini

Administração → chave e modelo. Chave criptografada no servidor, jamais devolvida ao navegador. Padrão `gemini-2.5-flash-lite`, editável para modelo habilitado na conta Google. Limite de 20 tentativas bem-sucedidas por conta Completo/dia UTC, 600 tokens máximos de saída e timeout de 18s. Falhas devolvem modelo determinístico e restituem a cota. Configure cotas/orçamento no provedor para limitar o custo total da operação. A requisição real ainda depende da chave.

## Backup e recuperação

Preserve o banco SQLite **e** encryption.key (ou a ENCRYPTION_KEY externa). Sem essa chave, os segredos do painel ficam irrecuperáveis. Com o aplicativo parado, copie todo DATA_DIR para backup criptografado com acesso restrito. Com ele rodando, use a API de backup do SQLite; não copie apenas app.db enquanto houver WAL ativo. Teste restauração em ambiente isolado. O agendamento/armazenamento do backup depende da hospedagem e não está ativado na prévia.

## Limites explícitos

Não há integração de disparo de WhatsApp, publicação automática em redes sociais, processamento de cartões ou geração de imagem no Gemini. Os arquivos são baixados e os textos são copiados pelo usuário. Fotos próprias ficam apenas no navegador e precisam ser selecionadas novamente quando reabrir uma campanha. A calculadora mostra margem de contribuição, não lucro líquido. Credenciais externas, SMTP real e publicação pública não foram presumidos.
