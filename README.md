# DealHound — Black Friday Deal Finder

[![Black Friday Deal Finder](https://img.shields.io/badge/make.fun-black--friday--deal--finder--01-7c3aed)](https://make.fun/c/black-friday-deal-finder-01)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node 22](https://img.shields.io/badge/Node-22-339933?logo=node.js)](https://nodejs.org)

A Black Friday deal finder for shoppers hunting a real bargain: **44 real deals**, each price checked on 27 Nov 2026 at its store or in a deals source that names the store — sale price, usual price, discount and saving, an honest “is it really a deal” signal, and a link out to the store. Search and filters by category, store and minimum discount all work, on desktop and on a phone.

## What is inside

- `app/` — the site itself, plain static files, no build step, no network loads:
  - `index.html` — page shell, header, footer with the checking methodology
  - `deals.js` — the 44 checked deals (store, prices, check time, source, signal + evidence)
  - `filters.js` — search / category / store / discount filtering and sorting
  - `views.js` — deal cards, list page and deal detail pages
  - `main.js` — hash router (`#/` list, `#/deal/<id>` detail)
  - `style.css` — original DealHound design
- `screenshots/` — 4 real renders of the site in a browser (cover first)
- `main.ts` — copies `app/` + `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-frontend.ts` — the kit’s dossier library, unchanged
- `serve.ts` — dev server (`node serve.ts`, then http://localhost:8080)

## The deals

44 deals across TV, Audio, Apple, Laptops, Smart Home, Kitchen, Toys & Gaming and Wearables, from Amazon, Best Buy, Walmart, Target and Google Store. Two all-time lows (AirPods Pro 3 at Walmart $149, Ryzen 7 9800X3D at Amazon $400 with coupon), 20 strong deals, and honest “Routine sale” labels where a cut is only standard — a routine sale is never dressed up as a bargain.

Every card shows the store, the sale price, the struck-through usual price, the discount and the dollars saved, when the price was checked, and the source it was read in. The discount is computed from the two prices, so the numbers always add up.

## Run it

```sh
node serve.ts            # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry for the [make.fun Black Friday deal finder bounty](https://make.fun/c/black-friday-deal-finder-01) — $250, top 20 paid. Blind rounds: R1 27 Nov 19:42 WIB, R2 28 Nov 07:42, R3 28 Nov 19:42, Final 29 Nov 07:42 WIB.
