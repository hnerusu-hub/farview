// Serves the site and asks an AI model to turn a sentence into filters.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const FILES = { "/": "index.html", "/data.js": "data.js", "/query.js": "query.js", "/app.js": "app.js", "/climate.js": "climate.js" };
let day = "", used = 0;

// SQLite needs Node 22.13 or newer; without it the site falls back to in-browser search.
let db, searchDeals;
try {
  const mod = await import("./db.js");
  db = mod.buildDatabase("farview.db");
  searchDeals = mod.searchDeals;
} catch (error) {
  console.warn("SQL search unavailable:", error.message);
}

createServer(async (req, res) => {
  const send = (code, body, type = "application/json") => {
    res.writeHead(code, { "content-type": type });
    res.end(body);
  };
  try {
    const url = new URL(req.url, "http://localhost");
    if (req.method === "GET" && url.pathname === "/api/search") {
      if (!db) return send(503, "{}");
      const started = performance.now();
      const rows = searchDeals(db, Object.fromEntries(url.searchParams));
      return send(200, JSON.stringify({ rows, ms: +(performance.now() - started).toFixed(1) }));
    }
    if (req.method === "GET" && FILES[req.url]) {
      const file = FILES[req.url];
      return send(200, await readFile(new URL(file, import.meta.url)), file.endsWith("js") ? "text/javascript" : "text/html");
    }
    if (req.method !== "POST" || req.url !== "/ask") return send(404, "{}");
    const today = new Date().toDateString();
    if (today !== day) { day = today; used = 0; }
    if (++used > 100) return send(429, "{}");
    let body = "";
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 4000) return send(413, "{}");
    }
    const { question, rows } = JSON.parse(body);
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 500,
        system: rows ? "In 2-3 plain sentences, explain these travel results and the main trade-off. Use only the rows given. No markdown." : `Turn the travel request into JSON only: {"month":1-12,"region":"any|Europe|Asia|Americas|Africa|Oceania","maxFare":0 if unset,"minTemp":Celsius or null}. Current month: ${new Date().getMonth() + 1}. warm=22, hot=28, mild=15.`,
        messages: [{ role: "user", content: String(question).slice(0, 240) + (rows ? "\nRows: " + JSON.stringify(rows).slice(0, 2000) : "") }],
      }),
    });
    if (!r.ok) return send(502, "{}");
    const text = (await r.json()).content.find((c) => c.type === "text").text;
    send(200, rows ? JSON.stringify({ note: text }) : text.match(/\{[\s\S]*\}/)[0]);
  } catch {
    send(500, "{}");
  }
}).listen(process.env.PORT || 3000);
