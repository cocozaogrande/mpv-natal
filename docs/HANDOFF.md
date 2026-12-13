# Handoff — Ceia de Natal

## Estado atual

- Landing enxuta: Hero, Como funciona, Para quem é, O que está incluso, Oferta e FAQ.
- Oferta de pagamento único: 500 receitas, lista de compras e assistente de cozinha.
- `/login` e `/cadastro` são páginas públicas e não redirecionam silenciosamente para o painel.
- Após autenticar, o usuário entra em `/app` e vê duas opções de pagamento (Pix e cartão), ambas destinadas ao mesmo acesso completo.
- A liberação definitiva deve ser conectada ao webhook do checkout antes de abrir as vendas.

## Teste local

Conta fictícia criada no banco local:

- E-mail: `teste@ceia.local`
- Senha: `teste12345678`

Essa conta é apenas para desenvolvimento e não deve ser usada como credencial de produção.

## Próximo passo operacional

Inserir os dois links reais de checkout no painel administrativo e validar o webhook com um pedido de teste. Depois, confirmar que o pedido aprovado altera o plano para acesso completo e que reembolso/chargeback revogam o acesso.
