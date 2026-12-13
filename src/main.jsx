import React, { createContext, useContext, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
} from "react-router-dom";
import { Gift, ArrowUpRight, Check, LoaderCircle, X } from "lucide-react";
import { api } from "./api";
import Landing from "./Landing";
import Dashboard from "./Dashboard";
import "./styles.css";
const Context = createContext();
export const useApp = () => useContext(Context);
export function Logo({ light = false }) {
  return (
    <Link
      to="/"
      className={"logo " + (light ? "light" : "")}
      aria-label="Vitrine de Natal, início"
    >
      <span className="logo-symbol">
        <Gift size={22} />
      </span>
      <span>
        vitrine<span className="logo-sub">DE NATAL</span>
      </span>
      <span className="brand-dot">✦</span>
    </Link>
  );
}
export function Button({ children, to, className = "", ...p }) {
  return to ? (
    <Link className={"btn " + className} to={to} {...p}>
      {children}
    </Link>
  ) : (
    <button className={"btn " + className} {...p}>
      {children}
    </button>
  );
}
function App() {
  const [user, setUser] = useState(null),
    [config, setConfig] = useState({ plans: [] }),
    [loading, setLoading] = useState(true),
    [fatal, setFatal] = useState(""),
    [toast, setToast] = useState("");
  useEffect(() => {
    const demo = localStorage.getItem("vitrine-demo-session") === "1";
    Promise.all([
      demo
        ? Promise.resolve({
            user: {
              id: "demo",
              name: "Ateliê Aurora Demo",
              email: "demo@vitrinedenatal.local",
              role: "user",
              plan: "completo",
              emailVerified: true,
            },
          })
        : api("/me"),
      api("/config"),
    ])
      .then(([a, b]) => {
        setUser(a.user);
        setConfig(b);
      })
      .catch((e) => setFatal(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 5000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  const location = useLocation();
  const enterDemo = () => {
    localStorage.setItem("vitrine-demo-session", "1");
    setUser({
      id: "demo",
      name: "Ateliê Aurora Demo",
      email: "demo@vitrinedenatal.local",
      role: "user",
      plan: "completo",
      emailVerified: true,
    });
  };
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  if (loading)
    return (
      <div className="loading">
        <LoaderCircle className="spin" /> Preparando sua vitrine…
      </div>
    );
  if (fatal)
    return (
      <div className="loading">
        <p>{fatal}</p>
        <Button onClick={() => location.reload?.() || window.location.reload()}>
          Tentar novamente
        </Button>
      </div>
    );
  return (
    <Context.Provider
      value={{ user, setUser, config, setConfig, notify: setToast, enterDemo }}
    >
      <a className="skip-link" href="#main">
        Pular para o conteúdo
      </a>
      <Routes>
        <Route path="/" element={<Landing />} />
        {["login", "cadastro", "recuperar", "redefinir", "verificar"].map(
          (p) => (
            <Route key={p} path={"/" + p} element={<Auth mode={p} />} />
          ),
        )}
        <Route
          path="/app/*"
          element={user ? <Dashboard /> : <Navigate to="/login" replace />}
        />
        <Route path="/privacidade" element={<Legal privacy />} />
        <Route path="/termos" element={<Legal />} />
        <Route
          path="*"
          element={
            <div className="empty">
              <h1>Essa página saiu da vitrine.</h1>
              <Button to="/">Voltar ao início</Button>
            </div>
          }
        />
      </Routes>
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
          <button aria-label="Fechar aviso" onClick={() => setToast("")}>
            <X size={16} />
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
function Auth({ mode }) {
  const { user, setUser, config, enterDemo } = useApp();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState("");
  useEffect(() => {
    setError("");
    setSuccess("");
  }, [mode]);
  if (user && ["login", "cadastro"].includes(mode))
    return <Navigate to="/app" replace />;
  const signup = mode === "cadastro",
    forgot = mode === "recuperar",
    reset = mode === "redefinir",
    verify = mode === "verificar";
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const result = await api(
        "/auth/" +
          (signup
            ? "register"
            : forgot
              ? "forgot"
              : reset
                ? "reset"
                : verify
                  ? "verify"
                  : "login"),
        {
          method: "POST",
          body: verify
            ? {
                token: new URLSearchParams(window.location.search).get("token"),
              }
            : reset
              ? {
                  password: f.password,
                  token: new URLSearchParams(window.location.search).get(
                    "token",
                  ),
                }
              : f,
        },
      );
      if (result.user) {
        setUser(result.user);
        localStorage.removeItem("vitrine-demo-session");
      } else setSuccess(result.message);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page" id="main">
      <div className="auth-aside">
        <Logo light />
        <div>
          <p className="eyebrow light">A SUA IDEIA MERECE APARECER</p>
          <h2>
            Pequenos negócios.
            <br />
            Grandes <em>possibilidades.</em>
          </h2>
          <p>
            Sua campanha de Natal começa com um produto e um pouco de carinho. O
            resto, a gente simplifica.
          </p>
        </div>
        <img
          src="/assets/christmas-gifts.png"
          alt="Presentes com laços de Natal"
        />
        <small>Artes, mensagens e organização em um só lugar.</small>
      </div>
      <div className="auth-content">
        <Link className="text-link back" to="/">
          ← Voltar ao início
        </Link>
        <div className="auth-form">
          <span className="small-icon">
            <Gift />
          </span>
          <p className="eyebrow">SEU PRÓXIMO PASSO</p>
          <h1>
            {verify
              ? "Confirme seu e-mail."
              : signup
                ? "Vamos abrir sua vitrine?"
                : forgot
                  ? "Esqueceu sua senha?"
                  : reset
                    ? "Uma senha nova."
                    : "Bom ter você de volta."}
          </h1>
          {config.demoMode && (
            <Button className="secondary" onClick={enterDemo}>
              Entrar na demonstração completa
            </Button>
          )}
          <p>
            {config.demoMode
              ? "Esta é uma prévia para explorar o sistema. Suas campanhas e seu calendário ficam salvos neste navegador. O cadastro real será liberado quando o banco de dados estiver conectado."
              : verify
              ? "Entre na conta em que você solicitou o link e confirme seu e-mail para receber seus pacotes com segurança."
              : signup
                ? "Crie sua conta grátis e experimente 3 modelos de arte."
                : forgot
                  ? "Enviaremos um link para você recuperar o acesso."
                  : reset
                    ? "Use pelo menos 12 caracteres para proteger sua conta."
                    : "Entre para continuar de onde parou."}
          </p>
          {config.demoMode ? null : success ? (
            <div className="notice success" role="status">
              {success}
              <Link to="/login">Ir para o login →</Link>
            </div>
          ) : (
            <form onSubmit={submit} key={mode}>
              {signup && (
                <label>
                  Seu nome
                  <input
                    name="name"
                    autoComplete="name"
                    maxLength={120}
                    required
                    placeholder="Como podemos te chamar?"
                  />
                </label>
              )}
              {!reset && !verify && (
                <label>
                  E-mail
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    placeholder="voce@exemplo.com"
                  />
                </label>
              )}
              {!forgot && !verify && (
                <label>
                  {reset ? "Nova senha" : "Senha"}
                  <input
                    name="password"
                    type="password"
                    autoComplete={
                      signup || reset ? "new-password" : "current-password"
                    }
                    minLength={signup || reset ? 12 : 1}
                    maxLength={128}
                    required
                    placeholder={
                      signup || reset ? "Pelo menos 12 caracteres" : "Sua senha"
                    }
                  />
                </label>
              )}
              {mode === "login" && (
                <Link className="forgot-link" to="/recuperar">
                  Esqueci minha senha
                </Link>
              )}
              {signup && (
                <label className="checkbox">
                  <input type="checkbox" required />{" "}
                  <span>
                    Li e aceito os <Link to="/termos">termos</Link> e a{" "}
                    <Link to="/privacidade">política de privacidade</Link>.
                  </span>
                </label>
              )}
              {error && (
                <div className="notice error" role="alert">
                  {error}
                </div>
              )}
              <Button disabled={busy}>
                {busy ? <LoaderCircle className="spin" size={18} /> : null}
                {verify
                  ? "Confirmar meu e-mail"
                  : signup
                    ? "Criar minha conta grátis"
                    : forgot
                      ? "Enviar link de recuperação"
                      : reset
                        ? "Salvar nova senha"
                        : "Entrar na minha vitrine"}
                <ArrowUpRight size={18} />
              </Button>
              {forgot && !config.mailConfigured && (
                <small className="muted">
                  O envio de e-mails será disponibilizado quando o suporte
                  ativar o serviço.
                </small>
              )}
            </form>
          )}
          {!config.demoMode && <p className="auth-switch">
            {signup ? "Já tem uma conta?" : "Ainda não tem conta?"}{" "}
            <Link to={signup ? "/login" : "/cadastro"}>
              {signup ? "Entrar" : "Criar conta grátis"}
            </Link>
          </p>}
          <div className="trust-line">
            <Check size={14} /> Sem cartão para experimentar
          </div>
        </div>
        <small className="auth-footer">
          Vitrine de Natal · Feito para quem empreende.
        </small>
      </div>
    </main>
  );
}
function Legal({ privacy }) {
  const { config } = useApp();
  return (
    <>
      <header className="simple-header">
        <Logo />
        <Button to="/" className="secondary">
          Voltar ao início
        </Button>
      </header>
      <main className="legal shell" id="main">
        <p className="eyebrow">TRANSPARÊNCIA</p>
        <h1>
          {privacy ? "Sua privacidade importa." : "Termos de uso e compra."}
        </h1>
        <p>Versão de 12 de dezembro de 2026.</p>
        {privacy ? (
          <>
            <h2>Dados que usamos</h2>
            <p>
              Armazenamos nome, e-mail, senha protegida por hash, sessões,
              campanhas, escolhas do calendário e registros de acesso e compra.
              Usamos esses dados para entregar o serviço, proteger a conta e
              cumprir obrigações legais. Não há pixels de anúncios ou análise
              comportamental neste aplicativo.
            </p>
            <h2>Inteligência artificial e pagamentos</h2>
            <p>
              Quando você pede uma adaptação com IA, o nome da loja, produto,
              preço, tom e objetivo são enviados ao Google Gemini, que pode
              processá-los fora do Brasil conforme suas condições. Não inclua
              dados pessoais de clientes. As compras são processadas pela
              Kiwify, em ambiente próprio; não recebemos dados de cartão. As
              fontes são servidas pelo próprio aplicativo.
            </p>
            <h2>Cookies e retenção</h2>
            <p>
              Usamos cookies essenciais de sessão e proteção contra requisições
              indevidas. Sessões expiram em 7 dias. Dados da conta permanecem
              enquanto a conta estiver ativa. Registros de compra e auditoria
              podem ser mantidos pelo prazo necessário para obrigações legais e
              prevenção de fraude. Excluir a conta remove campanhas e
              preferências; não apaga registros financeiros de retenção
              obrigatória.
            </p>
            <h2>Seus direitos</h2>
            <p>
              Você pode exportar seus dados, alterar a senha e excluir sua conta
              em Minha conta. Para solicitar correção, informações sobre
              retenção ou exercer outros direitos previstos na LGPD, use o
              suporte abaixo.
            </p>
          </>
        ) : (
          <>
            <h2>O que você recebe</h2>
            <p>
              Essencial: 12 modelos de artes, mensagens, calendário, calculadora
              e campanhas salvas. Completo: 36 variações e até 20 adaptações de
              texto por dia com IA, quando a integração estiver ativa. O acesso
              dura 12 meses após a confirmação do pagamento, sem renovação
              automática. Artes exportadas podem continuar sendo usadas no seu
              próprio negócio.
            </p>
            <h2>Compra e acesso</h2>
            <p>
              O pagamento ocorre na Kiwify. Use no checkout o mesmo e-mail da
              sua conta para que o acesso seja liberado automaticamente, após
              confirmar a propriedade do e-mail após a confirmação. Reembolso ou
              contestação revogam o acesso daquele pedido. Você pode exercer o
              direito de arrependimento em até 7 dias da compra pelos canais da
              Kiwify ou do vendedor.
            </p>
            <h2>Uso responsável e limitações</h2>
            <p>
              Não há garantia de vendas, faturamento ou retorno financeiro. Você
              deve revisar textos e confirmar preços, estoque, direitos sobre
              imagens e prazos antes de publicar. A calculadora fornece uma
              estimativa, não orientação contábil. Não envie mensagens não
              solicitadas e respeite os pedidos para encerrar contato. A IA pode
              cometer erros ou ficar temporariamente indisponível; os modelos
              continuam funcionando.
            </p>
            <h2>Licença</h2>
            <p>
              Você pode editar e publicar as artes no seu próprio negócio. Não
              pode revender o sistema ou os modelos como um pacote concorrente,
              compartilhar credenciais nem usar o serviço para conteúdo ilegal.
            </p>
          </>
        )}
        <h2>Responsável e contato</h2>
        {config.sellerName ? (
          <p>
            {config.sellerName} · {config.sellerDocument}
          </p>
        ) : (
          <p>
            Operação em preparação. Os dados do vendedor serão exibidos aqui
            antes da abertura das compras.
          </p>
        )}
        {config.supportEmail ? (
          <p>
            <a href={"mailto:" + config.supportEmail}>{config.supportEmail}</a>
          </p>
        ) : (
          <p>
            O canal de suporte será informado antes da abertura das compras.
          </p>
        )}
        <Link to={privacy ? "/termos" : "/privacidade"}>
          {privacy
            ? "Consultar termos de uso"
            : "Consultar política de privacidade"}{" "}
          →
        </Link>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
