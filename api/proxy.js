// Vercel only: forwards /api/* to the Growth OS backend (env API_URL, e.g. https://growth-os-backend.onrender.com)
// so the browser stays same-origin, exactly like server.js does locally. No CORS setup needed.
const HOP = new Set(["host", "connection", "content-length", "transfer-encoding", "content-encoding", "keep-alive", "upgrade"]);

module.exports = async (req, res) => {
  const api = (process.env.API_URL || "").replace(/\/$/, "");
  if (!api) return res.status(500).json({ detail: "API_URL is not set on this Vercel project" });

  const url = new URL(req.url, "http://x");
  const path = url.searchParams.get("__path") || "";
  url.searchParams.delete("__path");
  url.searchParams.delete("path");  // Vercel also appends the rewrite capture as ?path=
  const target = `${api}/api/${path}${url.searchParams.toString() ? "?" + url.searchParams : ""}`;

  const headers = {};
  for (const [k, v] of Object.entries(req.headers)) if (!HOP.has(k) && !k.startsWith("x-vercel") && !k.startsWith("x-forwarded")) headers[k] = v;
  const body = ["GET", "HEAD"].includes(req.method) ? undefined
    : await new Promise((resolve, reject) => { const c = []; req.on("data", (d) => c.push(d)); req.on("end", () => resolve(Buffer.concat(c))); req.on("error", reject); });

  try {
    const r = await fetch(target, { method: req.method, headers, body });
    res.status(r.status);
    r.headers.forEach((v, k) => { if (!HOP.has(k)) res.setHeader(k, v); });
    res.send(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.status(502).json({ detail: "Can't reach the Growth OS backend. If it's on Render's free plan it may be waking up; try again in a minute." });
  }
};
