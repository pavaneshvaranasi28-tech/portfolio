const id = new URLSearchParams(location.search).get("p");
const index = Math.max(0, PROJECTS.findIndex((p) => p.id === id));
const p = PROJECTS[index];
const next = PROJECTS[(index + 1) % PROJECTS.length];
const todo = (what) => el("p", "todo", "Add " + what + " in data.js");
document.title = p.title + " · Pavanesh Varanasi";
sessionStorage.setItem("from", p.id);

// ---- header: facts on the left, project window on the right ----
const hero = el("header", "hero");
hero.style.setProperty("--sky", p.sky);
const wrap = el("div", "wrap");
const text = el("div", "enter");
const facts = el("dl", "facts");
["role", "team", "timeline", "status"].forEach((key) => {
  const d = el("div");
  const dd = el("dd");
  if (p[key]) dd.textContent = p[key]; else dd.append(todo("your " + key));
  d.append(el("dt", "label", key), dd);
  facts.append(d);
});
const h1 = el("h1", "", p.title);
h1.style.viewTransitionName = "title";
text.append(el("div", "tag", p.tag), h1, facts);

const show = el("div", "show");
const win = el("div", "window enter");
const bar = el("div", "window__bar");
bar.append(el("i"), el("i"), el("i"), el("b"), el("span", "label", p.tag), el("b"));
const img = el("img");
img.src = "../assets/thumbs/pavanesh/" + p.image;
img.alt = p.title;
win.append(bar, img);
const object = sprite(p.art);
object.style.viewTransitionName = "object";
show.append(win, object);
show.addEventListener("pointerenter", () => { show.stop = play(object); });
show.addEventListener("pointerleave", () => show.stop && show.stop());
wrap.append(text, show);

// ragged pixel edge: squares get denser toward the bottom
const edge = el("canvas", "edge");
edge.width = 320; edge.height = 8;
const eg = edge.getContext("2d");
eg.fillStyle = "#fcfbf8";
for (let y = 0; y < 8; y++)
  for (let x = 0; x < 320; x++) if (Math.random() < (y + 1) / 8) eg.fillRect(x, y, 1, 1);
hero.append(wrap, edge);

// ---- write-up ----
const body = el("div", "body");
body.append(el("h2", "", p.line));
(p.sections || [["The problem"], ["What I did"], ["What I learned"]]).forEach(([title, copy]) => {
  const s = el("section", "reveal");
  s.append(el("h2", "", title), copy ? el("p", "", copy) : todo("“" + title + "”"));
  body.append(s);
});
const full = el("a", "button", "See the full project ↗");
full.href = p.link;
const nextLink = el("a", "next", "Next: " + next.title + " →");
nextLink.href = "project.html?p=" + next.id;
body.append(full, nextLink);
document.getElementById("page").append(hero, body);

if (!STILL) {
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
  }));
  body.querySelectorAll(".reveal").forEach((s) => { s.classList.add("waiting"); seen.observe(s); });
}

// ---- the robot sleeps top left; charge it and it walks over and back ----
const home = document.getElementById("back");
const charge = document.getElementById("charge");
const bot = sprite("robot");
const dock = sprite("charger");
home.append(bot);
charge.append(dock);
let stopBot = play(bot, "sleep", 500);
const act = (mode, ms) => { stopBot(); stopBot = play(bot, mode, ms); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const move = (from, to) => STILL ? Promise.resolve() :
  home.animate([{ translate: from + "px 0" }, { translate: to + "px 0" }],
    { duration: Math.max(900, Math.abs(to - from) * 2.2), easing: "steps(24)", fill: "forwards" }).finished;

let busy = false;
charge.addEventListener("click", async () => {
  if (busy) return;
  busy = true;
  charge.setAttribute("aria-busy", "true");
  const far = charge.getBoundingClientRect().left - home.getBoundingClientRect().left - home.offsetWidth * .8;
  act("idle", 200); await wait(500);
  act("walk", 180); await move(0, far);
  act("charge", 260);
  const stopDock = play(dock, "", 260);
  await wait(2600);
  stopDock();
  act("walk", 180); await move(far, 0);
  act("sleep", 500);
  busy = false;
  charge.removeAttribute("aria-busy");
});

// ---- the header breaks into pixels as you scroll, and rebuilds as you scroll back ----
if (!STILL) {
  const CELL = 6;
  const veil = el("canvas", "veil");
  veil.setAttribute("aria-hidden", "true");
  hero.append(veil);
  const vg = veil.getContext("2d");
  let order, painted, hold = 0, queued = false;

  function paint() {
    queued = false;
    // nothing happens until the bottom of a tall header has been seen
    const t = Math.min(1, Math.max(0, (scrollY - hold) / (hero.offsetHeight * .45)));
    const want = Math.round(t * order.length);
    // cover or uncover only the squares that changed since the last frame
    vg.fillStyle = "#fcfbf8";
    for (; painted < want; painted++) vg.fillRect(order[painted] % veil.width, order[painted] / veil.width | 0, 1, 1);
    for (; painted > want; painted--) vg.clearRect(order[painted - 1] % veil.width, (order[painted - 1] / veil.width) | 0, 1, 1);
  }

  function size() {
    veil.width = Math.ceil(hero.offsetWidth / CELL);
    veil.height = Math.ceil(hero.offsetHeight / CELL);
    order = [...Array(veil.width * veil.height).keys()];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.random() * (i + 1) | 0;
      [order[i], order[j]] = [order[j], order[i]];
    }
    painted = 0;
    // the header stays put while it breaks up
    hold = Math.max(0, hero.offsetHeight - innerHeight);
    hero.style.top = -hold + "px";
    paint();
  }

  new ResizeObserver(size).observe(hero);
  addEventListener("resize", size);
  addEventListener("scroll", () => {
    if (!queued) { queued = true; requestAnimationFrame(paint); }
  }, { passive: true });
}
