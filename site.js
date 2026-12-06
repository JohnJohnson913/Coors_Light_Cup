/* Coors Light Cup - shared script.
   1) Builds the header/nav/footer on every page from the PAGES list below.
      To add or rename a page, edit PAGES once.
   2) Fills pages from the JSON files in /data, so yearly updates never touch HTML. */

const PAGES = [
  ["index.html",     "Home"],
  ["schedule.html",  "Schedule"],
  ["food.html",      "Food"],
  ["lodging.html",   "Lodging"],
  ["teams.html",     "Teams & Standings"],
  ["handicaps.html", "Handicaps"],
  ["results.html",   "Past Results"],
  ["costs.html",     "Total Costs"],
  ["contact.html",   "Contact"]
];

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); });

function buildChrome(event) {
  const here = location.pathname.split("/").pop() || "index.html";
  const links = PAGES.map(([href, label]) =>
    `<a href="${href}" ${href === here ? 'class="active" aria-current="page"' : ""}>${label}</a>`).join("");
  document.getElementById("site-header").innerHTML = `
    <header class="site-header"><div class="bar">
      <a class="brand" href="index.html"><img src="CLC_Logo.png" alt=""><span>${esc(event.name)}</span></a>
      <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav class="site-nav" id="nav" aria-label="Main">${links}</nav>
    </div></header>`;
  const btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
  document.getElementById("site-footer").innerHTML =
    `<footer class="site-footer">&copy; ${new Date().getFullYear()} ${esc(event.name)} &bull; ${esc(event.tagline)}</footer>`;
  document.title = (document.body.dataset.title ? document.body.dataset.title + " | " : "") + event.name;
}

function renderTable(t) {
  if (!t || !t.rows || !t.rows.length) return "";
  const head = t.columns.map(c => `<th>${esc(c)}</th>`).join("");
  const body = t.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("");
  return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function renderCards(cards) {
  if (!cards || !cards.length) return "";
  return `<div class="grid">` + cards.map(c => `
    <div class="card"><h3>${esc(c.title)}</h3>
      ${c.text ? `<p>${esc(c.text)}</p>` : ""}
      ${c.link ? `<p><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.linkLabel || "Learn more")}</a></p>` : ""}
    </div>`).join("") + `</div>`;
}

async function renderDataPage(el) {
  try {
    const d = await getJSON(el.dataset.src);
    const hasContent = (d.table && d.table.rows && d.table.rows.length) || (d.cards && d.cards.length);
    el.innerHTML =
      (d.intro ? `<p class="card">${esc(d.intro)}</p>` : "") +
      renderTable(d.table) + renderCards(d.cards) +
      (hasContent ? "" : `<div class="card"><p class="muted">Coming soon.</p></div>`) +
      (d.note ? `<p class="muted" style="margin-top:12px">${esc(d.note)}</p>` : "");
  } catch (e) {
    el.innerHTML = `<div class="card"><p>Content could not be loaded. Please try again later.</p></div>`;
  }
}

async function renderHome(event) {
  const f = document.getElementById("facts");
  if (!f) return;
  const facts = [["Date", event.date], ["Location", event.location], ["Course", event.course]].filter(x => x[1]);
  f.innerHTML = facts.map(([k, v]) => `<div class="fact"><small>${k}</small><strong>${esc(v)}</strong></div>`).join("");
  const w = document.getElementById("welcome");
  if (w) w.textContent = event.welcome || "";
}

(async function init() {
  let event = { name: "Coors Light Cup", tagline: "Golf • Friends • Beer • Tradition" };
  try { event = await getJSON("data/event.json"); } catch (e) {}
  buildChrome(event);
  renderHome(event);
  document.querySelectorAll("[data-src]").forEach(renderDataPage);
})();
