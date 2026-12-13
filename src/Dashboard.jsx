import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  BookOpen,
  Sparkles,
  ShoppingBasket,
  Heart,
  Settings,
  UserRound,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Check,
  Download,
  Trash2,
  LoaderCircle,
  Gift,
  ShieldCheck,
  Menu,
  X,
  Save,
  Clock3,
  Users,
  Search,
  Printer,
  LockKeyhole,
} from "lucide-react";
import { Logo, Button, useApp } from "./main";
import { Pricing } from "./Landing";
import { api, download } from "./api";

const nav = [
  ["", "Meu Natal", LayoutGrid],
  ["receitas", "500 receitas", BookOpen],
  ["favoritos", "Favoritas", Heart],
  ["compras", "Lista de compras", ShoppingBasket],
  ["ia", "Assistente de cozinha", Sparkles],
  ["pacotes", "Conhecer pacotes", Gift],
  ["conta", "Minha conta", UserRound],
];
function PageHeading({ label, title, text }) {
  return (
    <div className="app-heading">
      <div>
        <p className="eyebrow">{label}</p>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </div>
  );
}
function Empty({ icon: Icon, title, text, to, button }) {
  return (
    <div className="copy-empty">
      <span className="large-spark">
        <Icon size={34} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      {to && (
        <Button to={to}>
          {button}
          <ArrowUpRight size={17} />
        </Button>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user, setUser, config, notify } = useApp();
  const location = useLocation(),
    navigate = useNavigate();
  const page = location.pathname.split("/")[2] || "";
  const recipeId = location.pathname.split("/")[3];
  const paid = user.role === "admin" || user.plan !== "free";
  const [catalog, setCatalog] = useState(null),
    [saved, setSaved] = useState([]),
    [checked, setChecked] = useState([]),
    [error, setError] = useState(""),
    [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState("Todas");
  useEffect(() => {
    Promise.all([api("/recipes"), api("/recipe-state")])
      .then(([r, s]) => {
        setCatalog(r);
        setSaved(s.saved);
        setChecked(s.checked);
      })
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    setMobile(false);
  }, [page]);
  const allRecipes = catalog?.recipes || [];
  const favorites = allRecipes.filter(
    (recipe) => saved.find((item) => item.recipeId === recipe.id)?.favorite,
  );
  const menuRecipes = allRecipes.filter(
    (recipe) => saved.find((item) => item.recipeId === recipe.id)?.inMenu,
  );
  const shoppingItems = useMemo(
    () =>
      menuRecipes.flatMap((recipe) =>
        recipe.ingredients.map((ingredient, index) => ({
          key: `${recipe.id}:${index}`,
          ingredient,
          recipe: recipe.title,
        })),
      ),
    [menuRecipes],
  );
  const filtered = allRecipes.filter(
    (recipe) =>
      (category === "Todas" || recipe.category === category) &&
      `${recipe.title} ${recipe.category} ${recipe.ingredients.join(" ")}`
        .toLocaleLowerCase("pt-BR")
        .includes(search.toLocaleLowerCase("pt-BR")),
  );
  async function toggleRecipe(id, field) {
    const previous = saved;
    const current = saved.find((item) => item.recipeId === id) || {
      recipeId: id,
      favorite: 0,
      inMenu: 0,
    };
    const next = { ...current, [field]: current[field] ? 0 : 1 };
    setSaved([...saved.filter((item) => item.recipeId !== id), next]);
    try {
      await api("/recipe-state/" + id, {
        method: "PUT",
        body: { favorite: !!next.favorite, inMenu: !!next.inMenu },
      });
      notify(
        field === "inMenu"
          ? next.inMenu
            ? "Receita adicionada à lista de compras."
            : "Receita removida da lista."
          : next.favorite
            ? "Receita salva nas favoritas."
            : "Receita removida das favoritas.",
      );
    } catch (e) {
      setSaved(previous);
      notify(e.message);
    }
  }
  async function toggleCheck(key) {
    const previous = checked,
      done = !checked.includes(key);
    setChecked(
      done ? [...checked, key] : checked.filter((item) => item !== key),
    );
    try {
      await api("/shopping-check", {
        method: "PUT",
        body: { itemKey: key, done },
      });
    } catch (e) {
      setChecked(previous);
      notify(e.message);
    }
  }
  async function buy(plan) {
    try {
      if (config.demoMode) {
        notify("Os links de compra serão ativados assim que forem enviados.");
        return;
      }
      const response = await api("/checkout", {
        method: "POST",
        body: { plan },
      });
      window.location.assign(response.url);
    } catch (e) {
      notify(e.message);
    }
  }
  const card = (recipe) => (
    <article className="recipe-card" key={recipe.id}>
      <Link to={`/app/receitas/${recipe.id}`} className="recipe-card-main">
        <div className="recipe-card-art" data-category={recipe.category}>
          <span>
            {
              {
                Entradas: "✦",
                Principais: "✳",
                Acompanhamentos: "❋",
                Sobremesas: "♡",
                Bebidas: "◌",
              }[recipe.category]
            }
          </span>
          <small>RECEITA {recipe.id}</small>
        </div>
        <div className="recipe-card-text">
          <span className="recipe-category">{recipe.category}</span>
          <h3>{recipe.title}</h3>
          <p>
            <Clock3 size={14} />
            {recipe.minutes ? `${recipe.minutes} min` : 'Tempo variável'} <Users size={14} />
            {recipe.servings ? `${recipe.servings} porções` : 'Porções a ajustar'}
          </p>
          <span className="recipe-read">
            Ver receita <ArrowUpRight size={15} />
          </span>
        </div>
      </Link>
      <button
        className={
          "recipe-heart " +
          (saved.find((item) => item.recipeId === recipe.id)?.favorite
            ? "active"
            : "")
        }
        onClick={() => toggleRecipe(recipe.id, "favorite")}
        aria-label={
          (saved.find((item) => item.recipeId === recipe.id)?.favorite
            ? "Remover dos favoritos: "
            : "Favoritar: ") + recipe.title
        }
      >
        <Heart
          size={19}
          fill={
            saved.find((item) => item.recipeId === recipe.id)?.favorite
              ? "currentColor"
              : "none"
          }
        />
      </button>
    </article>
  );
  const selectedRecipe = allRecipes.find((recipe) => recipe.id === recipeId);
  return (
    <div className="app-layout">
      <aside className={"sidebar " + (mobile ? "is-open" : "")}>
        <div className="sidebar-top">
          <Logo />
          <button
            className="mobile-close icon-btn"
            aria-label="Fechar navegação"
            onClick={() => setMobile(false)}
          >
            <X />
          </button>
        </div>
        <small className="sidebar-caption">SUA COZINHA DE NATAL</small>
        <nav aria-label="Ferramentas da ceia">
          {[
            ...nav,
            ...(user.role === "admin"
              ? [["admin", "Administração", Settings]]
              : []),
          ].map(([path, label, Icon]) => (
            <NavLink
              to={"/app" + (path ? "/" + path : "")}
              end={path !== "receitas"}
              key={path}
            >
              <Icon size={18} />
              {label}
              {path === "ia" && <span className="tiny-tag">IA</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-plan">
          <Sparkles size={18} />
          <strong>
            {paid
              ? "Sua ceia, do seu jeito."
              : "Sua próxima receita começa aqui."}
          </strong>
          <p>
            {paid
              ? `Seu pacote ${user.plan} está ativo.`
              : "Conheça as 5 receitas da prévia."}
          </p>
          <Link to={paid ? "/app/ia" : "/app/pacotes"}>
            {paid ? "Abrir assistente" : "Ver pacotes"}
            <ArrowRight size={14} />
          </Link>
        </div>
        <div className="sidebar-user">
          <span>{user.name.slice(0, 2).toUpperCase()}</span>
          <div>
            <strong>{user.name}</strong>
            <small>
              {user.role === "admin"
                ? "Administrador · acesso total"
                : user.plan === "free"
                  ? "Prévia gratuita"
                  : user.plan}
            </small>
          </div>
          <button
            aria-label="Sair da conta"
            onClick={async () => {
              try {
                if (user.id === "demo") {
                  localStorage.removeItem("ceia-demo-session");
                  setUser(null);
                  return;
                }
                await api("/auth/logout", { method: "POST" });
                setUser(null);
              } catch (e) {
                notify(e.message);
              }
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      {mobile && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar navegação"
          onClick={() => setMobile(false)}
        />
      )}
      <div className="app-body">
        <header className="app-top">
          <button
            className="menu-toggle"
            aria-label="Abrir navegação"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <span>
            Meu espaço <span>/</span>{" "}
            {nav.find((item) => item[0] === page)?.[1] || "Receita"}
          </span>
          <div>
            <span className="app-status">
              <i />
              {user.role === "admin"
                ? "Acesso completo"
                : paid
                  ? "Pacote ativo"
                  : "Prévia grátis"}
            </span>
            <Link to="/" className="site-link">
              Ver site <ArrowUpRight size={15} />
            </Link>
          </div>
        </header>
        <main className="app-main" id="main">
          {error ? (
            <div className="notice error">
              {error}
              <Button onClick={() => window.location.reload()}>
                Tentar novamente
              </Button>
            </div>
          ) : !catalog ? (
            <div className="loading">
              <LoaderCircle className="spin" />
              Preparando suas receitas…
            </div>
          ) : !paid && page !== "pacotes" ? (
            <div className="purchase-wall">
              <PageHeading
                label="ACESSO COMPLETO"
                title="Escolha como liberar sua ceia."
                text="Faça o pagamento para acessar as receitas, a lista de compras e o assistente de cozinha."
              />
              <Pricing onBuy={buy} />
            </div>
          ) : (
            <>
              {page === "" && (
                <>
                  <div className="welcome-banner">
                    <div className="welcome-copy">
                      <span className="eyebrow">
                        <Sparkles size={15} /> BEM-VINDA(O) À SUA COZINHA DE
                        NATAL
                      </span>
                      <h1>
                        Oi, {user.name.split(" ")[0]}!<br />
                        <em>Vamos deixar essa ceia inesquecível?</em>
                      </h1>
                      <p>
                        Receitas testadas, ingredientes organizados e inspiração
                        para cada momento ao redor da mesa.
                      </p>
                    </div>
                    <img
                      src="/assets/recipes/category-01.webp"
                      alt="Lombo de Natal dourado com ervas e frutas"
                      fetchPriority="high"
                    />
                  </div>
                  <div className="dashboard-banner">
                    <div>
                      <span className="pill">UM NATAL COM SEU JEITO</span>
                      <h2>
                        Todo momento bom começa em volta da <em>mesa.</em>
                      </h2>
                      <Button to="/app/receitas" className="cream-btn">
                        Escolher minha receita <ArrowUpRight size={18} />
                      </Button>
                    </div>
                    <img
                      src="/assets/recipes/category-03.webp"
                      alt="Sobremesa natalina em camadas com frutas"
                      loading="lazy"
                    />
                  </div>
                  <div className="stat-grid">
                    <div>
                      <span>Receitas disponíveis</span>
                      <strong>
                        {allRecipes.length}
                        <small>para escolher agora</small>
                      </strong>
                    </div>
                    <div>
                      <span>Suas favoritas</span>
                      <strong>
                        {favorites.length}
                        <small>para voltar quando quiser</small>
                      </strong>
                    </div>
                    <div>
                      <span>Na lista de compras</span>
                      <strong>
                        {menuRecipes.length}
                        <small>receitas selecionadas</small>
                      </strong>
                    </div>
                  </div>
                  <div className="section-subhead">
                    <div>
                      <h2>Escolha como quer aproveitar</h2>
                      <small>OPÇÕES DE ACESSO</small>
                    </div>
                  </div>
                  <div className="purchase-options">
                    {[
                      { title: "Pix", label: "PAGAMENTO INSTANTÂNEO", icon: BookOpen },
                      { title: "Cartão", label: "CRÉDITO À VISTA", icon: Sparkles },
                    ].map((option, index) => {
                      const plan = config.plans.find((item) => item.id === "completo") || config.plans[0];
                      const Icon = option.icon;
                      return (
                      <article
                        className={`purchase-card ${index ? "purchase-featured" : ""}`}
                        key={plan.id}
                      >
                        <span className="purchase-icon">
                          <Icon />
                        </span>
                        {index === 1 && (
                          <span className="purchase-badge">ACESSO TOTAL</span>
                        )}
                        <p className="eyebrow">
                          {option.label}
                        </p>
                        <h3>{option.title}</h3>
                        <p>500 receitas + assistente de IA no mesmo acesso.</p>
                        <div className="purchase-price">
                          <span>R$</span> {Number(plan.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          <small> · pagamento único</small>
                        </div>
                        <ul>
                          {plan.features.slice(0, 3).map((item) => (
                            <li key={item}>
                              <Check size={15} />
                              {item}
                            </li>
                          ))}
                        </ul>
                        <Button
                          onClick={() => buy(plan.id)}
                          disabled={config.demoMode || !plan.available}
                          className={index ? "" : "secondary"}
                        >
                          {config.demoMode || !plan.available ? (
                            <>
                              <LockKeyhole size={16} /> Link de compra em breve
                            </>
                          ) : (
                            <>
                              Liberar acesso total
                              <ArrowUpRight size={17} />
                            </>
                          )}
                        </Button>
                        <small className="purchase-note">
                          {config.demoMode
                            ? "Compra ainda não ativada"
                            : plan.available
                              ? "Checkout seguro"
                              : "Aguardando configuração"}
                        </small>
                      </article>
                      );
                    })}
                  </div>
                  <div className="section-subhead">
                    <h2>Qual é o próximo passo?</h2>
                    <span>ESCOLHA POR ONDE COMEÇAR</span>
                  </div>
                  <div className="tool-grid">
                    {[
                      [
                        "receitas",
                        BookOpen,
                        "Escolher receitas",
                        "Descubra pratos para compor a sua ceia.",
                      ],
                      [
                        "compras",
                        ShoppingBasket,
                        "Organizar as compras",
                        "Leve os ingredientes em uma lista só.",
                      ],
                      [
                        "ia",
                        Sparkles,
                        "Pedir uma ajuda",
                        "Adapte o preparo com o assistente.",
                      ],
                    ].map(([path, Icon, title, body]) => (
                      <Link
                        to={"/app/" + path}
                        className="tool-card"
                        key={path}
                      >
                        <span className="small-icon">
                          <Icon />
                        </span>
                        <h3>{title}</h3>
                        <p>{body}</p>
                        <ArrowUpRight size={20} />
                      </Link>
                    ))}
                  </div>
                  {!paid && (
                    <div className="notice">
                      Você está conhecendo 5 receitas.{" "}
                      <Link to="/app/pacotes">Veja como liberar as 50 →</Link>
                    </div>
                  )}
                </>
              )}
              {page === "receitas" && !recipeId && (
                <>
                  <PageHeading
                    label="SEU LIVRO DE NATAL"
                    title="500 receitas. Uma ceia com o seu jeito."
                    text="Encontre o que combina com a sua mesa, salve favoritos e monte a lista de compras."
                  />
                  <div className="recipe-filters">
                    <label className="recipe-search">
                      <Search size={19} />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Busque por prato ou ingrediente"
                        aria-label="Buscar receitas"
                      />
                    </label>
                    <div
                      className="recipe-tabs"
                      role="group"
                      aria-label="Categorias"
                    >
                      {catalog.categories.map((item) => (
                        <button
                          key={item}
                          className={category === item ? "active" : ""}
                          onClick={() => setCategory(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="recipe-results-count">
                    {filtered.length}{" "}
                    {filtered.length === 1
                      ? "receita encontrada"
                      : "receitas encontradas"}
                  </div>
                  {filtered.length ? (
                    <div className="recipe-grid">{filtered.map(card)}</div>
                  ) : (
                    <Empty
                      icon={Search}
                      title="Nenhuma receita encontrada"
                      text="Tente outro nome, categoria ou ingrediente."
                    />
                  )}
                  {catalog.preview && (
                    <div className="notice recipe-upsell">
                      <strong>Gostou da prévia?</strong> O livro completo tem 50
                      receitas para montar sua ceia.{" "}
                      <Button to="/app/pacotes">
                        Conhecer pacotes <ArrowUpRight size={16} />
                      </Button>
                    </div>
                  )}
                </>
              )}
              {page === "receitas" &&
                recipeId &&
                (selectedRecipe ? (
                  <>
                    <PageHeading
                      label={selectedRecipe.category.toUpperCase()}
                      title={selectedRecipe.title}
                      text={`${selectedRecipe.minutes ? `${selectedRecipe.minutes} min` : 'Tempo variável'} · ${selectedRecipe.servings ? `${selectedRecipe.servings} porções` : 'Porções a ajustar'}`}
                    />
                    <Link to="/app/receitas" className="back-link">
                      <ChevronLeft size={17} /> Voltar às receitas
                    </Link>
                    <div className="recipe-detail-hero">
                      <div>
                        <p className="eyebrow">
                          {selectedRecipe.category.toUpperCase()} · RECEITA{" "}
                          {selectedRecipe.id}
                        </p>
                        <h1 aria-hidden="true">{selectedRecipe.title}</h1>
                        <p>
                          Uma receita para preparar no seu ritmo e compartilhar
                          à mesa.
                        </p>
                        <div className="recipe-meta">
                          <span>
                            <Clock3 size={17} />
                            {selectedRecipe.minutes ? `${selectedRecipe.minutes} minutos` : 'Tempo variável'}
                          </span>
                          <span>
                            <Users size={17} />
                            {selectedRecipe.servings ? `${selectedRecipe.servings} porções` : 'Porções a ajustar'}
                          </span>
                        </div>
                        <div className="button-row">
                          <Button
                            onClick={() =>
                              toggleRecipe(selectedRecipe.id, "inMenu")
                            }
                          >
                            <ShoppingBasket size={17} />
                            {saved.find(
                              (item) => item.recipeId === selectedRecipe.id,
                            )?.inMenu
                              ? "Remover da lista"
                              : "Adicionar à lista"}
                          </Button>
                          <Button
                            className="secondary"
                            onClick={() =>
                              toggleRecipe(selectedRecipe.id, "favorite")
                            }
                          >
                            <Heart size={17} />
                            {saved.find(
                              (item) => item.recipeId === selectedRecipe.id,
                            )?.favorite
                              ? "Favorita"
                              : "Favoritar"}
                          </Button>
                        </div>
                      </div>
                      <div className="recipe-detail-art" aria-hidden="true">
                        ✳
                        <span>
                          FEITO PARA
                          <br />
                          COMPARTILHAR
                        </span>
                      </div>
                    </div>
                    <div className="recipe-detail-grid">
                      <section className="panel recipe-ingredients">
                        <h2>O que você vai precisar</h2>
                        <p>
                          {selectedRecipe.servings ? `Ingredientes para ${selectedRecipe.servings} porções.` : 'Ajuste as quantidades ao número de convidados.'}
                        </p>
                        <ul>
                          {selectedRecipe.ingredients.map((item) => (
                            <li key={item}>
                              <Check size={16} />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </section>
                      <section className="panel recipe-steps">
                        <h2>Como preparar</h2>
                        <ol>
                          {selectedRecipe.steps.map((step, index) => (
                            <li key={step}>
                              <span>{String(index + 1).padStart(2, "0")}</span>
                              <p>{step}</p>
                            </li>
                          ))}
                        </ol>
                        <div className="recipe-tip">
                          <Sparkles size={19} />
                          <span>{selectedRecipe.tip}</span>
                        </div>
                        {selectedRecipe.sourceUrl && (
                          <p>Receita adaptada do <a href={selectedRecipe.sourceUrl} target="_blank" rel="noopener noreferrer">Livro de Receitas do Wikilivros</a> (autores no histórico da página). Texto sob <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt_BR" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>.</p>
                        )}
                      </section>
                    </div>
                    <div className="recipe-detail-bottom">
                      <Button
                        className="secondary"
                        onClick={() => window.print()}
                      >
                        <Printer size={17} /> Imprimir receita
                      </Button>
                      <Button
                        to={"/app/ia?receita=" + selectedRecipe.id}
                        className="secondary"
                      >
                        <Sparkles size={17} /> Perguntar ao assistente
                      </Button>
                      <Button to="/app/receitas">
                        Ver mais receitas <ArrowRight size={17} />
                      </Button>
                    </div>
                  </>
                ) : (
                  <Empty
                    icon={BookOpen}
                    title="Receita indisponível"
                    text="Esta receita ainda não está no seu pacote ou não foi encontrada."
                    to="/app/receitas"
                    button="Voltar ao livro"
                  />
                ))}
              {page === "favoritos" && (
                <>
                  <PageHeading
                    label="AS RECEITAS QUE FICARAM COM VOCÊ"
                    title="Suas favoritas."
                    text="Um cantinho para voltar aos pratos que você mais gostou."
                  />
                  {favorites.length ? (
                    <div className="recipe-grid">{favorites.map(card)}</div>
                  ) : (
                    <Empty
                      icon={Heart}
                      title="Suas favoritas começam com uma escolha."
                      text="Toque no coração de qualquer receita para encontrá-la aqui."
                      to="/app/receitas"
                      button="Explorar receitas"
                    />
                  )}
                </>
              )}
              {page === "compras" && (
                <>
                  <PageHeading
                    label="TUDO EM UM SÓ LUGAR"
                    title="Sua lista de compras."
                    text="Adicione receitas à lista e confira cada ingrediente enquanto organiza a ceia."
                  />
                  {menuRecipes.length ? (
                    <>
                      <div className="shopping-summary">
                        <strong>
                          {menuRecipes.length}{" "}
                          {menuRecipes.length === 1
                            ? "receita selecionada"
                            : "receitas selecionadas"}
                        </strong>
                        <span>
                          {
                            checked.filter((key) =>
                              shoppingItems.some((item) => item.key === key),
                            ).length
                          }{" "}
                          de {shoppingItems.length} ingredientes conferidos
                        </span>
                        <Button
                          className="secondary"
                          onClick={() =>
                            download(
                              menuRecipes
                                .map(
                                  (recipe) =>
                                    `${recipe.title}\n${recipe.ingredients.map((item) => `• ${item}`).join("\n")}`,
                                )
                                .join("\n\n"),
                              "lista-de-compras-natal.txt",
                              "text/plain",
                            )
                          }
                        >
                          <Download size={16} /> Baixar lista
                        </Button>
                      </div>
                      <div className="shopping-groups">
                        {menuRecipes.map((recipe) => (
                          <section
                            className="panel shopping-group"
                            key={recipe.id}
                          >
                            <div className="shopping-group-head">
                              <h2>{recipe.title}</h2>
                              <button
                                onClick={() =>
                                  toggleRecipe(recipe.id, "inMenu")
                                }
                                aria-label={`Remover ${recipe.title} da lista`}
                              >
                                <X size={17} />
                              </button>
                            </div>
                            {recipe.ingredients.map((ingredient, index) => {
                              const key = `${recipe.id}:${index}`;
                              return (
                                <label
                                  key={key}
                                  className={
                                    checked.includes(key) ? "checked" : ""
                                  }
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked.includes(key)}
                                    onChange={() => toggleCheck(key)}
                                  />
                                  <span>{ingredient}</span>
                                </label>
                              );
                            })}
                          </section>
                        ))}
                      </div>
                    </>
                  ) : (
                    <Empty
                      icon={ShoppingBasket}
                      title="A lista está esperando a primeira receita."
                      text="Abra uma receita e toque em “Adicionar à lista”. Os ingredientes aparecem aqui automaticamente."
                      to="/app/receitas"
                      button="Escolher receitas"
                    />
                  )}
                </>
              )}
              {page === "ia" && (
                <ChefAssistant
                  recipes={allRecipes}
                  config={config}
                  user={user}
                />
              )}
              {page === "pacotes" && (
                <>
                  <PageHeading
                    label="ESCOLHA SEU PACOTE"
                    title="Sua ceia do começo ao fim."
                    text="Libere as 500 receitas completas. No Completo, converse também com o assistente de cozinha quando a IA estiver ativa."
                  />
                  <Pricing onBuy={buy} />
                  <p className="pricing-note">
                    Use o mesmo e-mail da sua conta no checkout:{" "}
                    <strong>{user.email}</strong>. IA:{" "}
                    {config.aiConfigured
                      ? "integração configurada"
                      : "integração ainda não ativada"}
                    . Compras dependem da configuração do vendedor.
                  </p>
                </>
              )}
              {page === "conta" && <Account />}
              {page === "admin" && user.role === "admin" && <Admin />}
            </>
          )}
        </main>
        <footer className="app-footer">
          <span>
            © {new Date().getFullYear()} Ceia · Cozinhar também é celebrar.
          </span>
          <div>
            <Link to="/termos">Termos</Link>
            <Link to="/privacidade">Privacidade</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

function ChefAssistant({ recipes, config, user }) {
  const [question, setQuestion] = useState(""),
    [recipeId, setRecipeId] = useState(
      () => new URLSearchParams(window.location.search).get("receita") || "",
    ),
    [messages, setMessages] = useState(() => {
      try {
        const data = JSON.parse(
          sessionStorage.getItem("ceia-chat-" + user.id) || "[]",
        );
        return Array.isArray(data)
          ? data
              .filter(
                (message) =>
                  ["user", "assistant"].includes(message.role) &&
                  typeof message.text === "string",
              )
              .slice(-12)
          : [];
      } catch {
        return [];
      }
    }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    sessionStorage.setItem(
      "ceia-chat-" + user.id,
      JSON.stringify(messages.slice(-12)),
    );
  }, [messages, user.id]);
  const enabled =
    user.plan === "completo" && config.aiConfigured && !config.demoMode;
  async function ask(event) {
    event.preventDefault();
    if (!question.trim()) return;
    const asked = question.trim();
    const history = messages.slice(-6);
    setQuestion("");
    setError("");
    setMessages((current) => [
      ...current.slice(-11),
      { role: "user", text: asked },
    ]);
    setBusy(true);
    try {
      const result = await api("/chef", {
        method: "POST",
        body: { question: asked, history, ...(recipeId ? { recipeId } : {}) },
      });
      setMessages((current) => [
        ...current.slice(-11),
        { role: "assistant", text: result.answer },
      ]);
    } catch (e) {
      setMessages((current) => current.slice(0, -1));
      setQuestion(asked);
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        label="SUA AJUDA NA COZINHA"
        title="Pergunte. Adapte. Cozinhe com mais confiança."
        text="Tire dúvidas sobre preparo, substituições e organização da ceia. Revise sempre as sugestões da IA."
      />
      <div className="chef-layout">
        <div className="panel chef-main">
          <div className="chef-status">
            <span className="small-icon">
              <Sparkles />
            </span>
            <div>
              <strong>Assistente de cozinha</strong>
              <small>
                {enabled
                  ? "Integração Gemini configurada · até 20 perguntas por dia"
                  : "IA aguardando configuração ou acesso ao pacote Completo"}
              </small>
            </div>
            {messages.length > 0 && (
              <button
                className="chef-clear"
                type="button"
                onClick={() => {
                  setMessages([]);
                  setError("");
                }}
              >
                <Trash2 size={15} /> Limpar conversa
              </button>
            )}
          </div>
          {!enabled && (
            <div className="notice">
              {config.demoMode || user.plan !== "completo" ? (
                <>
                  O assistente faz parte do pacote Completo.{" "}
                  <Link to="/app/pacotes">Conhecer pacote →</Link>
                </>
              ) : (
                "O operador ainda precisa ativar a chave Gemini. As receitas e a lista de compras continuam disponíveis."
              )}
            </div>
          )}
          <div className="chef-chat" aria-live="polite">
            {messages.length ? (
              messages.map((message, index) => (
                <div className={"chef-message " + message.role} key={index}>
                  <span>{message.role === "assistant" ? "✳ IA" : "VOCÊ"}</span>
                  <p>{message.text}</p>
                </div>
              ))
            ) : (
              <div className="chef-welcome">
                <span>✳</span>
                <h2>O que está acontecendo na sua cozinha?</h2>
                <p>
                  Escolha uma receita para contextualizar a pergunta ou pergunte
                  sobre a ceia em geral.
                </p>
              </div>
            )}
            {busy && (
              <div className="chef-message assistant">
                <LoaderCircle className="spin" size={18} /> Pensando na melhor
                resposta…
              </div>
            )}
          </div>
          <form onSubmit={ask} className="chef-form">
            <label>
              Receita de referência (opcional)
              <select
                value={recipeId}
                onChange={(event) => setRecipeId(event.target.value)}
              >
                <option value="">Minha ceia em geral</option>
                {recipes.map((recipe) => (
                  <option key={recipe.id} value={recipe.id}>
                    {recipe.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sua pergunta
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ex.: Posso preparar a farofa no dia anterior?"
                maxLength={800}
                rows={3}
                disabled={!enabled || busy}
              />
            </label>
            {error && (
              <div className="notice error" role="alert">
                {error}
              </div>
            )}
            <Button disabled={!enabled || busy || question.trim().length < 5}>
              {busy ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}{" "}
              Perguntar ao assistente
            </Button>
            <small>
              Evite enviar dados pessoais. Em caso de alergia, confira rótulos e
              contaminação cruzada.
            </small>
          </form>
        </div>
        <aside className="panel chef-prompts">
          <h2>Por onde começar?</h2>
          <p>Algumas ideias para conversar com o assistente:</p>
          {[
            "Como organizar uma ceia para 8 pessoas?",
            "O que posso preparar no dia anterior?",
            "Como adaptar um prato para quem não come carne?",
            "Como evitar que o assado resseque?",
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => setQuestion(prompt)}
              disabled={!enabled}
            >
              {prompt}
              <ArrowUpRight size={16} />
            </button>
          ))}
          <div className="recipe-tip">
            <ShieldCheck size={18} /> Sugestões da IA não substituem cuidados
            com alergias e temperatura dos alimentos.
          </div>
        </aside>
      </div>
    </>
  );
}

function Account() {
  const { user, setUser, notify } = useApp();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const b = Object.fromEntries(new FormData(e.currentTarget));
    if (!b.newPassword) delete b.newPassword;
    try {
      const r = await api("/account", { method: "PATCH", body: b });
      setUser(r.user);
      notify("Conta atualizada.");
      e.target.reset();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        label="SEU ESPAÇO, SEUS DADOS"
        title="Cuide da sua conta."
        text="Mantenha seu acesso protegido e suas informações atualizadas."
      />
      <div className="notice">
        {user.emailVerified ? (
          <>
            <ShieldCheck size={17} />
            Seu e-mail está confirmado.
          </>
        ) : (
          <>
            Confirme seu e-mail para receber o acesso automático às compras.
            <Button
              className="secondary small"
              onClick={async () => {
                try {
                  const r = await api("/auth/send-verification", {
                    method: "POST",
                  });
                  notify(r.message);
                } catch (e) {
                  notify(e.message);
                }
              }}
            >
              Enviar confirmação
            </Button>
          </>
        )}
      </div>
      <div className="account-grid">
        <form className="panel" onSubmit={submit}>
          <h2>Perfil e segurança</h2>
          <label>
            Nome
            <input
              name="name"
              defaultValue={user.name}
              required
              maxLength={120}
            />
          </label>
          <label>
            E-mail da conta
            <input value={user.email} disabled />
          </label>
          <label>
            Senha atual
            <input
              type="password"
              name="currentPassword"
              autoComplete="current-password"
              required
              maxLength={128}
            />
          </label>
          <label>
            Nova senha (opcional)
            <input
              type="password"
              name="newPassword"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              placeholder="Pelo menos 12 caracteres"
            />
          </label>
          {error && (
            <div className="notice error" role="alert">
              {error}
            </div>
          )}
          <Button disabled={busy}>
            {busy ? "Salvando…" : "Salvar alterações"}
            <ShieldCheck size={17} />
          </Button>
        </form>
        <div className="panel">
          <h2>Você tem o controle</h2>
          <p>Exporte seus dados e preferências em um arquivo JSON.</p>
          <Button
            className="secondary"
            onClick={async () => {
              try {
                download(
                  JSON.stringify(await api("/account/export"), null, 2),
                  "meus-dados-ceia.json",
                );
              } catch (e) {
                notify(e.message);
              }
            }}
          >
            <Download size={16} />
            Exportar meus dados
          </Button>
          {user.role !== "admin" && (
            <div className="delete-account">
              <h3>Excluir minha conta</h3>
              <p>
                Remove seu perfil, receitas salvas e preferências. Registros
                financeiros sujeitos a retenção legal são preservados.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    !confirm(
                      "Excluir sua conta e suas preferências? Esta ação não pode ser desfeita.",
                    )
                  )
                    return;
                  try {
                    await api("/account", {
                      method: "DELETE",
                      body: {
                        password: new FormData(e.target).get("password"),
                      },
                    });
                    setUser(null);
                  } catch (e) {
                    notify(e.message);
                  }
                }}
              >
                <label>
                  Confirme sua senha
                  <input
                    name="password"
                    type="password"
                    required
                    autoComplete="current-password"
                  />
                </label>
                <Button className="danger">Excluir minha conta</Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
function Admin() {
  const { notify, setConfig } = useApp();
  const [settings, setSettings] = useState(null),
    [users, setUsers] = useState([]),
    [stats, setStats] = useState(null),
    [busy, setBusy] = useState(false),
    [checkingAI, setCheckingAI] = useState(false),
    [aiCheck, setAiCheck] = useState(""),
    [err, setErr] = useState("");
  async function load() {
    const [s, u] = await Promise.all([
      api("/admin/settings"),
      api("/admin/users"),
    ]);
    setSettings(s);
    setUsers(u.users);
    setStats(u.stats);
  }
  useEffect(() => {
    load().catch((e) => setErr(e.message));
  }, []);
  if (!settings)
    return <div className="notice">{err || "Carregando administração…"}</div>;
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const b = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await api("/admin/settings", { method: "PUT", body: b });
      setConfig(await api("/config"));
      await load();
      e.target.elements.gemini_key.value = "";
      e.target.elements.webhook_secret.value = "";
      notify("Configurações salvas com segurança.");
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        label="ADMINISTRAÇÃO · ACESSO RESTRITO"
        title="Tudo pronto para o próximo passo."
        text="Configure as integrações e acompanhe os acessos. Segredos ficam no servidor."
      />
      <div className="stat-grid">
        <div>
          <span>Contas cadastradas</span>
          <strong>{stats?.users}</strong>
        </div>
        <div>
          <span>Receitas no catálogo</span>
          <strong>50</strong>
        </div>
        <div>
          <span>Pedidos pagos</span>
          <strong>{stats?.paidOrders}</strong>
        </div>
      </div>
      <form className="admin-settings" onSubmit={submit}>
        <section className="panel">
          <span className="small-icon">
            <Sparkles />
          </span>
          <h2>Inteligência artificial</h2>
          <p>
            O Gemini responde dúvidas de preparo e adaptação. As 500 receitas
            funcionam sem uma chave.
          </p>
          <label>
            Chave da API Gemini
            <input
              name="gemini_key"
              type="password"
              autoComplete="off"
              placeholder={
                settings.hasGeminiKey
                  ? "Chave configurada · deixe vazio para manter"
                  : "Cole sua chave aqui"
              }
            />
          </label>
          <label>
            Modelo
            <input
              name="gemini_model"
              defaultValue={settings.gemini_model}
              required
              pattern="gemini-[a-zA-Z0-9.\-]+"
            />
          </label>
          <small className="muted">
            Sugestão inicial: gemini-2.5-flash-lite. Confirme a disponibilidade
            na sua conta Google.
          </small>
          <Button
            type="button"
            className="secondary"
            disabled={!settings.hasGeminiKey || checkingAI}
            onClick={async () => {
              setCheckingAI(true);
              setAiCheck("");
              try {
                const result = await api("/chef", {
                  method: "POST",
                  body: {
                    question:
                      "Qual é a temperatura interna segura para aves assadas?",
                  },
                });
                setAiCheck("Conexão confirmada: " + result.answer);
              } catch (e) {
                setAiCheck("A conexão não respondeu: " + e.message);
              } finally {
                setCheckingAI(false);
              }
            }}
          >
            {checkingAI ? (
              <LoaderCircle className="spin" size={17} />
            ) : (
              <Sparkles size={17} />
            )}{" "}
            Testar conexão com Gemini
          </Button>
          {aiCheck && (
            <div className="notice" role="status">
              {aiCheck}
            </div>
          )}
        </section>
        <section className="panel">
          <span className="small-icon">
            <Gift />
          </span>
          <h2>Checkout e liberação</h2>
          <p>
            Cadastre um produto para cada pacote na Kiwify. Links ficam
            disponíveis após salvar os dados do vendedor.
          </p>
          {["essencial", "completo"].map((p) => (
            <div key={p}>
              <label>
                Checkout · {p}
                <input
                  type="url"
                  name={"checkout_" + p}
                  defaultValue={settings["checkout_" + p]}
                  placeholder="https://pay.kiwify.com.br/…"
                />
              </label>
              <label>
                ID do produto · {p}
                <input
                  name={"product_" + p}
                  defaultValue={settings["product_" + p]}
                />
              </label>
            </div>
          ))}
          <label>
            Token secreto do webhook
            <input
              name="webhook_secret"
              type="password"
              autoComplete="off"
              minLength={24}
              placeholder={
                settings.hasWebhookSecret
                  ? "Configurado · deixe vazio para manter"
                  : "Crie um token aleatório com 24+ caracteres"
              }
            />
          </label>
          <small className="muted">
            Configure na Kiwify: POST /api/webhooks/kiwify?token=SEU_TOKEN.
            Eventos de pagamento aprovado, reembolso e chargeback. Consulte
            docs/OPERACAO.md.
          </small>
        </section>
        <section className="panel">
          <span className="small-icon">
            <ShieldCheck />
          </span>
          <h2>Vendedor e suporte</h2>
          <label>
            Nome ou razão social
            <input
              name="seller_name"
              defaultValue={settings.seller_name}
              maxLength={180}
            />
          </label>
          <label>
            CPF/CNPJ do vendedor
            <input
              name="seller_document"
              defaultValue={settings.seller_document}
              maxLength={50}
            />
          </label>
          <label>
            E-mail de suporte
            <input
              type="email"
              name="support_email"
              defaultValue={settings.support_email}
            />
          </label>
          <small className="muted">
            Esses dados aparecem nos termos e na privacidade. Recuperação de
            senha usa SMTP configurado no servidor.
          </small>
        </section>
        <div className="admin-save">
          {err && (
            <div className="notice error" role="alert">
              {err}
            </div>
          )}
          <Button disabled={busy}>
            {busy ? "Salvando…" : "Salvar configurações"}
            <Save size={17} />
          </Button>
        </div>
      </form>
      <section className="panel">
        <h2>Liberar acesso manualmente</h2>
        <p>
          Use para cortesia ou atendimento. Remover cortesia não revoga pedidos
          pagos.
        </p>
        <form
          className="grant-form"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api("/admin/grant", {
                method: "POST",
                body: Object.fromEntries(new FormData(e.target)),
              });
              await load();
              notify("Acesso atualizado.");
            } catch (e) {
              notify(e.message);
            }
          }}
        >
          <label>
            E-mail da conta
            <input type="email" name="email" required />
          </label>
          <label>
            Pacote
            <select name="plan">
              <option value="completo">Completo · 12 meses</option>
              <option value="essencial">Essencial · 12 meses</option>
              <option value="free">Remover cortesia</option>
            </select>
          </label>
          <Button>Atualizar acesso</Button>
        </form>
      </section>
      <section className="panel user-list">
        <h2>Contas recentes</h2>
        {users.map((u) => (
          <div key={u.id}>
            <strong>
              {u.name}
              <small>{u.email}</small>
            </strong>
            <span className="pill">
              {u.role === "admin" ? "admin" : u.plan}
            </span>
          </div>
        ))}
      </section>
    </>
  );
}
