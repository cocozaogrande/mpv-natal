import {templates,sequences,calendar,draftCopy} from "../server/catalog.js";
const demoUser={id:"demo",name:"Ateliê Aurora Demo",email:"demo@vitrinedenatal.local",role:"user",plan:"completo",emailVerified:true};
function demoApi(path,options){const method=options.method||"GET";const read=(key,initial)=>JSON.parse(localStorage.getItem(key)||JSON.stringify(initial));const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 if(path==="/library")return {templates,sequences,calendar,completed:read("vitrine-demo-calendar",[])};
 if(path==="/campaigns"&&method==="GET")return {campaigns:read("vitrine-demo-campaigns",[])};
 if(path==="/campaigns"&&method==="POST"){const campaigns=read("vitrine-demo-campaigns",[]);const id=crypto.randomUUID();campaigns.unshift({id,...options.body,created:Date.now()});write("vitrine-demo-campaigns",campaigns);return {id};}
 if(path.startsWith("/campaigns/")&&method==="DELETE"){write("vitrine-demo-campaigns",read("vitrine-demo-campaigns",[]).filter(c=>c.id!==path.split("/").at(-1)));return {ok:true};}
 if(path.startsWith("/checklist/")&&method==="PUT"){const day=path.split("/").at(-1);const current=read("vitrine-demo-calendar",[]);write("vitrine-demo-calendar",options.body.done?[...new Set([...current,day])]:current.filter(x=>x!==day));return {ok:true};}
 if(path==="/copy")return {copy:draftCopy(options.body),source:"modelo",notice:"Demonstração: a IA real será ativada com sua chave Gemini."};
 if(path==="/me")return {user:demoUser};
 if(path==="/auth/logout"){localStorage.removeItem("vitrine-demo-session");return {ok:true};}
 throw Error("Esta ação precisa de uma conta real. Configure o Supabase para ativá-la.");
}
let csrf;
let pending;
async function getToken() {
  if (csrf) return csrf;
  if (!pending)
    pending = fetch("/api/csrf", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((r) => (csrf = r.token))
      .finally(() => (pending = null));
  return pending;
}
export async function api(path, options = {}) {
  if(typeof window!=="undefined"&&localStorage.getItem("vitrine-demo-session")==="1"&&!['/config','/csrf'].includes(path))return demoApi(path,options);
  const method = options.method || "GET";
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (method !== "GET") headers["x-csrf-token"] = await getToken();
  const r = await fetch("/api" + path, {
    credentials: "same-origin",
    ...options,
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  let j;
  try {
    j = await r.json();
  } catch {
    throw Error("Não foi possível conectar ao servidor. Tente novamente.");
  }
  if (!r.ok) throw Error(j.error || "Não foi possível concluir.");
  return j;
}
export const money = (v) =>
  Number(v || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
export function download(data, name, type = "application/json") {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
