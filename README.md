# Ceia de Memórias

Landing de vendas publicada na Vercel. A oferta tem dois planos de pagamento único:

- **Essencial:** 250 receitas por **R$ 14,90**, checkout `https://pay.kiwify.com.br/kb9hnTo`.
- **Completo:** 500 receitas por **R$ 19,99**, checkout `https://pay.kiwify.com.br/LBEF8P1`.

O site público contém apenas a landing e as páginas de termos e privacidade. Os botões de compra levam diretamente aos respectivos checkouts da Kiwify. Os arquivos antigos do sistema permanecem no repositório para referência, mas não são publicados pela Vercel.

## Desenvolvimento

Requer Node.js 24 ou superior:

```bash
npm ci
npm run dev
```

Para gerar a versão estática e executar as verificações:

```bash
npm run check
```

A Vercel publica a pasta `dist` após cada push na branch `main`.
