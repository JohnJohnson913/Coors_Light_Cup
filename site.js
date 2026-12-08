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
    `<footer class="site-footer"><span id="copyright">&copy;</span> ${new Date().getFullYear()} ${esc(event.name)} &bull; ${esc(event.tagline)}</footer>`;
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
      (d.links && d.links.length ? `<p class="link-row">${d.links.map(l =>
        `<a href="#" class="secret-link" data-secret="${esc(l.secret)}">${esc(l.label)}</a>`).join(" ")}</p>` : "") +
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
  renderCalendar(event);
  const dr = document.getElementById("draft"), d = event.draft;
  if (dr && d && (d.date || d.time || d.location)) {
    const items = [["Date", d.date], ["Time", d.time], ["Location", d.location]].filter(x => x[1]);
    dr.innerHTML = `<h3>${esc(d.title || "Team Draft")}</h3><div class="facts">` +
      items.map(([k, v]) => `<div class="fact"><small>${k}</small><strong>${esc(v)}</strong></div>`).join("") + `</div>`;
    dr.hidden = false;
  }
}

/* ---------- Add to Calendar ----------
   Shows two buttons on the home page once data/event.json has a startDate
   (format YYYY-MM-DD). endDate is optional (defaults to a one-day event). */
function renderCalendar(event) {
  const el = document.getElementById("calendar");
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
  if (!el || !isDate(event.startDate)) return;
  const endDate = isDate(event.endDate) ? event.endDate : event.startDate;
  const compact = s => s.replace(/-/g, "");
  const nextDay = s => {                      // all-day events end the day AFTER the last day
    const [y, m, d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
  };
  const start = compact(event.startDate), end = compact(nextDay(endDate));
  const place = event.address || [event.course, event.location].filter(v => v && v !== "TBD").join(", ");
  const details = event.calendarNote || (event.tagline + " - " + location.origin + location.pathname.replace(/[^/]*$/, ""));

  const gcal = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: event.name, dates: start + "/" + end, details, location: place
  });

  const ics = s => String(s).replace(/\\/g, "\\\\").replace(/[;,]/g, m => "\\" + m).replace(/\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const icsText = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Coors Light Cup//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    "UID:" + start + "-coors-light-cup@" + location.hostname, "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + start, "DTEND;VALUE=DATE:" + end,
    "SUMMARY:" + ics(event.name), place ? "LOCATION:" + ics(place) : "", "DESCRIPTION:" + ics(details),
    "END:VEVENT", "END:VCALENDAR"].filter(Boolean).join("\r\n");

  el.innerHTML = `<a class="btn alt" href="${esc(gcal)}" target="_blank" rel="noopener">Add to Google Calendar</a>
                  <a class="btn alt" href="#" id="ics-link">Apple / Outlook (.ics)</a>`;
  document.getElementById("ics-link").addEventListener("click", e => {
    e.preventDefault();
    const url = URL.createObjectURL(new Blob([icsText], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "Coors-Light-Cup.ics" });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

/* ---------- Secret photos (easter eggs) ----------
   Configured in data/secrets.json. Each secret has an image, a caption,
   and one or more triggers:
     {"type":"taps","target":"logo","count":5}       tap the header logo 5 times quickly
     {"type":"taps","target":"copyright","count":5}  tap the footer (c) symbol 5 times
     {"type":"taps","target":"hero-c-coors","count":1}  tap the C in "Coors" on the home page
     {"type":"taps","target":"hero-c-cup","count":1}    tap the C in "Cup" on the home page
     {"type":"typed","word":"bet"}                   type a word on a keyboard */
function showSecret(s) {
  const old = document.querySelector(".secret-overlay");
  if (old) old.remove();
  const o = document.createElement("div");
  o.className = "secret-overlay";
  o.innerHTML = `<div class="secret-box" role="dialog" aria-modal="true">
      <button class="secret-close" aria-label="Close">&times;</button>
      <img src="${esc(s.image)}" alt="${esc(s.caption)}">
      <p>${esc(s.caption)}</p></div>`;
  const close = () => { o.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = e => { if (e.key === "Escape") close(); };
  o.addEventListener("click", e => { if (e.target === o || e.target.classList.contains("secret-close")) close(); });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(o);
}

async function setupSecrets() {
  let cfg;
  try { cfg = await getJSON("data/secrets.json"); } catch (e) { return; }
  let typedBuffer = "";
  const typedTriggers = [];
  const byId = {};
  (cfg.secrets || []).forEach(s => { if (s.id) byId[s.id] = s; });

  // Links on a page (e.g. the "Food allergies?" link) that open a secret photo by its id
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("[data-secret]");
    if (!a || !byId[a.dataset.secret]) return;
    e.preventDefault();
    showSecret(byId[a.dataset.secret]);
  });

  (cfg.secrets || []).forEach(s => (s.triggers || []).forEach(t => {
    if (t.type === "typed") { typedTriggers.push({ word: String(t.word).toLowerCase(), secret: s }); return; }
    if (t.type !== "taps") return;
    const isLogo = t.target === "logo";
    const el = isLogo ? document.querySelector(".brand img") : document.getElementById(t.target === "copyright" ? "copyright" : t.target);
    if (!el) return;
    let n = 0, timer;
    el.addEventListener("click", ev => {
      n++;
      clearTimeout(timer);
      if (isLogo) ev.preventDefault();             // hold the Home link briefly while counting taps
      if (n >= (t.count || 5)) { n = 0; showSecret(s); return; }
      timer = setTimeout(() => {
        const taps = n; n = 0;
        if (isLogo && taps) location.href = "index.html";  // normal Home click
      }, 700);
    });
  }));

  if (typedTriggers.length) {
    document.addEventListener("keydown", e => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      typedBuffer = (typedBuffer + e.key.toLowerCase()).slice(-30);
      const hit = typedTriggers.find(t => typedBuffer.endsWith(t.word));
      if (hit) { typedBuffer = ""; showSecret(hit.secret); }
    });
  }
}

(async function init() {
  let event = { name: "Coors Light Cup", tagline: "Golf • Friends • Beer • Tradition" };
  try { event = await getJSON("data/event.json"); } catch (e) {}
  buildChrome(event);
  setupSecrets();
  renderHome(event);
  document.querySelectorAll("[data-src]").forEach(renderDataPage);
})();
