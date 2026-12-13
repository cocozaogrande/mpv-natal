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
