// DealScout BF26 entry point: state, routing, and filter wiring.

import { DEALS } from "./data.js";
import { filterDeals, sortDeals, stats } from "./scoring.js";
import { dealCard, dealDetail, statsBar } from "./views.js";

const state = { query: "", category: "All", store: "All", minDiscount: 0, sort: "verdict" };
const app = document.getElementById("app");

function options(values, current) {
  return values.map((v) => `<option${v === current ? " selected" : ""}>${v}</option>`).join("");
}

function toolbar() {
  const cats = ["All", ...new Set(DEALS.map((d) => d.category))];
  const stores = ["All", ...new Set(DEALS.map((d) => d.store))];
  return `<form class="toolbar" id="filters">
    <input id="q" type="search" placeholder="Search products, stores…" value="${state.query}">
    <label>Category <select id="cat">${options(cats, state.category)}</select></label>
    <label>Store <select id="store">${options(stores, state.store)}</select></label>
    <label>Min discount
      <select id="disc">
        ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${n === state.minDiscount ? " selected" : ""}>${n}%+</option>`).join("")}
      </select></label>
    <label>Sort
      <select id="sort">
        <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Best verdict</option>
        <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
        <option value="saving"${state.sort === "saving" ? " selected" : ""}>Most dollars saved</option>
        <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
      </select></label>
  </form>`;
}

function activeSummary() {
  const bits = [];
  if (state.query) bits.push(`search “${state.query}”`);
  if (state.category !== "All") bits.push(state.category);
  if (state.store !== "All") bits.push(state.store);
  if (state.minDiscount > 0) bits.push(`${state.minDiscount}%+ off`);
  return bits.length ? ` · filters: ${bits.join(", ")} <a href="#/" id="clear">clear</a>` : "";
}

function renderHome() {
  const shown = sortDeals(filterDeals(DEALS, state), state.sort);
  app.innerHTML = `${statsBar(stats(DEALS))}${toolbar()}
    <p class="showing">Showing ${shown.length} of ${DEALS.length} deals${activeSummary()}</p>
    <div class="grid">${shown.map((d) => dealCard(d, DEALS)).join("") || '<p class="empty">No deals match those filters yet — loosen one and try again.</p>'}</div>`;
  const on = (id, key, parse = (v) => v) =>
    document.getElementById(id).addEventListener("input", (e) => { state[key] = parse(e.target.value); renderHome(); });
  on("q", "query");
  on("cat", "category");
  on("store", "store");
  on("disc", "minDiscount", Number);
  on("sort", "sort");
  const clear = document.getElementById("clear");
  if (clear) clear.addEventListener("click", () => {
    Object.assign(state, { query: "", category: "All", store: "All", minDiscount: 0, sort: "verdict" });
  });
  const q = document.getElementById("q");
  q.focus();
  q.setSelectionRange(q.value.length, q.value.length);
}

function applyHashFilters() {
  const m = location.hash.match(/^#\/\?(.+)$/);
  if (!m) return;
  const p = new URLSearchParams(m[1]);
  if (p.get("q")) state.query = p.get("q");
  if (p.get("cat")) state.category = p.get("cat");
  if (p.get("store")) state.store = p.get("store");
  if (p.get("disc")) state.minDiscount = Number(p.get("disc"));
  if (p.get("sort")) state.sort = p.get("sort");
}

function route() {
  const m = location.hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = DEALS.find((d) => d.id === m[1]);
    app.innerHTML = deal ? dealDetail(deal, DEALS) : '<p class="empty">That deal is gone. <a href="#/">Back to all deals</a></p>';
    window.scrollTo(0, 0);
    return;
  }
  applyHashFilters();
  renderHome();
}

window.addEventListener("hashchange", route);
route();
