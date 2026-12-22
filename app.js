import { DESTINATIONS as D } from "./data.js";
import { fareFor, parseLocally, clean } from "./query.js";
const M = "January February March April May June July August September October November December".split(" ");
const PAGES = "Overview Explore Fares Seasons Planner Compare Assistant Data".split(" ");
const PROFILES = { "Budget vacationer": [7, 2, 2800], Student: [11, 1, 1900], Family: [7, 4, 5200], Business: [3, 1, 1700] };
const s = { month: 3, region: "any", tag: "any", max: 1300, q: "", sort: "score", dest: "LIS", nights: 7, people: 2, budget: 2800, a: "LIS", b: "BCN", c: "OAX", ask: "", answer: "" };
const $ = (x) => document.querySelector(x), avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
const clamp = (n) => Math.min(1, Math.max(0, n)), money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const by = (code) => D.find((d) => d.code === code);
function row(d, month = s.month, nights = 6, people = 2, budget = 0) {
  const fares = M.map((_, i) => fareFor(d, i + 1)), fare = fares[month - 1], mean = avg(fares), temp = d.temp[month - 1];
  const total = fare * people + d.daily * nights * people;
  const score = Math.round(100 * (0.42 * clamp(0.5 + ((mean - fare) / mean) * 1.6) + 0.38 * clamp(1 - Math.abs(temp - 23) / 18) + 0.2 * (budget ? clamp(1 - (total - budget) / budget) : 0.62)));
  return { ...d, ...d.months[month - 1], fares, fare, mean, temp, total, score, delta: Math.round((100 * (fare - mean)) / mean) };
}
const all = () => D.map((d) => row(d)).sort((a, b) => b.score - a.score);
const sel = (k, opts) => `<select data-k="${k}" aria-label="${k}">${opts.map(([v, t]) => `<option value="${v}" ${v == s[k] ? "selected" : ""}>${t}</option>`).join("")}</select>`;
const month = () => sel("month", M.map((m, i) => [i + 1, m]));
const dest = (k) => sel(k, D.map((d) => [d.code, d.name]));
const head = (lab, title, text) => `<div class="row" style="justify-content:space-between"><span class="lab">${lab}</span>${month()}</div><h1>${title}</h1><p>${text}</p>`;
const stat = (l, v, n, c = "") => `<div class="panel"><small>${l}</small><span class="big ${c}">${v}</span><small>${n}</small></div>`;
const list = (rows) => rows.map((r, i) => `<a class="li" href="#d/${r.code}"><small>${String(i + 1).padStart(2, "0")}</small><div>${r.name} <small>${r.country}</small><br><small>$${r.fare} · ${r.temp}°C · ${r.region}</small></div><span class="bar"><i style="width:${r.score}%"></i></span><b>${r.score}</b></a>`).join("") || "<p>Nothing matches. Relax one filter.</p>";
const bars = (v) => `<div class="bars">${v.map((f, i) => `<div class="${i + 1 == s.month ? "on" : ""}" title="${M[i]}: $${f}"><small>${i + 1 == s.month ? f : ""}</small><i style="height:${20 + (90 * (f - Math.min(...v))) / (Math.max(...v) - Math.min(...v) || 1)}px"></i><small>${M[i][0]}</small></div>`).join("")}</div>`;
function line(v, mean) {
  const lo = Math.min(...v), hi = Math.max(...v), x = (i) => 40 + (i / 11) * 586, y = (n) => 16 + (1 - (n - lo) / (hi - lo || 1)) * 168;
  const path = v.map((n, i) => `${i ? "L" : "M"}${x(i)} ${y(n)}`).join(" ");
  return `<svg viewBox="0 0 640 210" role="img" aria-label="Twelve month fare curve" font-size="10">
    ${[16, 100, 184].map((h) => `<path d="M40 ${h}H626" stroke="#ffffff12"/>`).join("")}
    ${[hi, Math.round((hi + lo) / 2), lo].map((n) => `<text x="32" y="${y(n) + 3}" text-anchor="end" fill="#ffffff55">$${n}</text>`).join("")}
    <path d="${path}L626 184L40 184Z" fill="#d1a86622"/><path d="${path}" fill="none" stroke="#d1a866" stroke-width="1.6"/>
    <path d="M40 ${y(mean)}H626" stroke="#6da698" stroke-dasharray="3 3"/><path d="M${x(s.month - 1)} 16V184" stroke="#d1a86655"/>
    ${v.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="${i + 1 == s.month ? 3.4 : 2}" fill="${i + 1 == s.month ? "#d1a866" : "#6da698"}"><title>${M[i]}: $${n}</title></circle><text x="${x(i)}" y="202" text-anchor="middle" fill="${i + 1 == s.month ? "#d1a866" : "#ffffff55"}">${M[i].slice(0, 3).toUpperCase()}</text>`).join("")}</svg>`;
}
const xy = (lat, lon) => [((lon + 180) / 360) * 100, ((90 - lat) / 180) * 50];
function map(rows) {
  const [hx, hy] = xy(40.7, -74);
  return `<svg viewBox="0 0 100 50">${rows.slice(0, 4).map((r) => { const [x, y] = xy(r.lat, r.lon); return `<path d="M${hx} ${hy}Q${(x + hx) / 2} ${Math.min(y, hy) - Math.abs(x - hx) * 0.22} ${x} ${y}" fill="none" stroke="#d1a866" stroke-width=".2" stroke-dasharray="1"/>`; }).join("")}${rows.map((r, i) => { const [x, y] = xy(r.lat, r.lon); return `<circle cx="${x}" cy="${y}" r="${i ? 0.8 : 1.4}" fill="${i ? "#6da698" : "#d1a866"}"><title>${r.name}</title></circle>`; }).join("")}<circle cx="${hx}" cy="${hy}" r="1" fill="#fff"/></svg><small>Origin · New York</small>`;
}
let saved = [];
try { saved = JSON.parse(localStorage.getItem("farview.shortlist")) || []; } catch {}
const top = (lab, title, text, ctl = month()) => `<div class="row between"><span class="lab">${lab}</span><div class="row">${ctl}</div></div><h1>${title}</h1><p>${text}</p>`;
const band = (t) => t >= 28 ? "Hot" : t >= 22 ? "Warm" : t >= 15 ? "Mild" : t >= 8 ? "Cool" : "Cold";
const pct = (n) => (n > 0 ? "+" : "") + n + "%";
const sub = (t, n) => `<h2>${t}</h2><small>${n}</small>`;
const item = (l, ls, r, rs = "") => `<div class="li"><div>${l}<br><small>${ls}</small></div><div class="r">${r}<br><small>${rs}</small></div></div>`;
const card = (r) => `<div class="panel card"><a href="#d/${r.code}"><div class="row between"><small>${r.country} · ${r.code}</small><span class="r idx">${r.score}<br><small>index</small></span></div><h2>${r.name}</h2><p>${r.blurb}</p></a><div class="foot"><span>${money(r.fare)}<br><small>${pct(r.delta)} vs year</small></span><span class="sea">${r.temp}°C<br><small>${band(r.temp)}</small></span><button data-save="${r.code}" aria-label="Save ${r.name}" class="${saved.includes(r.code) ? "o" : ""}">${saved.includes(r.code) ? "★" : "☆"}</button></div></div>`;
const slide = (k, label, min, max, step, shown) => `<div class="row between"><small>${label}</small><b>${shown}</b></div><input type="range" data-k="${k}" aria-label="${label}" min="${min}" max="${max}" step="${step}" value="${s[k]}">`;
const views = {
  overview() {
    const r = all(), fares = r.map((x) => x.fare).sort((a, b) => a - b), low = r.find((x) => x.fare === fares[0]);
    const curve = M.map((_, i) => avg(D.map((d) => fareFor(d, i + 1))));
    return top(`Opportunity index · ${M[s.month - 1]} window`, "Where the fare curve breaks in your favour.", `A ranked read of 28 destinations against modelled round-trip fares, seasonal comfort and trip budget — scored for ${M[s.month - 1]}, not for the brochure.`) +
      `<div class="row"><a class="btn pri" href="#assistant">✦ Ask the assistant ↗</a><a class="btn" href="#explore">Explore the catalogue</a></div><div class="g">${stat("Top opportunity", r[0].score + " <small>/ 100</small>", r[0].name, "o")}${stat("Lowest fare", "$" + low.fare, low.name + " round trip")}${stat("Median fare", "$" + fares[14], "Across 28 routes")}${stat("Warm picks", r.filter((x) => x.temp >= 22).length + " <small>of 28</small>", "22°C or above")}</div>
      <div class="two"><div class="panel">${sub("Ranked opportunities", "Fare advantage · comfort · budget fit")}${list(r.slice(0, 8))}</div><div><div class="panel">${sub("Fare signal", "12-month model")}${bars(curve)}<p>Network average dips at $${Math.min(...curve)} and peaks at $${Math.max(...curve)}.</p></div><div class="panel">${sub("Signal map", "Schematic")}${map(r)}</div></div></div>`;
  },
  explore() {
    const q = s.q.toLowerCase(), key = [s.month, s.region, s.tag, s.max].join();
    if (s.sqlKey !== key) { s.sqlKey = key; sqlSearch(key); }
    const inSql = (x) => s.sql.codes.has(x.code);
    const inBrowser = (x) => (s.region === "any" || x.region === s.region) && (s.tag === "any" || x.tags.includes(s.tag)) && (s.max >= 1300 || x.fare <= s.max);
    const r = all().filter((x) => (s.sql ? inSql(x) : inBrowser(x)) && `${x.name} ${x.country} ${x.tags}`.toLowerCase().includes(q));
    if (s.sort !== "score") r.sort((a, b) => s.sort === "temp" ? b.temp - a.temp : s.sort === "name" ? a.name.localeCompare(b.name) : a[s.sort] - b[s.sort]);
    const opts = (first, label, v) => [[first, label], ...v.map((x) => [x, x])];
    return top("Explore · catalogue query", "Filter the whole catalogue, one month at a time.", "Every filter narrows the fare and season data, then the surviving destinations are scored.") +
      `<div class="panel"><div class="g"><input data-k="q" placeholder="Search place or interest" value="${s.q.replace(/[<>"&]/g, "")}">${sel("region", opts("any", "All regions", ["Europe", "Asia", "Americas", "Africa", "Oceania"]))}${sel("tag", opts("any", "Any interest", [...new Set(D.flatMap((d) => d.tags))].sort()))}<div>${slide("max", "Max fare", 300, 1300, 25, s.max >= 1300 ? "any" : "$" + s.max)}</div></div>
      <div class="row between"><div class="row">${[["score", "Opportunity"], ["fare", "Lowest fare"], ["total", "Trip total"], ["temp", "Warmest"], ["name", "A–Z"]].map(([v, t]) => `<button class="pill ${s.sort === v ? "on" : ""}" data-sort="${v}">${t}</button>`).join("")}</div><div class="row"><small>${r.length} of 28 · ${s.sql ? s.sql.ms + " ms · SQL" : "in browser"}</small><button class="pill" data-reset="1">↺ Reset</button></div></div></div>
      <div class="cards">${r.map(card).join("") || "<p>No destination clears every filter.</p>"}</div>`;
  },
  fares() {
    const r = row(by(s.dest)), lo = Math.min(...r.fares), hi = Math.max(...r.fares);
    const cell = (l, v, n) => `<div><small>${l}</small><br>${money(v)}<br><small>${n}</small></div>`;
    return top("Fare intelligence · 12-month model", "One route, twelve months, no guessing.", "A modelled round-trip price for every destination and month, measured against its annual average.", dest("dest") + month()) +
      `<div class="two wide"><div class="panel"><div class="row between"><div>${sub(`${r.name} <small>${r.code}</small>`, "Round trip · annual mean " + money(r.mean))}</div><div class="r"><span class="idx o">${money(r.fare)}</span><br><small>${M[s.month - 1]} · ${pct(r.delta)} vs year</small></div></div>${line(r.fares, r.mean)}<div class="g">${cell("Cheapest", lo, M[r.fares.indexOf(lo)])}${cell("Dearest", hi, M[r.fares.indexOf(hi)])}${cell("Spread", hi - lo, "Season window")}</div></div>
      <div class="panel">${sub(M[s.month - 1] + " route table", "Sorted by fare · 28 routes")}<div class="scroll">${all().sort((a, b) => a.fare - b.fare).map((x) => item(x.name, `${x.code} · ${x.airline}`, money(x.fare), pct(x.delta))).join("")}</div></div></div>`;
  },
  seasons() {
    const col = (t) => `hsl(${205 - ((t + 6) / 40) * 185} 42% ${26 + ((t + 6) / 40) * 16}%)`;
    return top("Seasonal outlook · average daytime temperature", "Pick the month the weather already agrees with.", "Read across for a place, down for a month. Click a month to sort by it.", `<small>${M[s.month - 1]} column highlighted</small>`) +
      `<div class="panel"><table class="heat"><tr><th><small>Destination</small></th>${M.map((m, i) => `<th><button class="pill ${i + 1 == s.month ? "on" : ""}" data-month="${i + 1}">${m.slice(0, 3)}</button></th>`).join("")}<th><small>Year</small></th></tr>${[...D].sort((a, b) => b.temp[s.month - 1] - a.temp[s.month - 1]).map((d) => `<tr><td>${d.name}<br><small>${d.country}</small></td>${d.temp.map((t, i) => `<td><span class="${i + 1 == s.month ? "on" : ""}" style="background:${col(t)}">${t}</span></td>`).join("")}<td>${avg(d.temp)}°</td></tr>`).join("")}</table></div>`;
  },
  planner() {
    const d = by(s.dest), r = row(d, s.month, s.nights, s.people, s.budget), ground = d.daily * s.nights * s.people;
    const parts = [["Airfare", r.fare * s.people, "#d1a866"], ["Lodging", ground * 0.6, "#6da698"], ["Meals", ground * 0.27, "#6b93aa"], ["Activities", ground * 0.13, "#cf7a63"]];
    const fit = Math.round((100 * r.total) / s.budget);
    const alt = D.map((x) => row(x, s.month, s.nights, s.people, s.budget)).filter((x) => x.total <= s.budget && x.code !== r.code).sort((a, b) => b.score - a.score).slice(0, 3);
    return top("Trip planner · budget model", "Turn a budget into a trip you can actually take.", "Set who is going, how long and how much, and every destination is costed against it.") +
      `<div class="row">${Object.entries(PROFILES).map(([p, v]) => `<button class="pill ${v.join() === [s.nights, s.people, s.budget].join() ? "on" : ""}" data-p="${p}">${p} · ${v[1]} · ${v[0]}n</button>`).join("")}</div>
      <div class="two flip"><div class="panel"><small>Destination</small><br>${dest("dest")}${slide("people", "Travellers", 1, 8, 1, s.people)}${slide("nights", "Nights", 2, 21, 1, s.nights)}${slide("budget", "Budget", 600, 9000, 100, money(s.budget))}<p>Airfare plus modelled ground costs; taxes, baggage and insurance are excluded.</p></div>
      <div><div class="panel"><div class="row between"><div>${sub(d.name, `${M[s.month - 1]} · ${s.people} travellers · ${s.nights} nights`)}</div><div class="r"><span class="idx">${money(r.total)}</span><br><small>${fit <= 100 ? 100 - fit + "% under budget" : fit - 100 + "% over budget"}</small></div></div><div class="meter"><i style="width:${Math.min(100, fit)}%;background:${fit <= 100 ? "#6da698" : "#cf7a63"}"></i></div><div class="meter">${parts.map(([, v, c]) => `<i style="width:${(100 * v) / r.total}%;background:${c}"></i>`).join("")}</div>${parts.map(([n, v, c]) => `<div class="row between"><span><b style="color:${c}">●</b> ${n}</span>${money(v)}</div>`).join("")}<div class="row between"><span>Total</span><span class="o">${money(r.total)}</span></div></div>
      <div class="panel">${sub("Within your budget, in " + M[s.month - 1], "Ranked by opportunity index")}${alt.map((x) => item(x.name, `${x.temp}°C · ${band(x.temp)} · $${x.fare} fare`, money(x.total), money(s.budget - x.total) + " spare")).join("") || "<p>Nothing clears this budget.</p>"}</div></div></div>`;
  },
  compare() {
    const r = ["a", "b", "c"].filter((k) => s[k]).map((k) => row(by(s[k])));
    const line = (label, get, show, best) => { const v = r.map(get), win = best && best(v); return `<tr><td>${label}</td>${v.map((x) => `<td><span class="${x === win ? "win" : ""}">${show(x)}</span></td>`).join("")}</tr>`; };
    const min = (v) => Math.min(...v), max = (v) => Math.max(...v);
    const pick = (k) => sel(k, [["", "None"], ...D.map((d) => [d.code, d.name])]);
    return top("Compare · side by side", "Put three destinations on the same scale.", "Same month, same party, same nights. The winner in each row is marked.") +
      `<div class="panel row"><small>Shortlist</small>${saved.map((c) => `<button class="pill" data-add="${c}">${by(c).name}</button>`).join("") || "<span>Nothing pinned yet — tap the star on any destination.</span>"}</div><div class="panel g">${pick("a")}${pick("b")}${pick("c")}</div>
      <div class="panel"><table><tr><th><small>Metric</small></th>${r.map((x) => `<th><h2>${x.name}</h2><small>${x.country} · ${M[s.month - 1]}</small></th>`).join("")}</tr>${line("Opportunity index", (x) => x.score, String, max)}${line("Round-trip fare", (x) => x.fare, money, min)}${line("vs annual mean", (x) => x.delta, pct, min)}${line("Average temp", (x) => x.temp, (v) => v + "°C", (v) => [...v].sort((a, b) => Math.abs(a - 23) - Math.abs(b - 23))[0])}${line("Ground cost / night", (x) => x.daily, money, min)}${line("Trip total", (x) => x.total, money, min)}${r.every((x) => x.rain) ? line("Wet days", (x) => x.rain[s.month - 1], String, min) : ""}${line("Airline", (x) => x.airline, String)}${line("Routing", (x) => x.stops, (v) => v ? v + " stop" : "Nonstop")}</table></div>`;
  },
  assistant() {
    const ex = ["Warm places under $600 in March", "Cheap European city for a student in May", "Family beach trip in July with mild weather", "Quick 3-night business trip somewhere nonstop"];
    return top("Assistant · natural-language filters", "Ask in a sentence. Get a query, not a guess.", "Your words become filters — month, region, fare ceiling, temperature floor — that run against the same data as every screen.", "") +
      `<form class="panel row"><input name="q" required maxlength="240" style="flex:1" placeholder="warm places under $600 in March" value="${s.ask.replace(/[<>"&]/g, "")}"><button class="pri">↵ Ask</button></form><div id="out">${s.answer || `<div class="panel"><small>Try one of these</small><div class="g">${ex.map((e) => `<button data-ex="${e}">${e}</button>`).join("")}</div></div>`}</div>`;
  },
  data() {
    const fares = D.flatMap((d) => M.map((_, i) => fareFor(d, i + 1))), bad = D.filter((d) => d.temp.length !== 12).length;
    const kv = (a) => a.map(([k, v]) => `<div class="li"><div>${k}</div>${v}</div>`).join("");
    const steps = [["Ingest", "A catalogue of 28 destinations with climate and monthly fares."], ["Validate", "Checks twelve-month coverage and missing fares."], ["Model", "Each row is scored on fare advantage, comfort and budget fit."], ["Serve", "Month, region and fare filters narrow the results."], ["Ask", "A sentence becomes those same filters."]];
    return top("Data · pipeline", "Where the numbers come from.", "A sample model for demonstration, not live airfare or verified climate records.", "") +
      `<div class="g">${steps.map(([t, x], i) => `<div class="panel"><small class="o">0${i + 1}</small><br>${t}<p>${x}</p></div>`).join("")}</div><div class="two"><div class="panel"><h2>Row counts</h2>${kv([["Destinations", D.length], ["Fare values", fares.length], ["Climate values", D.length * 12], ["Mean modelled fare", "$" + avg(fares)], ["Fare range", `$${Math.min(...fares)} – $${Math.max(...fares)}`]])}</div><div class="panel"><h2>Quality checks</h2>${kv([["Incomplete years", bad + (bad ? " · review" : " · pass")], ["Null fares", fares.filter((f) => !f).length + " · pass"]])}</div></div>
      <div class="panel"><h2>Field mapping</h2><table><tr><th>Field</th><th>Type</th><th>Origin</th></tr>${[["name / code / region", "string", "City catalogue"], ["daily", "number (USD)", "Ground cost assumption"], ["fare", "number (USD)", "Modeled monthly round-trip fare"], ["airline / stops", "string · number", "Monthly fare table"], ["temp[12]", "number (°C)", "Climate averages"]].map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
  },
};
function detail(code) {
  const r = row(by(code) || D[0]);
  return top(`${r.country} · ${r.region} · ${r.code}`, r.name, r.blurb) + `<div class="g">${stat("Opportunity", r.score, "/ 100", "o")}${stat("Fare", money(r.fare), pct(r.delta) + " vs year")}${stat("Temperature", r.temp + "°", band(r.temp))}${stat("Trip total", money(r.total), "2 people, 6 nights")}</div><div class="panel"><h2>Fare curve</h2>${line(r.fares, r.mean)}</div>`;
}
// Asks the server to run the search as a SQL query; the page falls back to filtering in the browser.
async function sqlSearch(key) {
  try {
    const p = new URLSearchParams({ month: s.month, region: s.region, tag: s.tag, maxFare: s.max >= 1300 ? 0 : s.max });
    const res = await fetch("api/search?" + p);
    if (!res.ok) throw 0;
    const { rows, ms } = await res.json();
    s.sql = { codes: new Set(rows.map((r) => r.code)), ms };
  } catch { s.sql = null; }
  if (s.sqlKey === key && location.hash.startsWith("#explore")) render();
}
function render() {
  const [page, code] = location.hash.slice(1).split("/");
  const name = views[page] ? page : "overview";
  $("#nav").innerHTML = PAGES.map((p, i) => `<a href="#${p.toLowerCase()}" class="${p.toLowerCase() === name && page !== "d" ? "on" : ""}"><small>0${i + 1}</small><span>${"◎▤▦♨▣⇄✦⛁"[i]}</span>${p}</a>`).join("");
  $("#app").innerHTML = page === "d" ? detail(code) : views[name]();
}
async function ask(q) {
  const post = async (body) => { const r = await fetch("ask", { method: "POST", body: JSON.stringify(body) }); if (!r.ok) throw 0; return r.json(); };
  s.ask = q; s.answer = "<p>Working…</p>"; render();
  let f, live = true;
  try { f = clean(await post({ question: q })); } catch { f = parseLocally(q); live = false; }
  s.month = f.month;
  const r = all().filter((x) => (f.region === "any" || x.region === f.region) && (!f.maxFare || x.fare <= f.maxFare) && x.temp >= f.minTemp && (!/nonstop/i.test(q) || x.stops === 0));
  let note = r.length ? `${r[0].name} leads at $${r[0].fare} and ${r[0].temp}°C.` : "No matches. Try a higher fare limit.";
  if (live) try { note = (await post({ question: q, rows: r.slice(0, 6).map(({ name, fare, temp, score }) => ({ name, fare, temp, score })) })).note; } catch {}
  note = note.replace(/[<>&]/g, "");
  s.answer = `<div class="panel"><small>${live ? "Filters by AI" : "Keyword matching"} · ${M[f.month - 1]} · ${f.region} · fare ${f.maxFare || "any"} · min ${f.minTemp > -99 ? f.minTemp + "°C" : "any"} · ${r.length} matches</small><p>${note}</p>${list(r.slice(0, 8))}</div>`;
  render();
}
document.addEventListener("change", (e) => { const k = e.target.dataset.k; if (!k) return; s[k] = ["month", "max", "nights", "people", "budget"].includes(k) ? +e.target.value : e.target.value; render(); });
document.addEventListener("click", (e) => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if (d.p) [s.nights, s.people, s.budget] = PROFILES[d.p];
  else if (d.sort) s.sort = d.sort;
  else if (d.month) s.month = +d.month;
  else if (d.add) s.c = d.add;
  else if (d.ex) return void ask(d.ex);
  else if (d.reset) Object.assign(s, { q: "", region: "any", tag: "any", max: 1300, sort: "score" });
  else if (d.save) {
    saved = saved.includes(d.save) ? saved.filter((c) => c !== d.save) : [...saved, d.save];
    try { localStorage.setItem("farview.shortlist", JSON.stringify(saved)); } catch {}
  } else return;
  render();
});
document.addEventListener("submit", (e) => { e.preventDefault(); ask(e.target.q.value); });
addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
render();
