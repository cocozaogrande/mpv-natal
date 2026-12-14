import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  Check,
  Gift,
  Sparkles,
  CalendarDays,
  ShoppingBasket,
  BookOpen,
  Menu,
  X,
  Plus,
  Minus,
  Clock3,
  ChefHat,
  Heart,
  ShieldCheck,
} from "lucide-react";
import { Logo, useApp } from "./main";

export function Pricing() {
  const { config } = useApp();
  const plans = config.plans || [];
  const checkouts = {
    essencial: import.meta.env.VITE_KIWIFY_ESSENCIAL_URL,
    completo: import.meta.env.VITE_KIWIFY_COMPLETO_URL,
  };
  if (!plans.length) return null;
  return (
    <div className="pricing-grid">
      {plans.map((plan, index) => (
        <article className={"price-card reveal " + (index === plans.length - 1 ? "featured" : "")} key={plan.id}>
          {index === plans.length - 1 && <span className="recommended">MAIS COMPLETO</span>}
          <span className="small-icon"><Sparkles /></span>
          <h3>{plan.name}</h3>
          <p>{plan.description}</p>
          <div className="price">
            <sup>R$</sup>{Math.floor(plan.price)}<span>,{Math.round((plan.price % 1) * 100).toString().padStart(2, "0")}<small>pagamento único</small></span>
          </div>
          <ul>
            {plan.features.map((item) => <li key={item}><Check size={16} />{item}</li>)}
          </ul>
          {checkouts[plan.id]?.startsWith("https://pay.kiwify.com.br/") ? (
            <a className="btn checkout-button" href={checkouts[plan.id]} rel="noopener noreferrer">
              Comprar {plan.name} na Kiwify <ArrowUpRight size={18} />
            </a>
          ) : (
            <button className="btn checkout-button" disabled>Checkout em preparação</button>
          )}
          <small>12 meses de acesso · sem mensalidade</small>
        </article>
      ))}
    </div>
  );
}

const showcases = [
  [
    "01",
    "Entradas",
    "Para começar a noite bem",
    "Bruschetta, patês, canapés e mais",
  ],
  [
    "02",
    "Pratos principais",
    "O centro da sua mesa",
    "Do peru clássico à lasanha vegetariana",
  ],
  [
    "03",
    "Acompanhamentos",
    "Os detalhes que fazem a ceia",
    "Farofas, saladas, arrozes e gratinados",
  ],
  [
    "04",
    "Doces e bebidas",
    "Um final para lembrar",
    "Rabanada, pavê, ponche e mais",
  ],
];
const faqItems = [
  [
    "As 500 receitas estão mesmo completas?",
    "Sim. São 500 receitas com ingredientes e preparo em etapas, distribuídas entre entradas, pratos principais, acompanhamentos, sobremesas e bebidas. Tempo e rendimento aparecem quando informados na receita.",
  ],
  [
    "Preciso ser experiente na cozinha?",
    "Não. O passo a passo foi escrito para ser direto. Comece por receitas simples, leia tudo antes de preparar e use o assistente para tirar dúvidas quando a IA estiver ativa no seu pacote.",
  ],
  [
    "A IA altera as receitas?",
    "Ela pode sugerir substituições, porções e organização do preparo. Confira as sugestões, sobretudo em caso de alergia ou restrição alimentar. A receita original permanece disponível.",
  ],
  [
    "A IA já está disponível?",
    "Sim. A assistente fica disponível junto com as receitas para ajudar com substituições, porções e organização do preparo.",
  ],
  [
    "É uma assinatura?",
    "Não. O pagamento é único e o acesso ao sistema dura 12 meses, sem renovação automática.",
  ],
  [
    "Como recebo o acesso?",
    "Escolha um dos dois planos e finalize o pagamento na Kiwify. As instruções de entrega aparecem no checkout e na confirmação da compra.",
  ],
  [
    "E se eu mudar de ideia?",
    "Você pode solicitar o direito de arrependimento em até 7 dias da compra pelo canal de suporte informado no checkout.",
  ],
];

export default function Landing() {
  const { config } = useApp();
  const [menu, setMenu] = useState(false),
    [faq, setFaq] = useState(0),
    [progress, setProgress] = useState(0);
  const root = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max ? window.scrollY / max : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.08 },
    );
    root.current
      ?.querySelectorAll(".reveal")
      .forEach((element) => observer.observe(element));
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={root}>
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress})` }}
      />
      <div className="announcement">
        500 RECEITAS PARA UM NATAL COM MAIS SABOR <span>✦</span> EDIÇÃO DE NATAL
      </div>
      <header className="topbar shell">
        <Logo />
        <nav aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#para-quem-e">Para quem é</a>
          <a href="#incluso">O que está incluso</a>
          <a href="#oferta">Oferta</a>
          <a href="#duvidas">FAQ</a>
        </nav>
        <div className="nav-actions">
          <a className="login-link" href="#oferta">Ver planos</a>
          <a className="btn small" href="#oferta">Escolher meu plano <ArrowUpRight size={16} /></a>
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
            ["#para-quem-e", "Para quem é"],
            ["#incluso", "O que está incluso"],
            ["#oferta", "Oferta"],
            ["#duvidas", "FAQ"],
          ].map(([href, title]) => (
            <a href={href} key={href} onClick={() => setMenu(false)}>
              {title}
            </a>
          ))}
          <a href="#oferta" onClick={() => setMenu(false)}>Escolher meu plano</a>
        </nav>
      )}
      <main id="main">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="status-dot" /> A SUA CEIA COMEÇA AQUI
            </p>
            <h1>
              <span className="word w1">Uma mesa</span>
              <br />
              <span className="word w2">cheia de</span>
              <br />
              <span className="word w3">momentos</span>
              <br />
              <em className="word w4">gostosos.</em>
              <span className="hero-star" aria-hidden="true">
                ✳︎
              </span>
            </h1>
            <p className="hero-lead">
              Do primeiro petisco à sobremesa:{" "}
              <strong>
                500 receitas de Natal com passo a passo completo, lista de
                compras e uma IA para ajudar quando a cozinha pedir uma ideia
                extra.
              </strong>
            </p>
            <div className="hero-actions">
              <a className="btn" href="#oferta">
                Quero planejar minha ceia <ArrowUpRight size={19} />
              </a>
              <a className="text-link" href="#incluso">
                Ver o que vem dentro <ArrowDown size={16} />
              </a>
            </div>
            <div className="hero-micro">
              <span>
                <Check size={14} /> 500 receitas para sua ceia
              </span>
              <span>
                <Check size={14} /> Pagamento pela Kiwify
              </span>
              <span>
                <Check size={14} /> A partir de R$ 24,90
              </span>
            </div>
          </div>
          <div className="hero-stage recipe-stage">
            <div className="stage-dots" />
            <span className="stage-label">MAIS SABOR. MENOS “E AGORA?”.</span>
            <div className="sample-post recipe-post">
              <div className="sample-post-top">
                <span>CEIA DE NATAL</span>
                <span>✳︎</span>
              </div>
              <h2>
                A receita para
                <br />
                ficar <em>junto.</em>
              </h2>
              <div className="hero-food">
                <img
                  src="/assets/ceia-prato.webp"
                  fetchPriority="high"
                  alt="Peru assado fatiado com batatas douradas e ervas em mesa natalina"
                />
              </div>
              <div className="sample-post-bottom">
                <span>500 IDEIAS. UMA MESA COM A SUA CARA.</span>
                <ArrowUpRight size={20} />
              </div>
            </div>
            <div className="floating-label ready">
              <span className="check-circle">
                <Check size={16} />
              </span>
              <div>
                <strong>Receita escolhida.</strong>
                <small>Ingredientes na lista.</small>
              </div>
            </div>
            <div className="floating-label format">
              <Clock3 size={18} />
              <span>Tempo e porções</span>
              <Check size={14} />
            </div>
            <div className="floating-message">
              <div>
                <span className="whatsapp-icon">
                  <Sparkles size={19} />
                </span>
                <strong>Uma ajudinha na cozinha</strong>
              </div>
              <p>“Posso trocar as nozes? Como organizo o preparo?”</p>
              <span>
                Assistente de IA no Completo <Check size={13} />
              </span>
            </div>
            <div className="stage-bottom">
              <span>01 / ESCOLHA SUA RECEITA</span>
              <span className="mini-pills">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
        </section>
        <div className="ticker landing-extra">
          <div className="ticker-track">
            {[0, 1].map((i) => (
              <div key={i} aria-hidden={i === 1}>
                {[
                  "500 RECEITAS DE VERDADE",
                  "UMA CEIA COM SEU JEITO",
                  "INGREDIENTES ORGANIZADOS",
                  "AJUDA QUANDO PRECISAR",
                ].map((text) => (
                  <React.Fragment key={text}>
                    <span>{text}</span>
                    <span className="ticker-star">✳︎</span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
        <section className="section shell audience-section" id="para-quem-e">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow">PARA QUEM É</p>
              <h2>
                Natal leve para quem quer
                <br />
                <em>estar presente.</em>
              </h2>
            </div>
            <p>Para quem recebe a família, cozinha pela primeira vez ou só quer trocar a correria por uma ceia gostosa e organizada.</p>
          </div>
          <div className="benefit-grid audience-grid">
            {[
              [ChefHat, "Quem vai receber", "Monte uma ceia completa sem esquecer o que precisa comprar."],
              [Heart, "Quem quer agradar", "Encontre opções clássicas, vegetarianas e doces para todos os gostos."],
              [Sparkles, "Quem quer ajuda", "Tenha uma IA para adaptar porções, ingredientes e ordem de preparo."],
            ].map(([Icon, title, body]) => (
              <article className="benefit-card reveal" key={title}>
                <span className="small-icon"><Icon /></span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="section shell" id="incluso">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow">O QUE ESTÁ INCLUSO</p>
              <h2>
                Menos indecisão.
                <br />
                <em>Mais tempo à mesa.</em>
              </h2>
            </div>
            <p>
              Chega de salvar receitas espalhadas e esquecer o ingrediente na
              última hora. Escolha, organize e cozinhe no seu ritmo.
            </p>
          </div>
          <div className="benefit-grid">
            {[
              [
                BookOpen,
                "500 receitas completas.",
                "Ingredientes e preparo em etapas, de entradas a bebidas. Tempo e rendimento aparecem quando informados na receita.",
                "01",
              ],
              [
                ShoppingBasket,
                "Lista de compras num lugar só.",
                "Adicione receitas e confira o que precisa comprar antes de sair de casa.",
                "02",
              ],
              [
                Sparkles,
                "Ajuda para adaptar.",
                "Pergunte sobre substituições, porções e organização à IA, quando ativada no Completo.",
                "03",
              ],
            ].map(([Icon, title, body, n]) => (
              <article className="benefit-card reveal" key={n}>
                <div>
                  <span className="small-icon">
                    <Icon />
                  </span>
                  <span className="card-number">{n}</span>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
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
              <p className="eyebrow">DO “O QUE VOU FAZER?” AO “PODE SERVIR”</p>
              <h2>
                Seu Natal em
                <br />
                <em>três passos simples.</em>
              </h2>
            </div>
            <div className="steps">
              {[
                [
                  "01",
                  "Escolha sua ceia",
                  "Busque por categoria e salve suas receitas favoritas.",
                ],
                [
                  "02",
                  "Organize as compras",
                  "Adicione os pratos à lista e marque os ingredientes que já tem.",
                ],
                [
                  "03",
                  "Cozinhe com confiança",
                  "Siga cada etapa e, no Completo, tire dúvidas com o assistente de IA.",
                ],
              ].map(([n, title, body]) => (
                <article className="reveal" key={n}>
                  <span className="step-number">{n}</span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
            <div className="center">
              <a className="btn secondary" href="#oferta">
                Conhecer as receitas <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </section>
        <section className="section shell landing-extra" id="por-dentro">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow">
                UM CARDÁPIO PARA MUITOS JEITOS DE CELEBRAR
              </p>
              <h2>
                O clássico, o diferente
                <br />e o seu <em>favorito.</em>
              </h2>
            </div>
            <p>
              Tem opção para montar a ceia inteira, complementar o que você já
              faz ou escolher só aquela sobremesa especial.
            </p>
          </div>
          <div className="recipe-showcase">
            {showcases.map(([n, category, title, body]) => (
              <article className="recipe-showcase-card reveal" key={n}>
                <span className="card-number">{n} / 04</span>
                <div
                  className={`showcase-photo showcase-${n}`}
                  role="img"
                  aria-label={`Foto ilustrativa de ${category.toLowerCase()}`}
                  style={{
                    backgroundImage: `url(/assets/recipes/category-${
                      category === "Entradas"
                        ? "00"
                        : category === "Principais"
                          ? "01"
                          : category === "Acompanhamentos"
                            ? "02"
                            : "03"
                    }.webp)`,
                  }}
                />
                <small>{category.toUpperCase()}</small>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
          <div className="recipe-count-strip">
            <span>10 entradas</span>
            <span>10 principais</span>
            <span>10 acompanhamentos</span>
            <span>15 sobremesas</span>
            <span>5 bebidas</span>
          </div>
        </section>
        <section className="section shell sample-recipe-section landing-extra">
          <div className="section-heading reveal">
            <div>
              <p className="eyebrow">VEJA COMO É POR DENTRO</p>
              <h2>
                Receita de verdade.
                <br />
                <em>Passo a passo de verdade.</em>
              </h2>
            </div>
            <p>
              Uma das cinco receitas que você pode conhecer gratuitamente. Sem
              adivinhar quantidade, tempo ou o próximo passo.
            </p>
          </div>
          <div className="sample-recipe-window reveal">
            <div
              className="sample-recipe-photo"
              role="img"
              aria-label="Bruschettas de tomate com manjericão em uma mesa natalina"
            >
              <span>PRÉVIA GRÁTIS · 01 / 500</span>
            </div>
            <div className="sample-recipe-content">
              <span className="recipe-category">
                ENTRADAS · 20 MIN · 8 PORÇÕES
              </span>
              <h3>Bruschetta de tomate e manjericão</h3>
              <p>Uma entrada fresca para começar a noite em volta da mesa.</p>
              <div className="sample-recipe-rule" />
              <strong>Você vai precisar</strong>
              <p>
                1 baguete · 4 tomates · alho · azeite · manjericão · sal e
                pimenta
              </p>
              <strong>Como começa</strong>
              <p>
                01. Corte a baguete em 8 fatias e doure no forno a 200 °C por 8
                minutos.
              </p>
              <a className="btn" href="#oferta">
                Ver receita completa <ArrowUpRight size={17} />
              </a>
            </div>
          </div>
        </section>
        <section className="context-section landing-extra">
          <div className="shell context-grid">
            <div className="reveal">
              <p className="eyebrow light">SUA COZINHA. SEU RITMO.</p>
              <h2>
                Um plano gostoso
                <br />
                de colocar <em>em prática.</em>
              </h2>
              <p>
                Receitas para consultar no celular, ingredientes para conferir
                no mercado e uma mesa feita por você.
              </p>
              <a className="btn cream-btn" href="#oferta">
                Ver a prévia <ArrowRight size={17} />
              </a>
            </div>
            <div className="context-note reveal">
              <span className="quote-mark">“</span>
              <h3>
                “O que combina com o prato principal? Dá para preparar a
                sobremesa antes?”
              </h3>
              <span>PERGUNTE AO ASSISTENTE DO PACOTE COMPLETO</span>
              <div className="context-rule" />
              <p>
                A IA ajuda a planejar e adaptar. Confira alergênicos, rótulos e
                temperaturas seguras antes de servir.
              </p>
            </div>
          </div>
        </section>
        <section className="section pricing-section" id="oferta">
          <div className="shell">
            <div className="center-heading reveal">
              <p className="eyebrow">
                UMA CEIA BEM PLANEJADA COMEÇA COM UMA BOA ESCOLHA
              </p>
              <h2>
                Um pagamento. Tudo liberado.
                <br />
                <em>mais tranquilidade na cozinha.</em>
              </h2>
              <p>
                Pague uma vez e tenha as 500 receitas, a lista de compras e a IA
                de cozinha no mesmo acesso.
              </p>
            </div>
            <Pricing />
            <p className="pricing-note">
              * A assistente ajuda com preparo, substituições e organização. O
              pagamento é único e há 7 dias para solicitar arrependimento.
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
              O importante é saber exatamente
              <br />o que vai para sua mesa.
            </p>
            <img
              className="faq-ribbon"
              src="/assets/ribbon.png"
              alt=""
              loading="lazy"
            />
          </div>
          <div className="faq-list">
            {faqItems.map(([question, answer], index) => (
              <div
                className={"faq-item " + (faq === index ? "open" : "")}
                key={question}
              >
                <h3>
                  <button
                    aria-expanded={faq === index}
                    aria-controls={"faq-" + index}
                    onClick={() => setFaq(faq === index ? -1 : index)}
                  >
                    {question}
                    {faq === index ? <Minus size={19} /> : <Plus size={19} />}
                  </button>
                </h3>
                <div id={"faq-" + index} hidden={faq !== index}>
                  <p>{answer}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="final-cta shell landing-extra">
          <div>
            <p className="eyebrow light">
              A MESA FICA MAIS BONITA QUANDO A GENTE SE REÚNE
            </p>
            <h2>
              Comece pela receita.
              <br />
              Termine com uma <em>memória.</em>
            </h2>
            <a className="btn cream-btn" href="#oferta">
              Explorar receitas <ArrowUpRight size={19} />
            </a>
          </div>
          <img src="/assets/ribbon.png" alt="" loading="lazy" />
          <span className="cta-stamp">
            FEITO PARA
            <br />
            <b>
              cozinhar
              <br />e celebrar.
            </b>
            <span>COM SEU JEITO ✦</span>
          </span>
        </section>
      </main>
      <footer className="footer shell">
        <div>
          <Logo />
          <p>
            Receitas para reunir.
            <br />
            Um Natal cheio de sabor.
          </p>
        </div>
        <div>
          <strong>Explore</strong>
          <a href="#como-funciona">Como funciona</a>
          <a href="#para-quem-e">Para quem é</a>
          <a href="#incluso">O que está incluso</a>
          <a href="#oferta">Oferta</a>
          <a href="#duvidas">FAQ</a>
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
          <span>© {new Date().getFullYear()} Ceia.</span>
          <span>Para os momentos que merecem ficar. ✦</span>
        </div>
      </footer>
    </div>
  );
}
