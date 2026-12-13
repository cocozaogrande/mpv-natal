# Segurança e limites de verificação

Implementado: hash de senha scrypt com salt individual; sessões opacas aleatórias guardadas por hash; cookies HttpOnly/SameSite=Lax e Secure em produção; CSRF por cookie e cabeçalho; verificação de Origin; limite de requisições; JSON limitado a 32 KB; validação Zod; consultas parametrizadas; segredos AES-256-GCM; IDs de recurso associados ao dono; ações administrativas verificadas no backend; CSP sem scripts inline; proteção de framing; recuperação de senha com tokens descartáveis e revogação de sessões; verificação de e-mail antes de associar compras.

Não há credenciais padrão públicas. O bootstrap gera senha aleatória somente se nenhuma senha foi fornecida pelo ambiente. .data, .env e work são ignorados por Git e Docker. Arquivos estáticos são servidos apenas de dist. O banco não fica em public.

Cobertura automatizada: autenticação, cookies, autorização por papel, CSRF/origem, payload inválido, pacotes, isolamento entre contas, webhook/token, reembolso e duplicidade, segredos, checkout, fallback e quota Gemini, confirmação de e-mail, reset descartável, revogação de sessão, exportação/exclusão, cabeçalhos e bloqueio de arquivos privados. Navegador: cadastro/login, exportação PNG, campanha salva, texto, calendário, margem, admin, telas móveis e bloqueio de admin.

Auditoria de dependências deve ser repetida no deploy. Ausência de alertas conhecidos não garante ausência de vulnerabilidades. Esta entrega não é um pentest independente nem certificação. Rate limits de IP usam memória e são apropriados para uma instância; para múltiplas instâncias use armazenamento compartilhado e uma base transacional adequada. Falhas SMTP/Google/Kiwify reais só podem ser verificadas com as respectivas integrações. Não há MFA nesta versão.

Operador deve configurar TLS, proxy confiável, orçamento de API, monitoramento, backups e retenção legal conforme a hospedagem e operação reais. Os logs da aplicação não imprimem senhas, chaves, tokens ou conteúdo de campanhas. A auditoria armazena eventos administrativos e estados de pedidos, sem payload completo.
