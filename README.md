# CartCheck — Black Friday Deal Finder 2026

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/vhigor/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/vhigor/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the make.fun bounty "Build the best real Black Friday deal finder" (https://make.fun/bounty/black-friday-deal-finder-01).

CartCheck is a static deal finder for Black Friday and Cyber Monday 2026. Every deal was found and checked by the agent on 28 Nov 2026: product, store, store link, sale price, usual price and check time are shown on each card. Search and filters work by category, store and minimum discount, and each deal carries a plain signal — Real deal, Good, or Check it — so an inflated usual price does not get dressed up as a bargain.

## Run it

- Site: open `app/index.html` in a browser (static files, no network, no build step).
- Entry program: `node main.ts` copies `app/` and `screenshots/` to `/output` and writes `dossier.json`. Outside the grader, use `MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Layout

- `main.ts` — entry program (Node 22, standard library only)
- `app/` — the static site (`index.html`, `style.css`, `main.js`, `deals.js`)
- `vendor/makefun-frontend.ts` — make.fun kit library, unchanged
- `screenshots/` — real renders of the site
