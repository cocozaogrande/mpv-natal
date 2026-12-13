# Ceia de Natal

Produto digital em português: **500 receitas de Natal** com ingredientes, rendimento, tempo, preparo em etapas, favoritos, lista de compras persistida por conta e assistente de cozinha com IA Gemini quando configurado.

A landing page e o painel preservam a identidade visual original: Manrope, creme, vinho, verde, cartões e componentes responsivos. A fotografia do prato foi gerada para este projeto.

## Pacotes

- **Prévia grátis:** 5 receitas, favoritos e lista de compras.
- **Essencial — R$ 24,90, pagamento único:** 500 receitas completas, favoritos e lista de compras; acesso por 12 meses.
- **Completo — R$ 35,90, pagamento único:** tudo do Essencial e até 20 perguntas por dia ao assistente Gemini, quando a integração estiver ativa.

As receitas estão em `server/recipes.js`. O servidor aplica o acesso por pacote; a demonstração da Vercel entrega o catálogo no navegador apenas para exploração local, sem pagamento ou IA real.

## Desenvolvimento

Node.js **24+**. A produção local usa SQLite em `DATA_DIR`.

```bash
npm ci
npm run build
npm start
```

A aplicação usa a porta 3000. Na primeira execução cria um administrador. Sem `ADMIN_PASSWORD`, gera senha aleatória em `.data/admin-access.txt`, que não é enviado ao Git. Configure `.env` com base em `.env.example` para SMTP, Gemini, Kiwify e hospedagem. Para iniciar lendo esse arquivo: `node --env-file=.env server/index.js`.

## Verificação

```bash
npm run check
npm run test:e2e
```

O teste de navegador usa `/usr/bin/chromium` e salva capturas em `work/`. Os testes de servidor e navegador criam bancos temporários.

## Integrações necessárias para vendas reais

O administrador configura sua chave Gemini, links e IDs reais de produtos Kiwify, token do webhook, dados do vendedor e suporte. Confirmação de e-mail e recuperação de senha exigem SMTP. A IA é desativada claramente quando não há chave; nenhuma resposta artificial é apresentada como IA real. Transações e respostas do provedor precisam ser verificadas com as credenciais do operador.

Para produção, use Node persistente com HTTPS e disco persistente. A prévia Vercel usa uma sessão de demonstração local: autenticação real e armazenamento persistente ainda não estão implementados nesse modo. Consulte [oferta](docs/OFERTA.md), [operação](docs/OPERACAO.md) e [segurança](docs/SEGURANCA.md).
