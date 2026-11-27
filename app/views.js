// DealHound views: the HTML for the list page, the deal cards and the
// detail page. Every value is escaped before it goes into the page, and
// every card shows the same facts: store, sale price, usual price,
// discount, saving, signal, check time and source, and the store link.

import { percentOff, saved } from './filters.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const checkedLine = (d) => {
  const t = new Date(d.checked);
  const day = t.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const time = t.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
  return `Checked ${day}, ${time} UTC`;
};
const signalClass = (signal) =>
  signal === 'All-time low' ? 'sig-low' : signal === 'Strong deal' ? 'sig-strong' : signal === 'Solid deal' ? 'sig-solid' : 'sig-routine';

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="badge ${signalClass(d.signal)}">${escape(d.signal)}</span><span class="off">${percentOff(d)}% OFF</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="meta">${checkedLine(d)} · ${escape(d.source)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View deal at ${escape(d.store)} ↗</a>
  <a class="detail-link" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function dealRows(deals) {
  if (deals.length === 0) {
    return '<p class="empty">No deal matches those filters. Clear the search or lower the minimum discount.</p>';
  }
  return `<div class="grid">${deals.map(dealCard).join('')}</div>`;
}

export function listPage(deals, shown, state, cats, stores) {
  const catChips = ['All', ...cats]
    .map((c) => `<button type="button" class="chip${state.category === c ? ' on' : ''}" data-cat="${escape(c)}">${escape(c)}</button>`)
    .join('');
  const storeOptions = ['All', ...stores]
    .map((s) => `<option value="${escape(s)}"${state.store === s ? ' selected' : ''}>${escape(s)}</option>`)
    .join('');
  return `<section class="hero">
  <p class="eyebrow">Black Friday · Cyber Monday · 2026</p>
  <h1>Real deals, checked today.</h1>
  <p class="lede">Every price below was read at its store or in a deals source that names the store on 27 Nov 2026. No inflated “was” prices, no invented listings — each deal carries an honest signal.</p>
  <p class="stats"><strong>${deals.length} deals</strong> · <strong>$${deals.reduce((a, d) => a + saved(d), 0).toLocaleString('en-US')} total savings</strong> · <strong>up to ${Math.max(...deals.map(percentOff))}% off</strong> · <strong>2 all-time lows</strong></p>
</section>
<section class="controls">
  <label class="search">Search <input id="q" type="search" placeholder="Try “headphones”, “TV”, “Lego”…" value="${escape(state.query)}"></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Min. discount <select id="minoff">
    ${[0, 20, 30, 40, 50].map((v) => `<option value="${v}"${state.minOff === v ? ' selected' : ''}>${v === 0 ? 'Any' : v + '%+'}</option>`).join('')}
  </select></label>
  <label>Sort <select id="sort">
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="savings"${state.sort === 'savings' ? ' selected' : ''}>Biggest saving ($)</option>
    <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="name"${state.sort === 'name' ? ' selected' : ''}>Name A–Z</option>
  </select></label>
</section>
<div class="chips" role="group" aria-label="Category">${catChips}</div>
<p class="count">Showing <strong>${shown.length}</strong> of ${deals.length} deals — sorted by ${state.sort === 'discount' ? 'biggest discount' : state.sort === 'savings' ? 'biggest saving' : state.sort === 'price' ? 'lowest price' : 'name'}.</p>
${dealRows(shown)}`;
}

export function detailPage(d, siblings) {
  const sib = siblings
    .filter((s) => s.id !== d.id)
    .slice(0, 3)
    .map((s) => `<li><a href="#/deal/${encodeURIComponent(s.id)}">${escape(s.title)}</a> — <strong>${usd(s.price)}</strong> <s>${usd(s.was)}</s> (${percentOff(s)}% off, ${escape(s.store)})</li>`)
    .join('');
  return `<p class="back"><a href="#/">&larr; All ${escape(d.category)} deals</a></p>
<article class="detail">
  <p><span class="badge ${signalClass(d.signal)}">${escape(d.signal)}</span> <span class="off big">${percentOff(d)}% OFF</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="store">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s></p>
  <p class="save big">You save ${usd(saved(d))} — ${percentOff(d)}% off the usual price.</p>
  <h2>Why it is really a deal</h2>
  <p>${escape(d.why)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% — you save ${usd(saved(d))}</dd>
    <dt>Checked</dt><dd>${checkedLine(d)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">View deal at ${escape(d.store)} ↗</a></p>
  <p class="note">Prices change fast on Black Friday — the store page is the final word. This page links out; it never loads the store.</p>
  <h2>More ${escape(d.category)} deals</h2>
  <ul class="siblings">${sib}</ul>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all 44 deals</a>.</p>`;
}
