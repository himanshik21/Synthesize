const KEY = "sz-client-id";

/** Anonymous, per-browser identity. History on the server is scoped to it. */
export function getClientId() {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}
