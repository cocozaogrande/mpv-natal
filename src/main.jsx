import React, { createContext, useContext } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { ChefHat } from "lucide-react";
import { plans } from "../server/catalog.js";
import Landing from "./Landing";
import "./styles.css";

const config = { plans, supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || "" };
const AppContext = createContext({ config });
export const useApp = () => useContext(AppContext);

export function Logo({ light = false }) {
  return (
    <Link to="/" className={"logo " + (light ? "light" : "")} aria-label="Ceia de Memórias, início">
      <span className="logo-symbol"><ChefHat size={22} /></span>
      <span>ceia<span className="logo-sub">DE MEMÓRIAS</span></span>
      <span className="brand-dot">✦</span>
    </Link>
  );
}

export function Button({ children, to, className = "", ...props }) {
  return to ? (
    <Link className={"btn " + className} to={to} {...props}>{children}</Link>
  ) : (
    <button className={"btn " + className} {...props}>{children}</button>
  );
}

function Legal({ privacy = false }) {
  return (
    <>
      <header className="simple-header"><Logo /><Button to="/" className="secondary">Voltar ao início</Button></header>
      <main className="legal shell" id="main">
        <p className="eyebrow">TRANSPARÊNCIA</p>
        <h1>{privacy ? "Política de privacidade" : "Termos de uso e compra"}</h1>
        {privacy ? (
          <>
            <h2>Dados e pagamento</h2>
            <p>Esta página apresenta a oferta. Se você escolher um plano, o pagamento será feito no checkout da Kiwify, sujeito à política de privacidade dessa plataforma. Não pedimos senha nem dados do cartão nesta página.</p>
            <h2>Contato</h2>
            <p>Para questões sobre seus dados, use o canal de suporte informado no checkout{config.supportEmail ? <> ou <a href={"mailto:" + config.supportEmail}>{config.supportEmail}</a></> : null}.</p>
          </>
        ) : (
          <>
            <h2>Planos</h2>
            <p>O Essencial inclui 250 receitas por R$ 14,90. O Completo inclui 500 receitas por R$ 19,99. Ambos são de pagamento único. As condições finais de compra e entrega são exibidas no checkout da Kiwify antes do pagamento.</p>
            <h2>Arrependimento</h2>
            <p>Você pode solicitar o direito de arrependimento em até 7 dias da compra pelo canal de suporte informado no checkout.</p>
          </>
        )}
        <Link to={privacy ? "/termos" : "/privacidade"}>{privacy ? "Consultar termos de uso" : "Consultar política de privacidade"} →</Link>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AppContext.Provider value={{ config }}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/termos" element={<Legal />} />
        <Route path="/privacidade" element={<Legal privacy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppContext.Provider>
  </BrowserRouter>,
);
