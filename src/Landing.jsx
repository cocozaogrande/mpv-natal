import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Check,
  Gift,
  Sparkles,
  Image,
  MessageCircle,
  CalendarDays,
  ShieldCheck,
  Download,
  Menu,
  X,
  Plus,
  Minus,
  MousePointer2,
  Clock,
  Coins,
  LayoutGrid,
} from "lucide-react";
import { Logo, Button, useApp } from "./main";
const messages = {
  acolhedor:
    "Oi! Separei uma ideia de presente com carinho: nosso kit de autocuidado por R$ 59,90. Quer que eu te mostre os detalhes? 🎁",
  direto:
    "Procurando um presente? Kit de autocuidado por R$ 59,90. Me chame para conferir as opções e a disponibilidade.",
  elegante:
    "Um convite para presentear com cuidado. Conheça nosso kit de autocuidado por R$ 59,90. Será um prazer ajudar na sua escolha.",
};
export function Pricing({ onBuy }) {
  const { config } = useApp();
  return (
    <div className="pricing-grid">
      {config.plans.map((p, i) => (
        <article className={"price-card " + (i ? "featured" : "")} key={p.id}>
          {i > 0 && <span className="recommended">MAIS POSSIBILIDADES</span>}
          <span className="small-icon">{i ? <Sparkles /> : <Gift />}</span>
          <h3>{p.name}</h3>
          <p>{p.description}</p>
          <div className="price">
            <sup>R$</sup>
            {p.price}
            <span>
              ,00<small>pagamento único</small>
            </span>
          </div>
          <ul>
            {p.features.map((f) => (
              <li key={f}>
                <Check size={16} />
                {f}
              </li>
            ))}
          </ul>
          {onBuy ? (
            <Button
              onClick={() => onBuy(p.id)}
              className={i ? "" : "secondary"}
            >
              {p.available ? "Escolher " + p.name : "Ver disponibilidade"}
              <ArrowUpRight size={18} />
            </Button>
          ) : (
            <Button
              to={"/cadastro?plano=" + p.id}
              className={i ? "" : "secondary"}
            >
              Quero o {p.name}
              <ArrowUpRight size={18} />
            </Button>
          )}
          <small>12 meses de acesso · sem mensalidade</small>
        </article>
      ))}
    </div>
  );
}
export default function Landing() {
  const { user, config } = useApp();
  const [menu, setMenu] = useState(false),
    [tone, setTone] = useState("acolhedor"),
    [faq, setFaq] = useState(0),
    [progress, setProgress] = useState(0);
  const root = useRef();
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max ? window.scrollY / max : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(
      (items) =>
        items.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    root.current.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);
  const questions = [
    [
      "Preciso saber fazer design?",
      "Não. Escolha um modelo, preencha nome da loja, produto e preço e baixe a arte em PNG. Os modelos já têm cores, composição e tipografia definidas.",
    ],
    [
      "Funciona para o meu tipo de negócio?",
      "Foi pensado para lojas de presentes, roupas, acessórios, cosméticos, decoração e pequenos negócios que vendem produtos. Você pode testar três modelos gratuitamente antes de comprar.",
    ],
    [
      "Preciso pagar uma mensalidade?",
      "Não. O pagamento é único e dá acesso ao sistema por 12 meses. As artes que você baixar continuam com você, mesmo depois desse período.",
    ],
    [
      "A inteligência artificial já está disponível? ",
      config.aiConfigured
        ? "A integração está configurada para o pacote Completo, com até 20 adaptações por dia. A disponibilidade depende do provedor; em caso de falha, os modelos de texto continuam disponíveis."
        : "A ativação da IA está em preparação. As artes, mensagens prontas, calendário e calculadora funcionam agora sem ela. O status também aparece no seu painel.",
    ],
    [
      "Como recebo meu acesso depois da compra?",
      "Crie sua conta e use o mesmo e-mail no checkout da Kiwify. A confirmação do pagamento libera o pacote no seu painel. Não é necessário enviar comprovante quando a integração está ativa.",
    ],
    [
      "E se não for para mim?",
      "Você pode testar a amostra gratuita antes de comprar. Depois da compra, pode solicitar arrependimento em até 7 dias pelos canais da Kiwify ou pelo suporte do vendedor.",
    ],
  ];
  return (
    <div ref={root}>
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div className="announcement">
        UMA BOA IDEIA MERECE UMA VITRINE BONITA <span>✦</span> EDIÇÃO NATAL
      </div>
      <header className="topbar shell">
        <Logo />
        <nav aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#por-dentro">O que vem no kit</a>
          <a href="#planos">Pacotes</a>
        </nav>
        <div className="nav-actions">
          <Link className="login-link" to={user ? "/app" : "/login"}>
            {user ? "Meu painel" : "Entrar"}
          </Link>
          <Button to="/cadastro" className="small">
            Começar grátis
            <ArrowUpRight size={16} />
          </Button>
        </div>
        <button
          className="menu-toggle"
          aria-label={menu ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>
      {menu && (
        <nav className="mobile-menu" aria-label="Navegação móvel">
          {[
            ["#como-funciona", "Como funciona"],
            ["#por-dentro", "O que vem no kit"],
            ["#planos", "Pacotes"],
          ].map(([href, t]) => (
            <a key={href} href={href} onClick={() => setMenu(false)}>
              {t}
            </a>
          ))}
          <Link to="/login">Entrar</Link>
          <Link to="/cadastro">Criar conta grátis</Link>
        </nav>
      )}
      <main id="main">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" /> SEU NATAL, PRONTO PARA ACONTECER
            </p>
            <h1>
              <span className="word w1">Sua próxima</span>
              <br />
              <span className="word w2">venda começa</span>
              <br />
              <span className="word w3">com uma boa</span>
              <br />
              <em className="word w4">vitrine.</em>
              <span className="hero-star" aria-hidden="true">
                ✳︎
              </span>
            </h1>
            <p className="hero-lead">
              Seu produto já tem valor. Agora, dê a ele uma campanha à altura:{" "}
              <strong>
                artes bonitas, mensagens prontas e um plano para o Natal.
              </strong>
            </p>
            <div className="hero-actions">
              <Button to="/cadastro">
                Montar minha vitrine
                <ArrowUpRight size={19} />
              </Button>
              <a className="text-link" href="#por-dentro">
                Dar uma olhada
                <ArrowDown size={16} />
              </a>
            </div>
            <div className="hero-micro">
              <span>
                <Check size={14} /> Teste grátis
              </span>
              <span>
                <Check size={14} /> Sem cartão
              </span>
              <span>
                <Check size={14} /> Pacotes a partir de R$ 27
              </span>
            </div>
          </div>
          <div className="hero-stage">
            <div className="stage-dots" />
            <span className="stage-label">
              DA SUA LOJA PARA O NATAL DE ALGUÉM.
            </span>
            <div className="sample-post">
              <div className="sample-post-top">
                <span>ATELIÊ AURORA</span>
                <span>✳︎</span>
              </div>
              <h2>
                O carinho
                <br />
                vem em forma
                <br />
                de <em>presente.</em>
              </h2>
              <img
                src="/assets/christmas-gifts.png"
                fetchPriority="high"
                alt="Composição natalina com caixas de presente e laços vinho"
              />
              <div className="sample-post-bottom">
                <span>ESCOLHA COM CARINHO.</span>
                <ArrowUpRight size={20} />
              </div>
            </div>
            <div className="floating-label ready">
              <span className="check-circle">
                <Check size={16} />
              </span>
              <div>
                <strong>Pronto para encantar.</strong>
                <small>Sua arte, com a sua marca.</small>
              </div>
            </div>
            <div className="floating-label format">
              <Image size={18} />
              <span>Feed + Stories</span>
              <Check size={14} />
            </div>
            <div className="floating-message">
              <div>
                <span className="whatsapp-icon">
                  <MessageCircle size={19} />
                </span>
                <strong>Uma conversa pode começar assim</strong>
              </div>
              <p>
                Oi! Separei uma ideia de presente que é a sua cara. Quer dar uma
                olhada? 🎁
              </p>
              <span>
                Exemplo de mensagem <Check size={13} />
              </span>
            </div>
            <div className="stage-bottom">
              <span>01 / ARTE + MENSAGEM</span>
              <span className="mini-pills">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        </section>
        <div className="ticker">
          <div className="ticker-track">
            {Array.from({ length: 2 }, (_, i) => (
              <div key={i} aria-hidden={i === 1}>
                {[
                  "MENOS TELA EM BRANCO",
                  "MAIS IDEIAS NA RUA",
                  "SEU JEITO DE VENDER",
                  "NATAL COM PERSONALIDADE",
                ].map((t) => (
                  <React.Fragment key={t}>
                    <span>{t}</span>
                    <span className="ticker-star">✳︎</span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
        <section className="section shell" id="beneficios">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow">
                VOCÊ CUIDA DO NEGÓCIO. A GENTE SIMPLIFICA O RESTO.
              </p>
              <h2>
                Dezembro já é corrido.
                <br />
                Sua divulgação <em>não precisa ser.</em>
              </h2>
            </div>
            <p>
              Entre atender, embalar e entregar, a campanha fica para depois.
              Tire suas boas ideias do rascunho.
            </p>
          </div>
          <div className="benefit-grid">
            {[
              [
                Image,
                "A arte que faltava.",
                "Modelos com composição pronta. Você coloca sua loja, seu produto e seu preço.",
                "01",
              ],
              [
                MessageCircle,
                "As palavras certas.",
                "Mensagens para apresentar, retomar conversas e ajudar alguém a escolher.",
                "02",
              ],
              [
                CalendarDays,
                "Um próximo passo claro.",
                "Um calendário do dia 12 ao 24, com pequenas ações que cabem na sua rotina.",
                "03",
              ],
            ].map(([Icon, title, text, n]) => (
              <article className="benefit-card reveal" key={title}>
                <div>
                  <span className="small-icon">
                    <Icon />
                  </span>
                  <span className="card-number">{n}</span>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="card-bottom">
                  FEITO PARA FACILITAR <ArrowUpRight size={16} />
                </span>
              </article>
            ))}
          </div>
        </section>
        <section className="how-section" id="como-funciona">
          <div className="shell section">
            <div className="center-heading reveal">
              <p className="eyebrow">
                DO “POR ONDE COMEÇO?” AO “JÁ PUBLIQUEI”.
              </p>
              <h2>
                Uma boa campanha.
                <br />
                <em>Três passos simples.</em>
              </h2>
            </div>
            <div className="steps">
              {[
                [
                  "01",
                  "Conte o que você vende",
                  "Nome da loja, produto e preço. Só o que importa para começar.",
                ],
                [
                  "02",
                  "Dê o seu toque",
                  "Escolha a arte e o tom da mensagem. Ajuste até ficar com a sua cara.",
                ],
                [
                  "03",
                  "Baixe. Compartilhe. Apareça.",
                  "Exporte a arte e copie o texto. Publique nos seus canais e comece a conversa.",
                ],
              ].map(([n, t, d]) => (
                <article className="reveal" key={n}>
                  <span className="step-number">{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
            <div className="center">
              <Button to="/cadastro" className="secondary">
                Quero experimentar
                <ArrowUpRight size={18} />
              </Button>
            </div>
          </div>
        </section>
        <section className="section shell" id="por-dentro">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow">
                UM PEQUENO ESTÚDIO. MUITAS POSSIBILIDADES.
              </p>
              <h2>
                Um lugar para criar.
                <br />
                <em>Mais tempo para vender.</em>
              </h2>
            </div>
            <p>
              Artes, textos, calendário e margem. Tudo junto, sem ficar pulando
              de ferramenta em ferramenta.
            </p>
          </div>
          <div className="product-window reveal">
            <div className="window-top">
              <div>
                <i />
                <i />
                <i />
              </div>
              <span>vitrinedenatal / minha campanha</span>
              <span className="demo-tag">DEMONSTRAÇÃO</span>
            </div>
            <div className="product-inner">
              <aside>
                <div className="mini-brand">
                  <Gift size={20} /> vitrine
                </div>
                <span className="active">
                  <LayoutGrid size={16} /> Minha vitrine
                </span>
                <span>
                  <Image size={16} /> Estúdio de artes
                </span>
                <span>
                  <Sparkles size={16} /> Assistente de textos
                </span>
                <span>
                  <CalendarDays size={16} /> Meu calendário
                </span>
                <div className="mini-plan">
                  Seu Natal começa aqui.
                  <br />
                  <b>Um passo de cada vez ✦</b>
                </div>
              </aside>
              <div className="mock-content">
                <div className="mock-heading">
                  <div>
                    <small>SUA CAMPANHA, DO SEU JEITO</small>
                    <h3>Vamos colocar sua ideia na rua?</h3>
                  </div>
                  <span className="mock-avatar">AA</span>
                </div>
                <div className="mock-stats">
                  <div>
                    <span>Artes no Completo</span>
                    <strong>
                      <Counter value={36} />
                      <small>variações para escolher</small>
                    </strong>
                  </div>
                  <div>
                    <span>Seu próximo passo</span>
                    <strong>
                      01<small>escolher a oferta</small>
                    </strong>
                  </div>
                  <div>
                    <span>Investimento inicial</span>
                    <strong>
                      R$ 27<small>pagamento único</small>
                    </strong>
                  </div>
                </div>
                <div className="mini-gallery">
                  <div className="mini-art red">
                    <small>ATELIÊ AURORA</small>
                    <h4>
                      Presenteie
                      <br />
                      com <em>carinho.</em>
                    </h4>
                    <img
                      src="/assets/christmas-gifts.png"
                      alt="Exemplo de arte natalina vermelha"
                      loading="lazy"
                    />
                  </div>
                  <div className="mini-art green">
                    <small>SELEÇÃO DE NATAL</small>
                    <span className="big-star">✳︎</span>
                    <h4>
                      Pequenos gestos.
                      <br />
                      Grandes <em>sorrisos.</em>
                    </h4>
                    <small>ENCONTRE O SEU PRESENTE.</small>
                  </div>
                  <div className="mini-art cream">
                    <small>UM NATAL COM SIGNIFICADO</small>
                    <img
                      src="/assets/ribbon.png"
                      alt="Laço de cetim vinho"
                      loading="lazy"
                    />
                    <h4>
                      Feito para
                      <br />
                      <em>encantar.</em>
                    </h4>
                  </div>
                </div>
                <Link className="mock-link" to="/cadastro">
                  Criar minha primeira arte <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className="communication shell section">
          <div className="reveal">
            <p className="eyebrow">BONITA POR FORA. HUMANA NA CONVERSA.</p>
            <h2>
              Sua marca tem voz.
              <br />
              <em>A mensagem também.</em>
            </h2>
            <p>
              Escolha o tom e veja a diferença. Comece com os modelos prontos e,
              no Completo, use a IA para adaptar o texto ao seu produto quando
              ela estiver ativa.
            </p>
            <div className="tone-tabs" aria-label="Tom da mensagem">
              {Object.keys(messages).map((t) => (
                <button
                  aria-pressed={tone === t}
                  className={tone === t ? "active" : ""}
                  onClick={() => setTone(t)}
                  key={t}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
            <div className="ai-note">
              <Sparkles size={17} />
              <span>
                A IA ajuda com as palavras.
                <br />
                Você confere os detalhes e decide o que enviar.
              </span>
            </div>
          </div>
          <div className="chat-demo reveal">
            <div className="chat-header">
              <span className="chat-avatar">AA</span>
              <div>
                <strong>Ateliê Aurora</strong>
                <small>Exemplo de conversa · loja fictícia</small>
              </div>
              <MessageCircle size={20} />
            </div>
            <div className="chat-body">
              <span className="chat-date">UMA BOA CONVERSA COMEÇA ASSIM</span>
              <div className="chat-bubble" key={tone}>
                <p>{messages[tone]}</p>
                <small>
                  10:24 <Check size={12} />
                  <Check size={12} />
                </small>
              </div>
              <div className="chat-incoming">
                Que lindo! Me mostra? ✨<small>Resposta ilustrativa</small>
              </div>
            </div>
            <div className="chat-bottom">
              <ShieldCheck size={15} /> Envie apenas para quem autorizou o
              contato.
            </div>
          </div>
        </section>
        <section className="context-section">
          <div className="shell context-grid">
            <div className="reveal">
              <p className="eyebrow light">TEM UM NATAL ACONTECENDO LÁ FORA.</p>
              <h2>
                Faça sua loja
                <br />
                fazer parte <em>dele.</em>
              </h2>
              <p>
                Quem procura um presente precisa descobrir o que você tem. Uma
                comunicação clara ajuda essa escolha a começar.
              </p>
              <a
                href="https://cndl.org.br/varejosa/instagram-influencia-as-compras-de-natal-mas-aplicativos-e-sites-concentram-as-transacoes/"
                target="_blank"
                rel="noreferrer"
              >
                Leia o levantamento da CNDL/SPC Brasil{" "}
                <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="context-note reveal">
              <span className="quote-mark">“</span>
              <h3>
                Instagram influencia as compras de Natal, mas aplicativos e
                sites concentram as transações.
              </h3>
              <span>CNDL / SPC BRASIL · PESQUISA DE NATAL 2026</span>
              <div className="context-rule" />
              <p>
                A oportunidade está em aparecer com clareza. O kit organiza a
                divulgação; os resultados dependem da sua oferta, público e
                execução.
              </p>
            </div>
          </div>
        </section>
        <section className="section shell comparison">
          <div className="center-heading reveal">
            <p className="eyebrow">MAIS LEVEZA NA SUA ROTINA</p>
            <h2>
              Menos improviso.
              <br />
              <em>Mais coisa pronta.</em>
            </h2>
          </div>
          <div className="comparison-table reveal">
            <div className="comparison-row head">
              <span>NA HORA DE DIVULGAR</span>
              <span>Fazendo tudo do zero</span>
              <span>
                <Gift size={18} /> Com a Vitrine
              </span>
            </div>
            {[
              [
                "A arte",
                "Escolher cores, fontes e composição",
                "Modelo pronto para personalizar",
              ],
              [
                "O texto",
                "Pensar em cada mensagem",
                "Modelos em três tons de voz",
              ],
              ["O preço", "Decidir no improviso", "Simular custos e margem"],
              [
                "A organização",
                "Lembrar de tudo",
                "Calendário com ações práticas",
              ],
            ].map(([a, b, c]) => (
              <div className="comparison-row" key={a}>
                <strong>{a}</strong>
                <span>{b}</span>
                <span>
                  <Check size={16} />
                  {c}
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="section pricing-section" id="planos">
          <div className="shell">
            <div className="center-heading reveal">
              <p className="eyebrow">
                UM INVESTIMENTO PEQUENO. UMA VITRINE BEM CUIDADA.
              </p>
              <h2>
                Escolha seu pacote.
                <br />
                <em>Coloque o Natal para rodar.</em>
              </h2>
              <p>
                Comece com a amostra grátis. Escolha um pacote quando fizer
                sentido.
              </p>
            </div>
            <Pricing />
            <p className="pricing-note">
              * A IA do Completo depende da ativação e disponibilidade da
              integração.{" "}
              {config.aiConfigured
                ? "Integração configurada."
                : "Ativação em preparação."}
              <br />
              Pagamento pela Kiwify · 7 dias para solicitar arrependimento · Sem
              promessa de resultado financeiro.
            </p>
          </div>
        </section>
        <section className="section shell faq-section" id="duvidas">
          <div className="reveal">
            <p className="eyebrow">ANTES DE COMEÇAR</p>
            <h2>
              Ficou alguma
              <br />
              <em>dúvida?</em>
            </h2>
            <p>
              A gente gosta de deixar
              <br />
              tudo às claras.
            </p>
            <img
              className="faq-ribbon"
              src="/assets/ribbon.png"
              alt=""
              loading="lazy"
            />
          </div>
          <div className="faq-list">
            {questions.map(([q, a], i) => (
              <div className={"faq-item " + (faq === i ? "open" : "")} key={q}>
                <h3>
                  <button
                    aria-expanded={faq === i}
                    aria-controls={"faq-" + i}
                    onClick={() => setFaq(faq === i ? -1 : i)}
                  >
                    {q}
                    {faq === i ? <Minus size={19} /> : <Plus size={19} />}
                  </button>
                </h3>
                <div id={"faq-" + i} hidden={faq !== i}>
                  <p>{a}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="final-cta shell">
          <div>
            <p className="eyebrow light">
              O MELHOR MOMENTO PARA APARECER É AGORA.
            </p>
            <h2>
              Seu produto merece
              <br />
              uma boa <em>vitrine.</em>
            </h2>
            <Button to="/cadastro" className="cream-btn">
              Criar minha conta grátis
              <ArrowUpRight size={19} />
            </Button>
          </div>
          <img src="/assets/ribbon.png" alt="" loading="lazy" />
          <span className="cta-stamp">
            FEITO PARA
            <br />
            <b>
              pequenos
              <br />
              negócios.
            </b>
            <span>COM GRANDES IDEIAS</span>
          </span>
        </section>
      </main>
      <footer className="footer shell">
        <div>
          <Logo />
          <p>
            Pequenos negócios. Boas ideias.
            <br />
            Um Natal cheio de possibilidades.
          </p>
        </div>
        <div>
          <strong>Explore</strong>
          <a href="#como-funciona">Como funciona</a>
          <a href="#planos">Pacotes</a>
          <Link to="/login">Minha conta</Link>
        </div>
        <div>
          <strong>Transparência</strong>
          <Link to="/termos">Termos de uso</Link>
          <Link to="/privacidade">Privacidade</Link>
          {config.supportEmail && (
            <a href={"mailto:" + config.supportEmail}>Fale com a gente</a>
          )}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Vitrine de Natal.</span>
          <span>Feito com intenção. Para quem faz acontecer. ✦</span>
        </div>
      </footer>
    </div>
  );
}
function Counter({ value }) {
  const ref = useRef(),
    [n, setN] = useState(value);
  useEffect(() => {
    let frame;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        return setN(value);
      setN(0);
      const start = performance.now();
      const step = (t) => {
        const p = Math.min((t - start) / 900, 1);
        setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);
  return <span ref={ref}>{n}</span>;
}
