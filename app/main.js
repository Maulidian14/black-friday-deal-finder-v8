// DealHound router: two hash routes, one list page and one page per deal.
// The list keeps its filter state in memory while you browse; every
// re-render sets window.__shotReady so a screenshot script knows the page
// is on screen.
//
//   #/            the deal board, with search and filters
//   #/deal/<id>   one deal, with its evidence and store link

import { deals, CATEGORIES, STORES } from './deals.js';
import { defaultState, applyFilters } from './filters.js';
import { listPage, detailPage, missingPage, dealRows } from './views.js';

const app = document.getElementById('app');
const state = defaultState();
let currentShown = deals;

function renderList() {
  currentShown = applyFilters(deals, state);
  document.title = 'DealHound — Black Friday Deal Finder';
  app.innerHTML = listPage(deals, currentShown, state, CATEGORIES, STORES);
  const q = app.querySelector('#q');
  const store = app.querySelector('#store');
  const minoff = app.querySelector('#minoff');
  const sort = app.querySelector('#sort');
  q.addEventListener('input', () => {
    state.query = q.value;
    refreshRows();
  });
  store.addEventListener('change', () => {
    state.store = store.value;
    render();
  });
  minoff.addEventListener('change', () => {
    state.minOff = Number(minoff.value);
    render();
  });
  sort.addEventListener('change', () => {
    state.sort = sort.value;
    render();
  });
  for (const chip of app.querySelectorAll('.chip')) {
    chip.addEventListener('click', () => {
      state.category = chip.getAttribute('data-cat');
      render();
    });
  }
}

function refreshRows() {
  currentShown = applyFilters(deals, state);
  const grid = app.querySelector('.grid, .empty');
  const count = app.querySelector('.count');
  if (grid) grid.outerHTML = dealRows(currentShown);
  if (count) count.innerHTML = `Showing <strong>${currentShown.length}</strong> of ${deals.length} deals.`;
}

function renderDetail(id) {
  const found = deals.find((d) => d.id === decodeURIComponent(id));
  if (!found) {
    document.title = 'Deal not found | DealHound';
    app.innerHTML = missingPage();
    return;
  }
  document.title = `${found.title} | DealHound`;
  const siblings = deals.filter((d) => d.category === found.category);
  app.innerHTML = detailPage(found, siblings);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?#]+)/);
  if (match) renderDetail(match[1]);
  else renderList();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
