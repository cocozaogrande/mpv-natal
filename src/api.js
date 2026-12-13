const demoUser = {
  id: "demo",
  name: "Cozinha Demo",
  email: "teste@ceia.local",
  role: "user",
  plan: "completo",
  emailVerified: true,
};
function demoApi(path, options = {}) {
  const method = options.method || "GET";
  const read = (key, initial) =>
    JSON.parse(localStorage.getItem(key) || JSON.stringify(initial));
  const write = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));
  if (path === "/recipes")
    return fetch("/api/recipes").then(async (response) => {
      if (!response.ok) throw Error("Não foi possível carregar as receitas.");
      return response.json();
    });
  if (path === "/recipe-state" && method === "GET")
    return read("ceia-demo-state", { saved: [], checked: [] });
  if (path.startsWith("/recipe-state/") && method === "PUT") {
    const state = read("ceia-demo-state", { saved: [], checked: [] });
    const recipeId = path.split("/").at(-1);
    state.saved = state.saved.filter((item) => item.recipeId !== recipeId);
    state.saved.push({
      recipeId,
      favorite: Number(options.body.favorite),
      inMenu: Number(options.body.inMenu),
    });
    write("ceia-demo-state", state);
    return { ok: true };
  }
  if (path === "/shopping-check" && method === "PUT") {
    const state = read("ceia-demo-state", { saved: [], checked: [] });
    state.checked = options.body.done
      ? [...new Set([...state.checked, options.body.itemKey])]
      : state.checked.filter((key) => key !== options.body.itemKey);
    write("ceia-demo-state", state);
    return { ok: true };
  }
  if (path === "/me") return { user: demoUser };
  if (path === "/auth/logout") {
    localStorage.removeItem("ceia-demo-session");
    return { ok: true };
  }
  throw Error(
    "Esta ação precisa de uma conta real em um servidor com banco de dados persistente.",
  );
}
let csrf;
let pending;
async function getToken() {
  if (csrf) return csrf;
  if (!pending)
    pending = fetch("/api/csrf", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((result) => (csrf = result.token))
      .finally(() => (pending = null));
  return pending;
}
export async function api(path, options = {}) {
  if (
    typeof window !== "undefined" &&
    localStorage.getItem("ceia-demo-session") === "1" &&
    !["/config", "/csrf"].includes(path)
  )
    return demoApi(path, options);
  const method = options.method || "GET";
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (method !== "GET") headers["x-csrf-token"] = await getToken();
  const response = await fetch("/api" + path, {
    credentials: "same-origin",
    ...options,
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  let result;
  try {
    result = await response.json();
  } catch {
    throw Error("Não foi possível conectar ao servidor. Tente novamente.");
  }
  if (!response.ok) throw Error(result.error || "Não foi possível concluir.");
  return result;
}
export const money = (value) =>
  Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
export function download(data, name, type = "application/json") {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
