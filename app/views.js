// Card and detail rendering for DealScout BF26.

import { discountPct, verdict, money, groupPrices } from "./scoring.js";
import { CHECKED_AT } from "./data.js";

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

export function dealCard(deal, all) {
  const v = verdict(deal);
  const pct = discountPct(deal);
  const peers = groupPrices(all, deal.group);
  const compare = peers.length > 1
    ? `<p class="compare">${peers.map((p) => `${esc(p.store)} <strong>${money(p.sale)}</strong>`).join(" · ")}</p>`
    : "";
  return `<article class="card">
    <div class="card-top">
      <span class="badge tone-${v.tone}">${v.label}</span>
      <span class="off">-${pct}%</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.product)}</a></h3>
    <p class="store">${esc(deal.store)} · ${esc(deal.category)}</p>
    <p class="prices"><strong>${money(deal.sale)}</strong> <s>${money(deal.was)}</s>
      <span class="save">save ${money(deal.was - deal.sale)}</span></p>
    ${compare}
    <p class="evidence">${esc(deal.evidence)}</p>
    <p class="meta">Checked ${CHECKED_AT} · price read via ${esc(deal.source)}</p>
    <a class="buy" href="${deal.link}" rel="noopener">View at ${esc(deal.store)} →</a>
  </article>`;
}

export function dealDetail(deal, all) {
  const v = verdict(deal);
  const peers = groupPrices(all, deal.group);
  const rows = peers.length > 1
    ? `<h2>Same product, other stores</h2><table class="compare-table">
        <tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Off</th><th></th></tr>
        ${peers.map((p) => `<tr${p.id === deal.id ? ' class="here"' : ""}>
          <td>${esc(p.store)}</td><td>${money(p.sale)}</td><td>${money(p.was)}</td>
          <td>-${discountPct(p)}%</td>
          <td><a href="${p.link}" rel="noopener">View →</a></td></tr>`).join("")}
      </table>`
    : "";
  return `<section class="detail">
    <a class="back" href="#/">← All deals</a>
    <div class="card-top"><span class="badge tone-${v.tone}">${v.label}</span><span class="off">-${discountPct(deal)}%</span></div>
    <h1>${esc(deal.product)}</h1>
    <p class="store">${esc(deal.store)} · ${esc(deal.category)}</p>
    <p class="prices big"><strong>${money(deal.sale)}</strong> <s>${money(deal.was)}</s>
      <span class="save">save ${money(deal.was - deal.sale)}</span></p>
    <h2>Is it really a deal?</h2>
    <p>${esc(deal.evidence)}</p>
    <p class="meta">Price checked ${CHECKED_AT}. Source: ${esc(deal.source)}.
      Prices move during Black Friday week — confirm at checkout.</p>
    <a class="buy big" href="${deal.link}" rel="noopener">View at ${esc(deal.store)} →</a>
    ${rows}
  </section>`;
}

export function statsBar(s) {
  return `<p class="stats"><strong>${s.count}</strong> checked deals ·
    average <strong>${s.avg}%</strong> off ·
    deepest cut <strong>-${Math.round((1 - s.best.sale / s.best.was) * 100)}%</strong>
    (${esc(s.best.product)} at ${esc(s.best.store)})</p>`;
}
