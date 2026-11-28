import { DEALS, CHECKED } from './deals.js';

const app = document.querySelector('#app');
const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const pct = (d) => Math.round((1 - d.sale / d.usual) * 100);
const saved = (d) => d.usual - d.sale;

function signal(d) {
  const off = pct(d);
  if (d.baseline) {
    const realOff = Math.round((1 - d.sale / d.baseline) * 100);
    return {
      cls: realOff >= 20 ? 'good' : 'check',
      label: `Good, not ${off}% — ${realOff}% under the $${d.baseline.toLocaleString('en-US')} street baseline`,
    };
  }
  if (off >= 40) return { cls: 'real', label: 'Real deal — deep cut at a major store' };
  if (off >= 25) return { cls: 'good', label: 'Good deal — solid Black Friday cut' };
  return { cls: 'check', label: 'Check it — modest cut, compare before buying' };
}

function statsHtml(list) {
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const best = Math.max(...DEALS.map(pct));
  const totalSaved = DEALS.reduce((sum, d) => sum + saved(d), 0);
  return `<section class="stats">
    <div class="stat"><b>${list.length}</b><span>deals shown</span></div>
    <div class="stat"><b>${stores}</b><span>stores checked</span></div>
    <div class="stat"><b>${best}%</b><span>biggest cut</span></div>
    <div class="stat"><b>${money(totalSaved)}</b><span>combined savings vs usual prices</span></div>
  </section>`;
}

function controlsHtml(state) {
  const cats = ['All categories', ...new Set(DEALS.map((d) => d.category))];
  const stores = ['All stores', ...new Set(DEALS.map((d) => d.store))];
  const opt = (v, cur) => `<option ${v === cur ? 'selected' : ''}>${v}</option>`;
  return `<section class="controls" aria-label="Deal filters">
    <div><label for="q">Search</label><input id="q" type="search" placeholder="AirPods, OLED, Ninja..." value="${state.q}"></div>
    <div><label for="cat">Category</label><select id="cat">${cats.map((c) => opt(c, state.cat)).join('')}</select></div>
    <div><label for="store">Store</label><select id="store">${stores.map((s) => opt(s, state.store)).join('')}</select></div>
    <div><label for="minoff">Minimum discount</label><select id="minoff">
      ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}" ${String(n) === state.minoff ? 'selected' : ''}>${n}%+</option>`).join('')}
    </select></div>
    <div><label for="sort">Sort</label><select id="sort">
      <option value="discount" ${state.sort === 'discount' ? 'selected' : ''}>Biggest discount</option>
      <option value="price" ${state.sort === 'price' ? 'selected' : ''}>Lowest price</option>
      <option value="saved" ${state.sort === 'saved' ? 'selected' : ''}>Most dollars saved</option>
    </select></div>
  </section>
  <p class="legend">Deal signal:
    <span class="dot" style="background:#35d07f"></span>Real deal (40%+ off)
    <span class="dot" style="background:#ffcf5c"></span>Good (25-39% off, or strong vs street baseline)
    <span class="dot" style="background:#ff8a5c"></span>Check it (under 25% off)
  </p>`;
}

function cardHtml(d) {
  const s = signal(d);
  return `<article class="card">
    <h3>${d.product}</h3>
    <div class="meta">${d.store} · ${d.category}</div>
    <div class="price"><span class="sale">${money(d.sale)}</span><span class="usual">${money(d.usual)}</span><span class="off">${pct(d)}% off</span></div>
    <div class="signal ${s.cls}">${s.label}</div>
    <p class="note">${d.note}</p>
    <div class="checked">You save ${money(saved(d))} · Checked ${CHECKED}</div>
    <div class="actions">
      <a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${d.store}</a>
      <a class="detail-link" href="#/deal/${d.id}">Why this deal</a>
    </div>
  </article>`;
}

function filtered(state) {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    const hay = [d.product, d.store, d.category, ...d.tags].join(' ').toLowerCase();
    return (!q || hay.includes(q))
      && (state.cat === 'All categories' || d.category === state.cat)
      && (state.store === 'All stores' || d.store === state.store)
      && pct(d) >= Number(state.minoff);
  });
  if (state.sort === 'price') list.sort((a, b) => a.sale - b.sale);
  else if (state.sort === 'saved') list.sort((a, b) => saved(b) - saved(a));
  else list.sort((a, b) => pct(b) - pct(a));
  return list;
}

function renderHome() {
  const state = { q: '', cat: 'All categories', store: 'All stores', minoff: '0', sort: 'discount' };
  const draw = () => {
    const list = filtered(state);
    app.innerHTML = statsHtml(list) + controlsHtml(state)
      + (list.length ? `<section class="grid">${list.map(cardHtml).join('')}</section>`
        : '<div class="empty">No deals match those filters. Loosen the discount or clear the search.</div>');
    const bind = (id, key) => {
      const el = document.querySelector(id);
      el.addEventListener('input', () => { state[key] = el.value; draw(); });
      el.addEventListener('change', () => { state[key] = el.value; draw(); });
    };
    bind('#q', 'q'); bind('#cat', 'cat'); bind('#store', 'store'); bind('#minoff', 'minoff'); bind('#sort', 'sort');
    const q = document.querySelector('#q');
    if (document.activeElement?.id === 'q') { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  };
  draw();
}

function renderDetail(id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) { app.innerHTML = '<div class="empty">That deal is not in this list. <a href="#/">Back to all deals</a></div>'; return; }
  const s = signal(d);
  app.innerHTML = `<section class="detail">
    <p><a href="#/">← All deals</a></p>
    <h2>${d.product}</h2>
    <div class="meta">${d.store} · ${d.category}</div>
    <div class="price"><span class="sale">${money(d.sale)}</span><span class="usual">${money(d.usual)}</span><span class="off">${pct(d)}% off</span></div>
    <div class="verdict">
      <div class="signal ${s.cls}">${s.label}</div>
      <p>${d.note}</p>
      <p>You save <b>${money(saved(d))}</b> against the usual price shown by the store or deals source. Price checked <b>${CHECKED}</b>.</p>
      <p>Before buying: open the store link, confirm the same sale price is still in the cart, and check shipping or pickup. Black Friday stock and prices can change during the weekend, and Cyber Monday on 30 Nov may move some prices again.</p>
    </div>
    <div class="actions">
      <a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${d.store}</a>
      <a class="detail-link" href="#/">More deals</a>
    </div>
  </section>`;
}

function route() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) renderDetail(decodeURIComponent(m[1]));
  else renderHome();
  window.scrollTo(0, 0);
}

addEventListener('hashchange', route);
route();
