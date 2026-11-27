// DealHound filters: search text, category, store, minimum discount and
// sort order. Pure functions over the deal list, so the list page and the
// screenshot views always agree on what "filtered" means.

export const SORTS = [
  { id: 'discount', label: 'Biggest discount' },
  { id: 'savings', label: 'Biggest saving ($)' },
  { id: 'price', label: 'Lowest price' },
  { id: 'name', label: 'Name A–Z' },
];

export function defaultState() {
  return { query: '', category: 'All', store: 'All', minOff: 0, sort: 'discount' };
}

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q !== '' && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (percentOff(d) < state.minOff) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    savings: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price || percentOff(b) - percentOff(a),
    name: (a, b) => a.title.localeCompare(b.title),
  }[state.sort] || ((a, b) => 0);
  return out.slice().sort(by);
}

export function totals(deals) {
  let save = 0;
  let maxOff = 0;
  for (const d of deals) {
    save += saved(d);
    if (percentOff(d) > maxOff) maxOff = percentOff(d);
  }
  return { count: deals.length, totalSaved: Math.round(save), maxOff };
}
