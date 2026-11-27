// Verdict scoring and filtering for DealScout BF26.

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function verdict(deal) {
  const pct = discountPct(deal);
  if (deal.recordLow) return { label: "Record low", tone: "best", score: 95 + Math.min(5, pct / 10) };
  if (pct >= 45) return { label: "Strong price", tone: "strong", score: 80 + pct / 5 };
  if (pct >= 25) return { label: "Solid cut", tone: "solid", score: 60 + pct / 5 };
  return { label: "Routine sale", tone: "routine", score: 35 + pct };
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export function filterDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  return deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q && !(d.product + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
}

export function sortDeals(deals, mode) {
  const list = [...deals];
  if (mode === "discount") list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (mode === "price") list.sort((a, b) => a.sale - b.sale);
  else if (mode === "saving") list.sort((a, b) => b.was - b.sale - (a.was - a.sale));
  else list.sort((a, b) => verdict(b).score - verdict(a).score);
  return list;
}

export function groupPrices(deals, group) {
  if (!group) return [];
  return deals.filter((d) => d.group === group).sort((a, b) => a.sale - b.sale);
}

export function stats(deals) {
  const pcts = deals.map(discountPct);
  const avg = Math.round(pcts.reduce((s, p) => s + p, 0) / pcts.length);
  const best = deals.reduce((m, d) => (discountPct(d) > discountPct(m) ? d : m), deals[0]);
  return { count: deals.length, avg, best };
}
