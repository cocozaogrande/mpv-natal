# Segurança e verificação

O servidor usa senhas scrypt com salt, sessões opacas guardadas por hash, cookie HttpOnly e SameSite=Lax (Secure em produção), CSRF, validação de origem, rate limits, limites de JSON, Zod, consultas parametrizadas, segredos AES-256-GCM e autorização por pacote no backend. Favoritos e lista de compras são isolados por conta. Compra depende de webhook autenticado e e-mail confirmado. A IA recebe apenas a pergunta e, se selecionada, a receita de referência; oriente o usuário a não enviar dados pessoais.

`npm test` cobre autenticação, pacotes, isolamento, webhook, segredos, limites e contexto da IA, 500 receitas completas, favoritos e lista de compras. `npm run test:e2e` verifica landing, login, catálogo, filtros, receita, favoritos, lista persistida, demonstração Vercel e telas móveis. Essas verificações são locais; não validam pagamento, SMTP ou Gemini reais sem as credenciais do operador.

Configure TLS, backup, monitoramento, orçamento do provedor e retenção legal na hospedagem. Limites por IP usam memória e requerem armazenamento compartilhado para múltiplas instâncias. Não há MFA nesta versão.
