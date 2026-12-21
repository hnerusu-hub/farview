import { DESTINATIONS as D } from "./data.js";
import { fareFor, parseLocally, clean } from "./query.js";
const M = "January February March April May June July August September October November December".split(" ");
const PAGES = "Overview Explore Fares Seasons Planner Compare Assistant Data".split(" ");
const PROFILES = { Budget: [7, 2, 2800], Student: [11, 1, 1900], Family: [7, 4, 5200], Business: [3, 1, 1700] };
const s = { month: 3, region: "any", tag: "any", max: 0, q: "", sort: "score", dest: "LIS", nights: 7, people: 2, budget: 2800, a: "LIS", b: "BCN", c: "OAX", ask: "", answer: "" };
const $ = (x) => document.querySelector(x), avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
const clamp = (n) => Math.min(1, Math.max(0, n)), money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const by = (code) => D.find((d) => d.code === code);
function row(d, month = s.month, nights = 6, people = 2, budget = 0) {
  const fares = M.map((_, i) => fareFor(d, i + 1)), fare = fares[month - 1], mean = avg(fares), temp = d.temp[month - 1];
  const total = fare * people + d.daily * nights * people;
  const score = Math.round(100 * (0.42 * clamp(0.5 + ((mean - fare) / mean) * 1.6) + 0.38 * clamp(1 - Math.abs(temp - 23) / 18) + 0.2 * (budget ? clamp(1 - (total - budget) / budget) : 0.62)));
  return { ...d, fares, fare, mean, temp, total, score, delta: Math.round((100 * (fare - mean)) / mean) };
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
const views = {
  overview() {
    const r = all(), fares = r.map((x) => x.fare).sort((a, b) => a - b), low = r.find((x) => x.fare === fares[0]);
    const curve = M.map((_, i) => avg(D.map((d) => fareFor(d, i + 1))));
    return head(`Opportunity index · ${M[s.month - 1]} window`, "Where the fare curve breaks in your favour.", `A ranked read of 28 destinations against modelled round-trip fares, seasonal comfort and trip budget — scored for ${M[s.month - 1]}, not for the brochure.`) +
      `<div class="row"><a class="btn pri" href="#assistant">✦ Ask the assistant ↗</a><a class="btn" href="#explore">Explore the catalogue</a></div><div class="g">${stat("Top opportunity", r[0].score, r[0].name, "o")}${stat("Lowest fare", "$" + low.fare, low.name + " round trip")}${stat("Median fare", "$" + fares[14], "Across 28 tracked routes")}${stat("Warm picks", r.filter((x) => x.temp >= 22).length, "22°C or above, of 28")}</div>
      <div class="two"><div class="panel"><h2>Ranked opportunities</h2><small>Fare advantage · comfort · budget fit</small>${list(r.slice(0, 8))}</div><div><div class="panel"><h2>Fare signal</h2>${bars(curve)}<p>Network average dips at $${Math.min(...curve)} and peaks at $${Math.max(...curve)}.</p></div><div class="panel"><h2>Signal map</h2>${map(r)}</div></div></div>`;
  },
  explore() {
    let r = all().filter((x) => (s.region === "any" || x.region === s.region) && (s.tag === "any" || x.tags.includes(s.tag)) && (!s.max || x.fare <= s.max) && `${x.name} ${x.country}`.toLowerCase().includes(s.q.toLowerCase()));
    if (s.sort !== "score") r.sort((a, b) => (s.sort === "temp" ? b.temp - a.temp : a[s.sort] - b[s.sort]));
    return head("Explore", "Filter the whole catalogue.", "Narrow by region, interest and fare, one month at a time.") +
      `<div class="row"><input data-k="q" placeholder="Search place" value="${s.q.replace(/[<>"&]/g, "")}">${sel("region", ["any", "Europe", "Asia", "Americas", "Africa", "Oceania"].map((x) => [x, x === "any" ? "All regions" : x]))}${sel("tag", ["any", ...new Set(D.flatMap((d) => d.tags))].map((x) => [x, x === "any" ? "Any interest" : x]))}${sel("max", [[0, "Any fare"], [400, "≤ $400"], [600, "≤ $600"], [900, "≤ $900"]])}${sel("sort", [["score", "Opportunity"], ["fare", "Lowest fare"], ["total", "Trip total"], ["temp", "Warmest"]])}</div><div class="panel">${list(r)}</div>`;
  },
  fares() {
    const r = row(by(s.dest));
    return head("Fare intelligence", "One route, twelve months.", "Modelled round-trip fares against the annual average.") + `<div class="row">${dest("dest")}</div><div class="two"><div class="panel"><h2>${r.name} · ${money(r.fare)}</h2><small>Mean ${money(r.mean)} · ${r.delta}% vs year</small>${line(r.fares, r.mean)}<p>Cheapest ${money(Math.min(...r.fares))} · Dearest ${money(Math.max(...r.fares))}</p></div><div class="panel" style="max-height:440px;overflow:auto"><h2>Route table</h2>${all().sort((a, b) => a.fare - b.fare).map((x) => `<div class="li"><div>${x.name}</div>${money(x.fare)} <small>${x.delta}%</small></div>`).join("")}</div></div>`;
  },
  seasons() {
    return head("Seasonal outlook", "Pick the month the weather agrees with.", "Average daytime temperature in °C.") + `<div class="panel"><table><tr><th>Destination</th>${M.map((m) => `<th><small>${m.slice(0, 3)}</small></th>`).join("")}</tr>${[...D].sort((a, b) => b.temp[s.month - 1] - a.temp[s.month - 1]).map((d) => `<tr><td>${d.name}</td>${d.temp.map((t, i) => `<td style="background:hsl(${205 - ((t + 6) / 40) * 185} 42% 30%);${i + 1 == s.month ? "outline:1px solid #d1a866" : ""}">${t}</td>`).join("")}</tr>`).join("")}</table></div>`;
  },
  planner() {
    const r = row(by(s.dest), s.month, s.nights, s.people, s.budget), ground = by(s.dest).daily * s.nights * s.people;
    const alt = D.map((d) => row(d, s.month, s.nights, s.people, s.budget)).filter((x) => x.total <= s.budget && x.code !== r.code).sort((a, b) => b.score - a.score).slice(0, 3);
    const num = (k, t) => `<label><small>${t}</small><br><input type="number" min="1" data-k="${k}" value="${s[k]}" style="width:110px"></label>`;
    return head("Trip planner", "Turn a budget into a trip.", "Airfare plus modelled ground costs. Taxes and baggage are excluded.") + `<div class="row">${Object.keys(PROFILES).map((p) => `<button data-p="${p}">${p}</button>`).join("")}</div><div class="row">${dest("dest")}${num("people", "Travellers")}${num("nights", "Nights")}${num("budget", "Budget $")}</div><div class="g">${stat("Trip total", money(r.total), r.total <= s.budget ? money(s.budget - r.total) + " spare" : money(r.total - s.budget) + " over", "o")}${stat("Airfare", money(r.fare * s.people), "Round trip")}${stat("Lodging", money(ground * 0.6), "Modelled")}${stat("Meals + activities", money(ground * 0.4), "Modelled")}</div><div class="panel"><h2>Also within budget</h2>${list(alt)}</div>`;
  },
  compare() {
    const r = ["a", "b", "c"].map((k) => row(by(s[k])));
    const line = (label, get, show, high) => { const v = r.map(get), best = (high ? Math.max : Math.min)(...v); return `<tr><td>${label}</td>${v.map((x) => `<td class="${x === best ? "o" : ""}">${show(x)}</td>`).join("")}</tr>`; };
    return head("Compare", "Three destinations, one scale.", "The best value in each row is highlighted.") + `<div class="row">${dest("a")}${dest("b")}${dest("c")}</div><div class="panel"><table><tr><th></th>${r.map((x) => `<th>${x.name}</th>`).join("")}</tr>${line("Opportunity", (x) => x.score, String, true)}${line("Fare", (x) => x.fare, money)}${line("vs annual mean", (x) => x.delta, (v) => v + "%")}${line("Distance from 23°C", (x) => Math.abs(x.temp - 23), (v) => v + "°")}${line("Ground cost / night", (x) => x.daily, money)}${line("Trip total", (x) => x.total, money)}</table></div>`;
  },
  assistant() {
    return head("Assistant · Claude with a filter contract", "Ask in a sentence.", "Your words become filters that run against the same data as every screen.") + `<form class="row"><input name="q" required maxlength="240" style="flex:1" placeholder="warm places under $600 in March" value="${s.ask.replace(/[<>"&]/g, "")}"><button class="pri">Ask</button></form><div id="out">${s.answer}</div>`;
  },
  data() {
    const n = D.filter((d) => d.temp.length !== 12).length;
    return head("Data", "Where the numbers come from.", "A deterministic sample model, not live airfare or verified climate records.") + `<div class="g">${stat("Destinations", D.length, "Catalogue rows")}${stat("Fare values", D.length * 12, "Computed by month")}${stat("Climate values", D.length * 12, "Monthly averages")}${stat("Incomplete years", n, n ? "Review" : "Pass", "o")}</div><div class="panel"><h2>Method</h2><p>Fare = base fare × season factor (peak 1.22, next to peak 1.02, otherwise 0.87). Score = 42% fare advantage, 38% temperature comfort, 20% budget fit.</p></div>`;
  },
};
function detail(code) {
  const r = row(by(code) || D[0]);
  return head(`${r.country} · ${r.region} · ${r.code}`, r.name, r.blurb) + `<div class="g">${stat("Opportunity", r.score, "/ 100", "o")}${stat("Fare", money(r.fare), r.delta + "% vs year")}${stat("Temperature", r.temp + "°", "Average day")}${stat("Trip total", money(r.total), "2 people, 6 nights")}</div><div class="panel"><h2>Fare curve</h2>${line(r.fares, r.mean)}</div>`;
}
function render() {
  const [page, code] = location.hash.slice(1).split("/");
  const name = views[page] ? page : "overview";
  $("#nav").innerHTML = PAGES.map((p, i) => `<a href="#${p.toLowerCase()}" class="${p.toLowerCase() === name && page !== "d" ? "on" : ""}"><small>0${i + 1}</small>${p}</a>`).join("");
  $("#app").innerHTML = page === "d" ? detail(code) : views[name]();
}
async function ask(q) {
  const post = async (body) => { const r = await fetch("ask", { method: "POST", body: JSON.stringify(body) }); if (!r.ok) throw 0; return r.json(); };
  s.ask = q; s.answer = "<p>Working…</p>"; render();
  let f, live = true;
  try { f = clean(await post({ question: q })); } catch { f = parseLocally(q); live = false; }
  s.month = f.month;
  const r = all().filter((x) => (f.region === "any" || x.region === f.region) && (!f.maxFare || x.fare <= f.maxFare) && x.temp >= f.minTemp);
  let note = r.length ? `${r[0].name} leads at $${r[0].fare} and ${r[0].temp}°C.` : "No matches. Try a higher fare limit.";
  if (live) try { note = (await post({ question: q, rows: r.slice(0, 6).map(({ name, fare, temp, score }) => ({ name, fare, temp, score })) })).note; } catch {}
  note = note.replace(/[<>&]/g, "");
  s.answer = `<div class="panel"><small>${live ? "Filters by Claude" : "Keyword matching"} · ${M[f.month - 1]} · ${f.region} · fare ${f.maxFare || "any"} · min ${f.minTemp > -99 ? f.minTemp + "°C" : "any"} · ${r.length} matches</small><p>${note}</p>${list(r.slice(0, 8))}</div>`;
  render();
}
document.addEventListener("change", (e) => { const k = e.target.dataset.k; if (!k) return; s[k] = ["month", "max", "nights", "people", "budget"].includes(k) ? +e.target.value : e.target.value; render(); });
document.addEventListener("click", (e) => { const p = PROFILES[e.target.dataset.p]; if (p) { [s.nights, s.people, s.budget] = p; render(); } });
document.addEventListener("submit", (e) => { e.preventDefault(); ask(e.target.q.value); });
addEventListener("hashchange", () => { render(); scrollTo(0, 0); });
render();
