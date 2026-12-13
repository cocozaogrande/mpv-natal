import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Image,
  Sparkles,
  CalendarDays,
  Calculator,
  FolderHeart,
  Settings,
  UserRound,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Check,
  Copy,
  Download,
  Trash2,
  LoaderCircle,
  Gift,
  ShieldCheck,
  Menu,
  X,
  Lock,
  Save,
} from "lucide-react";
import { Logo, Button, useApp } from "./main";
import { Pricing } from "./Landing";
import { api, money, download } from "./api";
import { renderArt } from "./art";
const defaults = {
  store: "Minha loja",
  product: "Kit de autocuidado",
  price: 59.9,
  tone: "acolhedor",
  objective: "apresentar",
};
const nav = [
  ["", "Minha vitrine", LayoutGrid],
  ["artes", "Estúdio de artes", Image],
  ["textos", "Assistente de textos", Sparkles],
  ["calendario", "Meu calendário", CalendarDays],
  ["calculadora", "Calculadora de margem", Calculator],
  ["campanhas", "Minhas campanhas", FolderHeart],
  ["pacotes", "Conhecer pacotes", Gift],
  ["conta", "Minha conta", UserRound],
];
export default function Dashboard() {
  const { user, setUser, config, notify } = useApp();
  const [library, setLibrary] = useState(null),
    [campaigns, setCampaigns] = useState([]),
    [data, setData] = useState(defaults),
    [mobile, setMobile] = useState(false),
    [error, setError] = useState("");
  const location = useLocation(),
    navigate = useNavigate(),
    page = location.pathname.split("/")[2] || "";
  const paid = user.plan !== "free";
  async function refresh() {
    const [l, c, m] = await Promise.all([
      api("/library"),
      api("/campaigns"),
      api("/me"),
    ]);
    setLibrary(l);
    setCampaigns(c.campaigns);
    setUser(m.user);
  }
  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    setMobile(false);
  }, [page]);
  async function toggleDay(day, done) {
    setLibrary((l) => ({
      ...l,
      completed: done
        ? [...new Set([...l.completed, day])]
        : l.completed.filter((d) => d !== day),
    }));
    try {
      await api("/checklist/" + day, { method: "PUT", body: { done } });
    } catch (e) {
      notify(e.message);
      await refresh();
    }
  }
  async function buy(plan) {
    try {
      const r = await api("/checkout", { method: "POST", body: { plan } });
      window.location.assign(r.url);
    } catch (e) {
      notify(e.message);
    }
  }
  async function save(templateId) {
    if (!paid) {
      navigate("/app/pacotes");
      return;
    }
    try {
      await api("/campaigns", {
        method: "POST",
        body: {
          name: data.product,
          data: { ...data, ...(templateId ? { templateId } : {}) },
        },
      });
      await refresh();
      notify("Campanha salva. Encontre-a em Minhas campanhas.");
    } catch (e) {
      notify(e.message);
    }
  }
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
        <small className="sidebar-caption">SEU PEQUENO ESTÚDIO</small>
        <nav aria-label="Ferramentas da vitrine">
          {[
            ...nav,
            ...(user.role === "admin"
              ? [["admin", "Administração", Settings]]
              : []),
          ].map(([p, label, Icon]) => (
            <NavLink to={"/app" + (p ? "/" + p : "")} end key={p}>
              <Icon size={18} />
              {label}
              {p === "textos" && <span className="tiny-tag">IA</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-plan">
          <Sparkles size={18} />
          <strong>
            {paid
              ? "Mais ideias, menos esforço."
              : "Sua próxima campanha começa aqui."}
          </strong>
          <p>
            {paid
              ? "Seu pacote " + user.plan + " está ativo."
              : "Conheça os pacotes a partir de R$ 27."}
          </p>
          <Link to="/app/pacotes">
            Ver pacotes <ArrowRight size={14} />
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
                  ? "Amostra gratuita"
                  : user.plan}
            </small>
          </div>
          <button
            aria-label="Sair da conta"
            onClick={async () => {
              try {
                if (user.id === "demo") {
                  localStorage.removeItem("vitrine-demo-session");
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
            {nav.find((n) => n[0] === page)?.[1] || "Administração"}
          </span>
          <div>
            <span className="app-status">
              <i />
              {user.role === "admin"
                ? "Acesso completo"
                : paid
                  ? "Pacote ativo"
                  : "Amostra grátis"}
            </span>
            <Link to="/" className="site-link">
              Ver site
              <ArrowUpRight size={15} />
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
          ) : !library ? (
            <div className="loading">
              <LoaderCircle className="spin" />
              Carregando sua vitrine…
            </div>
          ) : (
            <>
              {page === "" && (
                <>
                  <div className="app-heading">
                    <div>
                      <p className="eyebrow">UM NATAL COM A SUA CARA</p>
                      <h1>
                        Vamos criar algo bonito, {user.name.split(" ")[0]}?
                      </h1>
                      <p>
                        Uma boa ideia, um produto especial e o seu próximo
                        passo.
                      </p>
                    </div>
                    <Button to="/app/artes">
                      <Plus size={18} /> Criar uma arte
                    </Button>
                  </div>
                  <div className="dashboard-banner">
                    <div>
                      <span className="pill">SUA CAMPANHA COMEÇA AQUI</span>
                      <h2>
                        Seu produto merece
                        <br />
                        ser a próxima boa ideia
                        <br />
                        de <em>presente.</em>
                      </h2>
                      <Button to="/app/artes" className="cream-btn">
                        Abrir meu estúdio
                        <ArrowUpRight size={18} />
                      </Button>
                    </div>
                    <img
                      src="/assets/christmas-gifts.png"
                      alt="Presentes com laços vinho"
                    />
                  </div>
                  <div className="stat-grid">
                    <div>
                      <span>Modelos disponíveis</span>
                      <strong>
                        {library.templates.length}
                        <small>prontos para personalizar</small>
                      </strong>
                    </div>
                    <div>
                      <span>Campanhas salvas</span>
                      <strong>
                        {campaigns.length}
                        <small>suas ideias organizadas</small>
                      </strong>
                    </div>
                    <div>
                      <span>Passos concluídos</span>
                      <strong>
                        {library.completed.length}
                        <small>de 13 ações do calendário</small>
                      </strong>
                    </div>
                  </div>
                  <div className="section-subhead">
                    <h2>O que vamos fazer hoje?</h2>
                    <span>UM PASSO DE CADA VEZ</span>
                  </div>
                  <div className="tool-grid">
                    {[
                      [
                        "artes",
                        Image,
                        "Criar uma arte",
                        "Sua marca, pronta para aparecer.",
                      ],
                      [
                        "textos",
                        Sparkles,
                        "Encontrar as palavras",
                        "Uma mensagem com o seu jeito.",
                      ],
                      [
                        "calculadora",
                        Calculator,
                        "Conferir a margem",
                        "Uma oferta boa também para você.",
                      ],
                    ].map(([p, Icon, t, d]) => (
                      <Link to={"/app/" + p} className="tool-card" key={p}>
                        <span className="small-icon">
                          <Icon />
                        </span>
                        <h3>{t}</h3>
                        <p>{d}</p>
                        <ArrowUpRight size={20} />
                      </Link>
                    ))}
                  </div>
                  {!paid && (
                    <div className="notice">
                      Você está na amostra gratuita: 3 artes, textos por modelo
                      e calculadora.{" "}
                      <Link to="/app/pacotes">Conheça os pacotes →</Link>
                    </div>
                  )}
                </>
              )}
              {page === "artes" && (
                <ArtStudio
                  library={library}
                  data={data}
                  setData={setData}
                  save={save}
                  paid={paid}
                />
              )}
              {page === "textos" && (
                <CopyStudio data={data} setData={setData} save={save} />
              )}
              {page === "calculadora" && <Margin />}
              {page === "calendario" && (
                <>
                  <PageHeading
                    label="DO DIA 12 AO 24"
                    title="Um passo por dia. Uma campanha no ar."
                    text="Um roteiro sugerido para dezembro. Adapte as ações ao seu estoque e aos seus prazos."
                  />
                  {!paid && <PayNotice />}
                  <div className="calendar-progress">
                    <span>
                      {library.completed.length} de 13 ações concluídas
                    </span>
                    <progress max="13" value={library.completed.length} />
                  </div>
                  <div className="calendar-grid">
                    {library.calendar.map((c) => (
                      <label
                        className={
                          "calendar-card " +
                          (library.completed.includes(c.day) ? "done" : "")
                        }
                        key={c.day}
                      >
                        <div>
                          <span>
                            {c.day}
                            <small>DEZ</small>
                          </span>
                          <input
                            type="checkbox"
                            disabled={!paid}
                            checked={library.completed.includes(c.day)}
                            onChange={(e) => toggleDay(c.day, e.target.checked)}
                          />
                        </div>
                        <h3>{c.title}</h3>
                        <p>{c.task}</p>
                      </label>
                    ))}
                  </div>
                </>
              )}
              {page === "campanhas" && (
                <>
                  <PageHeading
                    label="IDEIAS QUE MERECEM FICAR"
                    title="Suas campanhas, bem guardadas."
                    text="Reabra, ajuste ou continue uma ideia de onde parou."
                  />
                  {campaigns.length ? (
                    <div className="campaign-list">
                      {campaigns.map((c) => (
                        <article key={c.id}>
                          <span className="small-icon">
                            <FolderHeart />
                          </span>
                          <div>
                            <h3>{c.name}</h3>
                            <p>
                              {c.data.store} · {money(c.data.price)} ·{" "}
                              {new Date(c.created).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                          <Button
                            className="secondary small"
                            onClick={() => {
                              setData(c.data);
                              navigate("/app/artes");
                            }}
                          >
                            Abrir
                            <ArrowUpRight size={15} />
                          </Button>
                          <button
                            className="icon-btn"
                            aria-label={"Excluir " + c.name}
                            onClick={async () => {
                              if (!confirm("Excluir esta campanha?")) return;
                              try {
                                await api("/campaigns/" + c.id, {
                                  method: "DELETE",
                                });
                                await refresh();
                                notify("Campanha excluída.");
                              } catch (e) {
                                notify(e.message);
                              }
                            }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <Empty
                      icon={FolderHeart}
                      title="Sua primeira campanha mora aqui."
                      text="Crie uma arte ou um texto e salve sua ideia para continuar depois."
                      to="/app/artes"
                      button="Criar minha primeira arte"
                    />
                  )}
                </>
              )}
              {page === "pacotes" && (
                <>
                  <PageHeading
                    label="MAIS POSSIBILIDADES PARA SUA LOJA"
                    title="Escolha o próximo passo da sua vitrine."
                    text="Pagamento único, 12 meses de acesso e seus arquivos PNG para guardar."
                  />
                  <Pricing onBuy={buy} />
                  <p className="pricing-note">
                    Use o mesmo e-mail da sua conta no checkout:{" "}
                    <strong>{user.email}</strong>.<br />* IA:{" "}
                    {config.aiConfigured
                      ? "integração configurada"
                      : "ativação em preparação"}
                    . Modelos prontos funcionam sem IA.
                  </p>
                  <Button
                    className="secondary"
                    onClick={async () => {
                      try {
                        await refresh();
                        notify("Status de acesso atualizado.");
                      } catch (e) {
                        notify(e.message);
                      }
                    }}
                  >
                    Já paguei · atualizar meu acesso
                  </Button>
                </>
              )}
              {page === "conta" && <Account />}
              {page === "admin" && user.role === "admin" && <Admin />}
              {page === "admin" && user.role !== "admin" && (
                <Empty
                  icon={Lock}
                  title="Área restrita"
                  text="Esta área é exclusiva da administração."
                  to="/app"
                  button="Voltar ao painel"
                />
              )}
              {![
                "",
                "artes",
                "textos",
                "calculadora",
                "calendario",
                "campanhas",
                "pacotes",
                "conta",
                "admin",
              ].includes(page) && (
                <Empty
                  icon={Gift}
                  title="Página não encontrada"
                  text="Escolha uma ferramenta no menu."
                  to="/app"
                  button="Minha vitrine"
                />
              )}
            </>
          )}
        </main>
        <footer className="app-footer">
          <span>Feito para quem faz acontecer. ✦</span>
          <div>
            <Link to="/privacidade">Privacidade</Link>
            <Link to="/termos">Termos</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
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
    <div className="empty">
      <span className="small-icon">
        <Icon />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
      <Button to={to}>
        {button}
        <ArrowUpRight size={17} />
      </Button>
    </div>
  );
}
function PayNotice() {
  return (
    <div className="notice">
      <Lock size={16} /> Escolha um pacote para salvar seu progresso e suas
      campanhas. <Link to="/app/pacotes">Ver pacotes →</Link>
    </div>
  );
}
function ProductFields({ data, setData }) {
  return (
    <>
      <label>
        Nome da sua loja
        <input
          value={data.store}
          onChange={(e) => setData({ ...data, store: e.target.value })}
          maxLength={120}
          required
        />
      </label>
      <label>
        Produto ou oferta
        <input
          value={data.product}
          onChange={(e) => setData({ ...data, product: e.target.value })}
          maxLength={120}
          required
        />
      </label>
      <label>
        Preço (R$)
        <input
          type="number"
          min="0.01"
          step="0.01"
          max="999999"
          value={data.price}
          onChange={(e) => setData({ ...data, price: e.target.value })}
          required
        />
      </label>
    </>
  );
}
function ArtStudio({ library, data, setData, save, paid }) {
  const { notify } = useApp();
  const [id, setId] = useState(data.templateId || library.templates[0].id),
    [filter, setFilter] = useState("todos"),
    [busy, setBusy] = useState(false),
    [ready, setReady] = useState(false),
    [photos, setPhotos] = useState([]),
    [placement, setPlacement] = useState("mosaico");
  const ref = useRef();
  const photoUrls = useRef([]);
  useEffect(() => () => photoUrls.current.forEach((url) => URL.revokeObjectURL(url)), []);
  function removePhotos() {
    photoUrls.current.forEach((url) => URL.revokeObjectURL(url));
    photoUrls.current = [];
    setPhotos([]);
  }
  const template =
    library.templates.find((t) => t.id === id) || library.templates[0];
  useEffect(() => {
    setReady(false);
    let alive = true;
    renderArt(ref.current, template, data, photos, placement)
      .then(() => alive && setReady(true))
      .catch(() =>
        notify("Não foi possível carregar a imagem. Atualize a página."),
      );
    return () => {
      alive = false;
    };
  }, [template, data, photos, placement]);
  async function exportPNG() {
    if (!ready) return;
    setBusy(true);
    try {
      const a = document.createElement("a");
      a.download = `vitrine-${template.id}.png`;
      a.href = ref.current.toDataURL("image/png");
      a.click();
      notify("Arte exportada em PNG. Pronta para a sua vitrine.");
    } catch {
      notify("Não foi possível exportar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        label="SEU ESTÚDIO DE ARTES"
        title="Uma ideia bonita merece aparecer."
        text="Escolha um modelo, preencha sua oferta e baixe sua arte em alta resolução."
      />
      <div className="studio-grid">
        <div className="panel">
          <h2>01 · Dê a sua identidade</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(template.id);
            }}
          >
            <ProductFields data={data} setData={setData} />
            <label>
              Fotos dos seus produtos (até 3)
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []).slice(0, 3);
                  if (!files.length) return;
                  if (files.some(f => !["image/png", "image/jpeg", "image/webp"].includes(f.type) || f.size > 8 * 1024 * 1024)) {
                    notify("Use uma imagem PNG, JPG ou WebP de até 8 MB.");
                    return;
                  }
                  removePhotos();
                  const urls = files.map(f => URL.createObjectURL(f));
                  photoUrls.current = urls;
                  setPhotos(urls);
                  e.target.value = "";
                }}
              />
            </label>
            {photos.length > 0 && <div className="photo-order">{photos.map((url,index)=><div key={url}><img src={url} alt={`Foto ${index+1}`} /><span>{index===0?'Principal':`Detalhe ${index+1}`}</span><button type="button" disabled={index===0} onClick={()=>setPhotos(current=>{const next=[...current];[next[index-1],next[index]]=[next[index],next[index-1]];return next})} aria-label={`Mover foto ${index+1} para cima`}>↑</button><button type="button" disabled={index===photos.length-1} onClick={()=>setPhotos(current=>{const next=[...current];[next[index+1],next[index]]=[next[index],next[index+1]];return next})} aria-label={`Mover foto ${index+1} para baixo`}>↓</button><button type="button" onClick={()=>{URL.revokeObjectURL(url);photoUrls.current=photoUrls.current.filter(x=>x!==url);setPhotos(photos.filter((_,i)=>i!==index))}}>Remover</button></div>)}</div>}
            {photos.length > 1 && <label>Posição das fotos<select value={placement} onChange={e=>setPlacement(e.target.value)}><option value="mosaico">Mosaico · principal + detalhes</option><option value="automatico">Uma foto em destaque</option></select></label>}
            {photos.length > 0 && (
              <button
                className="text-link"
                type="button"
                onClick={removePhotos}
              >
                Remover todas as fotos
              </button>
            )}
            <small className="muted">
              As fotos ficam no seu navegador e entram no PNG. Elas não são salvas com a
              campanha.
            </small>
            <h2>02 · Escolha a composição</h2>
            <label>
              Formato
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="todos">Todos os formatos</option>
                <option value="quadrado">Feed · 1080 × 1080</option>
                <option value="story">Story · 1080 × 1920</option>
                <option value="retrato">Retrato · 1080 × 1350</option>
              </select>
            </label>
            <div className="template-picker">
              {library.templates
                .filter((t) => filter === "todos" || t.format === filter)
                .map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => setId(t.id)}
                    className={template.id === t.id ? "selected" : ""}
                    aria-pressed={template.id === t.id}
                    title={t.name + " · " + t.format}
                  >
                    <span style={{ background: t.bg, color: t.fg }}>
                      ✳︎<small>{t.layout}</small>
                    </span>
                    <small>
                      {t.theme} · {t.format}
                    </small>
                  </button>
                ))}
            </div>
            {!paid && (
              <small className="muted">
                3 modelos na amostra. Pacotes com 12 ou 36 opções.
              </small>
            )}
            <Button type="submit" className="secondary">
              <Save size={17} />
              {paid ? "Salvar campanha" : "Liberar campanhas salvas"}
            </Button>
          </form>
        </div>
        <div className="preview-panel">
          <div className="preview-header">
            <span>PRÉVIA DA SUA ARTE</span>
            <span>
              {template.format === "story"
                ? "1080 × 1920"
                : template.format === "retrato"
                  ? "1080 × 1350"
                  : "1080 × 1080"}{" "}
              PX
            </span>
          </div>
          <div className="canvas-wrap">
            <canvas ref={ref} aria-label="Prévia da arte personalizada" />
          </div>
          <Button
            disabled={
              !ready ||
              busy ||
              !data.store.trim() ||
              !data.product.trim() ||
              Number(data.price) <= 0
            }
            onClick={exportPNG}
          >
            <Download size={18} />
            {busy ? "Exportando…" : "Baixar minha arte em PNG"}
          </Button>
          <small>
            Confira o produto, preço e condições antes de publicar.
            <br />A fotografia é decorativa; ela não representa o seu produto.
          </small>
        </div>
      </div>
    </>
  );
}
function CopyStudio({ data, setData, save }) {
  const { user, config, notify } = useApp();
  const [result, setResult] = useState(null),
    [busy, setBusy] = useState(false),
    [ai, setAi] = useState(false),
    [error, setError] = useState("");
  async function create(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      setResult(
        await api("/copy", {
          method: "POST",
          body: { ...data, price: Number(data.price), useAI: ai },
        }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHeading
        label="ASSISTENTE DE TEXTOS"
        title="Encontre as palavras. Mantenha seu jeito."
        text="Crie uma legenda e uma mensagem prontas para revisar, copiar e usar."
      />
      <div className="studio-grid">
        <div className="panel">
          <form onSubmit={create}>
            <ProductFields data={data} setData={setData} />
            <label>
              Tom de voz
              <select
                value={data.tone}
                onChange={(e) => setData({ ...data, tone: e.target.value })}
              >
                <option value="acolhedor">Acolhedor · próximo e gentil</option>
                <option value="direto">Direto · curto e objetivo</option>
                <option value="elegante">
                  Elegante · cuidado nos detalhes
                </option>
              </select>
            </label>
            <label>
              Objetivo
              <select
                value={data.objective}
                onChange={(e) =>
                  setData({ ...data, objective: e.target.value })
                }
              >
                <option value="apresentar">Apresentar meu produto</option>
                <option value="retomar">Retomar uma conversa</option>
                <option value="agradecer">Agradecer uma compra</option>
              </select>
            </label>
            <label className="checkbox ai-toggle">
              <input
                type="checkbox"
                checked={ai}
                disabled={user.plan !== "completo"}
                onChange={(e) => setAi(e.target.checked)}
              />
              <span>
                <strong>Personalizar com IA</strong>
                <small>
                  {user.plan !== "completo"
                    ? "Disponível no pacote Completo"
                    : config.aiConfigured
                      ? "Até 20 adaptações por dia"
                      : "Em preparação · modelos prontos disponíveis"}
                </small>
              </span>
              <Sparkles size={18} />
            </label>
            <small className="muted">
              Envie apenas informações do produto. Não inclua dados pessoais de
              clientes.
            </small>
            {error && (
              <div role="alert" className="notice error">
                {error}
              </div>
            )}
            <Button disabled={busy}>
              {busy ? (
                <LoaderCircle className="spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}{" "}
              {busy ? "Preparando suas palavras…" : "Criar meus textos"}
            </Button>
          </form>
        </div>
        <div className="copy-results">
          {result ? (
            <>
              <div className="result-label">
                <span className="pill">
                  {result.source === "gemini"
                    ? "ADAPTADO COM GEMINI"
                    : "CRIADO COM MODELO PRONTO"}
                </span>
              </div>
              {result.notice && <div className="notice">{result.notice}</div>}
              {[
                ["headline", "Título da campanha"],
                ["caption", "Legenda para Instagram"],
                ["whatsapp", "Mensagem para WhatsApp"],
                ["cta", "Chamada para ação"],
              ].map(([key, t]) => (
                <article className="panel copy-card" key={key}>
                  <div>
                    <h3>{t}</h3>
                    <button
                      className="icon-btn"
                      aria-label={"Copiar " + t}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(result.copy[key]);
                          notify("Texto copiado.");
                        } catch {
                          notify("Selecione o texto e copie manualmente.");
                        }
                      }}
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                  <p>{result.copy[key]}</p>
                </article>
              ))}
              <div className="button-row">
                <Button
                  className="secondary"
                  onClick={() =>
                    download(
                      Object.entries(result.copy)
                        .map(([k, v]) => `${k}\n${v}`)
                        .join("\n\n"),
                      "minha-campanha.txt",
                      "text/plain",
                    )
                  }
                >
                  <Download size={16} />
                  Baixar textos
                </Button>
                <Button className="secondary" onClick={() => save()}>
                  <Save size={16} />
                  Salvar dados da campanha
                </Button>
              </div>
            </>
          ) : (
            <div className="copy-empty">
              <span className="large-spark">✳︎</span>
              <h2>
                O próximo “me conta mais”
                <br />
                pode começar aqui.
              </h2>
              <p>
                Conte um pouco sobre sua oferta.
                <br />
                Vamos ajudar com as primeiras palavras.
              </p>
            </div>
          )}
        </div>
      </div>
      <MessageLibrary data={data} />
    </>
  );
}
function MessageLibrary({ data }) {
  const { notify } = useApp();
  const [items, setItems] = useState([]);
  useEffect(() => {
    api("/library")
      .then((r) => setItems(r.sequences))
      .catch(() => {});
  }, []);
  return (
    <>
      <div className="section-subhead">
        <h2>Uma mensagem para cada momento</h2>
        <span>BIBLIOTECA INCLUÍDA</span>
      </div>
      <div className="message-library">
        {items.map((s) => {
          const text = s.text
            .replaceAll("{loja}", data.store)
            .replaceAll("{produto}", data.product)
            .replaceAll("{preco}", money(data.price));
          return (
            <article className="panel" key={s.id}>
              <h3>{s.name}</h3>
              <small>{s.description}</small>
              <p>{text}</p>
              <button
                className="text-link"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(text);
                    notify("Mensagem copiada.");
                  } catch {
                    notify("Selecione o texto e copie manualmente.");
                  }
                }}
              >
                Copiar mensagem <Copy size={14} />
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}
function Margin() {
  const [v, setV] = useState({
    price: 59.9,
    cost: 25,
    packaging: 3,
    shipping: 0,
    tax: 6,
    fee: 4,
    discount: 0,
  });
  const set = (k, x) => setV({ ...v, [k]: Number(x) });
  const net = v.price * (1 - v.discount / 100),
    fixed = v.cost + v.packaging + v.shipping,
    variable = (net * (v.tax + v.fee)) / 100,
    profit = net - fixed - variable,
    margin = net > 0 ? (profit / net) * 100 : 0,
    breakeven =
      v.tax + v.fee < 100 ? fixed / (1 - (v.tax + v.fee) / 100) : null;
  return (
    <>
      <PageHeading
        label="UMA OFERTA BOA TAMBÉM PARA VOCÊ"
        title="Antes do desconto, confira a margem."
        text="Simule os custos por unidade e veja quanto sobra da sua venda."
      />
      <div className="studio-grid">
        <div className="panel">
          <div className="form-grid">
            {[
              ["price", "Preço de venda (R$)"],
              ["cost", "Custo do produto (R$)"],
              ["packaging", "Embalagem (R$)"],
              ["shipping", "Frete pago por você (R$)"],
              ["tax", "Impostos (%)"],
              ["fee", "Taxas de pagamento (%)"],
              ["discount", "Desconto (%)"],
            ].map(([k, t]) => (
              <label key={k}>
                {t}
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  max={["tax", "fee", "discount"].includes(k) ? 100 : 999999}
                  value={v[k]}
                  onChange={(e) =>
                    set(
                      k,
                      Math.min(
                        Math.max(Number(e.target.value), 0),
                        ["tax", "fee", "discount"].includes(k) ? 100 : 999999,
                      ),
                    )
                  }
                />
              </label>
            ))}
          </div>
          <small className="muted">
            Use as taxas reais do seu negócio. Este cálculo não inclui custos
            fixos, aquisição de clientes ou custos não informados.
          </small>
        </div>
        <div className={"margin-result " + (profit < 0 ? "negative" : "")}>
          <p className="eyebrow light">SOBRA ESTIMADA POR VENDA</p>
          <strong>{money(profit)}</strong>
          <span>
            {margin.toFixed(1).replace(".", ",")}% de margem de contribuição
          </span>
          <div>
            <p>
              Preço após desconto<b>{money(net)}</b>
            </p>
            <p>
              Produto + embalagem + frete<b>{money(fixed)}</b>
            </p>
            <p>
              Impostos + taxas<b>{money(variable)}</b>
            </p>
            <p>
              Preço mínimo sem desconto
              <b>{breakeven !== null ? money(breakeven) : "Taxas inviáveis"}</b>
            </p>
          </div>
          <p className="margin-note">
            {profit < 0
              ? "Essa oferta está abaixo dos custos informados. Reveja o preço ou o desconto."
              : "Essa é a margem de contribuição estimada, antes dos custos fixos. Não é o lucro líquido."}
          </p>
        </div>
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
          <p>Exporte seus dados e campanhas em um arquivo JSON.</p>
          <Button
            className="secondary"
            onClick={async () => {
              try {
                download(
                  JSON.stringify(await api("/account/export"), null, 2),
                  "meus-dados-vitrine.json",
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
                Remove seu perfil, campanhas e preferências. Registros
                financeiros sujeitos a retenção legal são preservados.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    !confirm(
                      "Excluir sua conta e campanhas? Esta ação não pode ser desfeita.",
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
          <span>Campanhas criadas</span>
          <strong>{stats?.campaigns}</strong>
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
            O Gemini só adapta textos curtos. Os modelos funcionam sem uma
            chave.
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
