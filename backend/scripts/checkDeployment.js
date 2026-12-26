// Run with Node 24. No credentials or dependencies needed.
const base = new URL(process.argv[2] || "https://foodverse-mern-app.onrender.com").origin;
const origin = new URL(process.argv[3] || "https://food-verse-mern-app.vercel.app").origin;
async function check(path, method) {
  const headers = { Origin: origin };
  if (method === "OPTIONS") {
    headers["Access-Control-Request-Method"] = "GET";
    headers["Access-Control-Request-Headers"] = "authorization";
  }
  const res = await fetch(base + path, { method, headers, signal: AbortSignal.timeout(65000) });
  const routing = res.headers.get("x-render-routing");
  const cors = res.headers.get("access-control-allow-origin") === origin;
  console.log(method, path, res.status, routing || "", cors ? "CORS OK" : "missing or mismatched CORS");
  if (!res.ok || !cors) throw Error(routing || "Check service logs and FRONTEND_URL.");
  if (method === "GET") {
    const data = await res.json();
    if (path === "/health" ? data.status !== "ready" : !Array.isArray(data.data)) throw Error("Unexpected API response");
  }
}
try {
  await check("/health", "GET");
  for (const path of ["/api/food/list", "/api/user/me", "/api/cart/get", "/socket.io/?EIO=4&transport=polling"]) {
    await check(path, "OPTIONS");
  }
  await check("/api/food/list", "GET");
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
}
