// A looping stack of cards. Project words come from desk/data.js; the sketch and
// info cards are below. Paths are relative to the home page.
const THUMBS = "assets/thumbs/pavanesh/";
const RESUME = LINKS.find((l) => l.title === "Résumé").href;
const MAIL = LINKS.find((l) => l.title === "Mail").href.replace("mailto:", "");

const CARDS = [
  ...PROJECTS.filter((p) => p.id !== "receipt-sketches").map((p) => ({ ...p, type: "projects" })),
  ...PROJECTS.filter((p) => p.id === "receipt-sketches").map((p) => ({ ...p, type: "sketches" })),
  { id: "me", type: "info", title: "Pavanesh Varanasi", tag: "Hello", image: "profile.png",
    line: "UI/UX and branding designer in Karnataka, India, building digital products and visual identities with purpose.",
    links: [["About me", "about"]] },
  { id: "education", type: "info", title: "Education", tag: "Now", big: "M.Des, NIFT", tone: "#d9ff3f",
    line: "Master of Design, National Institute of Fashion Technology (NIFT), Bengaluru. 2026 to present.",
    links: [["Résumé", RESUME]] },
  { id: "practice", type: "info", title: "What I do", tag: "Practice", big: "Brand + UX", tone: "#2233ee", ink: "#fff",
    line: "Brand strategy and identity, information, product, space and user experience design. Outside work: sketching, toy making and film photography.",
    links: [["About me", "about"]] },
  { id: "contact", type: "info", title: "Get in touch", tag: "Contact", big: "Say hello", tone: "#ff3b1f",
    line: MAIL, copy: MAIL, links: [["Email me", "mailto:" + MAIL], ["Résumé", RESUME]] },
];

const FILTERS = [["all", "All"], ["projects", "Projects"], ["sketches", "Sketches"], ["info", "Info"]];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const stage = document.getElementById("stage");
const bar = document.getElementById("filters");
const ind = bar.querySelector(".ind");

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
}
function link(text, href, cls = "pill") {
  const a = el("a", cls, text);
  a.href = href;
  if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  return a;
}
const mod = (n, m) => ((n % m) + m) % m;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// ---- build ----
CARDS.forEach((c) => {
  const card = el("article", "card");
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", c.title + ", " + c.tag);
  const lift = el("div", "lift");
  const inner = el("div", "inner");
  const front = el("div", "face front");
  if (c.tone) front.style.setProperty("--tone", c.tone);
  if (c.ink) front.style.setProperty("--tone-ink", c.ink);
  if (c.image) {
    const img = el("img");
    img.src = THUMBS + c.image;
    img.alt = "";
    img.draggable = false;
    front.append(img);
  } else {
    const cover = el("div", "cover");
    cover.append(el("span", "label", c.tag), el("b", "", c.big));
    front.append(cover);
  }
  const drawer = el("div", "drawer");
  drawer.append(el("span", "label", c.tag), el("h2", "", c.title));
  front.append(drawer);
  inner.append(front);

  // info and sketch cards turn over; project cards open a sheet
  if (c.type !== "projects") {
    const back = el("div", "face back");
    back.inert = true;
    const top = el("div");
    top.append(el("span", "label", c.tag), el("h2", "", c.title), el("p", "", c.line));
    const pills = el("div", "pills");
    (c.links || [["See more ↗", c.link]]).forEach(([t, h]) => pills.append(link(t, h)));
    if (c.copy) {
      const b = el("button", "pill", "Copy email");
      b.type = "button";
      b.addEventListener("click", () => navigator.clipboard.writeText(c.copy).then(
        () => { b.textContent = "Copied ✓"; setTimeout(() => (b.textContent = "Copy email"), 1600); },
        () => { b.textContent = "Select it above"; }));
      pills.append(b);
    }
    back.append(top, pills);
    inner.append(back);
    c.back = back;
  }
  lift.append(inner);
  card.append(lift);
  stage.append(card);
  c.el = card;

  card.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && c === front_()) card.classList.add("cap"); });
  card.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") card.classList.remove("cap"); });
});

FILTERS.forEach(([id, label]) => {
  const b = el("button", "", label);
  b.type = "button";
  b.dataset.id = id;
  const count = id === "all" ? CARDS.length : CARDS.filter((c) => c.type === id).length;
  b.append(el("span", "n", String(count)));
  b.addEventListener("click", () => setFilter(id));
  bar.append(b);
});

// ---- state ----
let list = CARDS;   // cards in the current filter
let pos = 0;        // where the stack is, in cards
let target = 0;     // where it is heading
let frame = 0, settle = 0, size = { w: 440, h: 300, x: 0, y: 0, k: 1 };
const front_ = () => list[mod(Math.round(target), list.length)];

function measure() {
  // room between the wordmark and the filter pill; the whole stack is 1.71 cards wide in height
  const top = 80, bottom = 92;
  const w = Math.max(180, Math.min(440, innerWidth - 40, (innerHeight - top - bottom) / 1.71));
  const h = w * .68;
  const k = w / 440;
  // the front card sits just above the pill; the rest rise behind it
  const y = top + Math.max(0, (innerHeight - top - bottom - h - 450 * k) / 2);
  size = { w, h, x: (innerWidth - w) / 2, y, k };
  CARDS.forEach((c) => { c.el.style.width = w + "px"; c.el.style.height = h + "px"; });
  draw();
}

// how far up each depth sits, in design pixels from the back
const RISE = [450, 300, 180, 90, 30, 0];

function draw() {
  const n = list.length;
  const { x, y, k } = size;
  const current = front_();
  CARDS.forEach((c) => {
    const i = list.indexOf(c);
    let d = i < 0 ? 99 : mod(i - pos, n);
    if (d > n - 1) d -= n;          // on its way out below, or coming back
    const hidden = i < 0 || d >= 5.5;
    let top, scale, opacity = 1;
    if (d < 0) {                    // leaving: drop off the bottom
      top = y + 450 * k + -d * (innerHeight - y - 450 * k + 20);
      scale = 1;
    } else {
      const a = Math.min(Math.floor(d), 4), t = Math.min(d - a, 1);
      top = y + (RISE[a] + (RISE[a + 1] - RISE[a]) * t) * k;
      scale = 1 - Math.min(d, 5) * .09;
      opacity = clamp(5.5 - d, 0, 1);
    }
    const s = c.el.style;
    s.transform = `translate3d(${x}px, ${top}px, 0) scale(${scale})`;
    s.opacity = hidden ? 0 : opacity;
    s.visibility = hidden || c === openCard ? "hidden" : "visible";
    s.zIndex = d < 0 ? 20 : 15 - Math.round(d);
    const isFront = c === current;
    c.el.tabIndex = isFront ? 0 : -1;
    if (!isFront) { c.el.classList.remove("cap"); flip(c, false); }
  });
}

function flip(c, on) {
  if (!c.back) return;
  c.el.classList.toggle("flipped", on);
  c.back.inert = !on;
}

function tick() {
  pos += (target - pos) * (still.matches ? 1 : .14);
  if (Math.abs(target - pos) < .001) pos = target;
  draw();
  frame = pos === target ? 0 : requestAnimationFrame(tick);
}
function go(to) {
  target = to;
  stage.classList.remove("sorting");
  if (!frame) frame = requestAnimationFrame(tick);
}

function moveIndicator() {
  const on = bar.querySelector('[aria-pressed="true"]');
  ind.style.width = on.offsetWidth + "px";
  ind.style.transform = `translateX(${on.offsetLeft}px)`;
}

function setFilter(id, quiet) {
  list = id === "all" ? CARDS : CARDS.filter((c) => c.type === id);
  cancelAnimationFrame(frame);
  frame = 0;
  pos = target = 0;
  stage.classList.toggle("sorting", !quiet);
  bar.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === id));
  draw();
  moveIndicator();
  // the count widens the button after this frame, so measure again when it has
  setTimeout(moveIndicator, 360);
  if (!quiet) history.replaceState(null, "", id === "all" ? location.pathname : "#" + id);
}

// ---- input ----
stage.addEventListener("wheel", (e) => {
  e.preventDefault();
  const px = e.deltaY * (e.deltaMode === 1 ? 32 : 1);
  go(target + clamp(px / 180, -1, 1));
  clearTimeout(settle);
  settle = setTimeout(() => go(Math.round(target)), 140);
}, { passive: false });

let drag = null, dragged = false;
stage.addEventListener("pointerdown", (e) => {
  if (e.button || e.target.closest(".back a, .back button")) return;
  drag = { y: e.clientY, from: pos, last: e.clientY, at: e.timeStamp, v: 0 };
  dragged = false;
});
addEventListener("pointermove", (e) => {
  if (!drag) return;
  const dy = e.clientY - drag.y;
  if (!dragged && Math.abs(dy) < 8) return;
  dragged = true;
  stage.classList.add("dragging");
  drag.v = (e.clientY - drag.last) / Math.max(1, e.timeStamp - drag.at);
  drag.last = e.clientY;
  drag.at = e.timeStamp;
  cancelAnimationFrame(frame);
  frame = 0;
  stage.classList.remove("sorting");
  pos = target = drag.from + dy / (170 * size.k);
  draw();
});
function release() {
  if (!drag) return;
  if (dragged) go(Math.round(pos + clamp(drag.v * 1.2, -2, 2)));
  drag = null;
  stage.classList.remove("dragging");
}
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

stage.addEventListener("click", (e) => {
  if (e.target.closest("a, button") || dragged) return;
  const card = e.target.closest(".card");
  if (!card) return;
  const c = CARDS.find((k) => k.el === card);
  const n = list.length;
  let step = mod(list.indexOf(c) - Math.round(target), n);
  if (step) { if (step > n / 2) step -= n; go(Math.round(target) + step); return; }
  activate(c);
});

function activate(c) {
  if (c.type === "projects") return openProject(c, true);
  flip(c, !c.el.classList.contains("flipped"));
}

addEventListener("keydown", (e) => {
  if (sheet) { if (e.key === "Escape") closeProject(); return; }
  if (e.target.closest("a, .pill")) return;
  const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
  if (step) {
    e.preventDefault();
    const hadFocus = stage.contains(document.activeElement);
    go(Math.round(target) + step);
    if (hadFocus) { draw(); front_().el.focus(); }
  } else if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("card")) {
    e.preventDefault();
    activate(front_());
  } else if (e.key === "Escape") {
    flip(front_(), false);
  }
});

// ---- project sheet: grows out of its card and shrinks back into it ----
let sheet = null, scrim = null, openCard = null;
const rectOf = (r, radius) => ({ top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px", borderRadius: radius });

function openProject(c, push) {
  if (sheet) return;
  const from = c.el.querySelector(".inner").getBoundingClientRect();
  openCard = c;

  scrim = el("div", "scrim");
  scrim.addEventListener("click", closeProject);
  sheet = el("div", "sheet");
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", c.title);
  const close = el("button", "close", "×");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.addEventListener("click", closeProject);
  const scroll = el("div", "scroll");
  const hero = el("img", "hero");
  hero.src = THUMBS + c.image;
  hero.alt = c.title;
  const copy = el("div", "copy");
  copy.append(el("span", "label", c.tag), el("h2", "", c.title), el("p", "", c.line));
  // only what is filled in data.js shows; blanks stay off the page
  const facts = el("dl");
  ["role", "team", "timeline", "status"].filter((k) => c[k]).forEach((k) => {
    const d = el("div");
    d.append(el("dt", "label", k), el("dd", "", c[k]));
    facts.append(d);
  });
  if (facts.children.length) copy.append(facts);
  (c.sections || []).forEach(([title, text]) => copy.append(el("h3", "", title), el("p", "", text)));
  const actions = el("div", "actions");
  const next = PROJECTS.filter((p) => p.id !== "receipt-sketches");
  const after = next[(next.findIndex((p) => p.id === c.id) + 1) % next.length];
  const more = el("button", "pill quiet", "Next: " + after.title + " →");
  more.type = "button";
  more.addEventListener("click", () => {
    closeProject(null, true);
    const nextCard = CARDS.find((k) => k.id === after.id);
    pos = target = list.indexOf(nextCard);
    draw();
    openProject(nextCard, false);
    history.replaceState({ sheet: true }, "", "#p/" + after.id);
  });
  actions.append(link("See the full project ↗", c.link), more);
  copy.append(actions);
  scroll.append(hero, copy);
  sheet.append(close, scroll);
  document.body.append(scrim, sheet);

  stage.inert = bar.inert = true;
  document.getElementById("wordmark").inert = true;
  draw();
  const to = sheet.getBoundingClientRect();
  const radius = getComputedStyle(sheet).borderRadius;
  if (!still.matches) sheet.animate([rectOf(from, "20px"), rectOf(to, radius)], { duration: 550, easing: "cubic-bezier(.16,1,.3,1)" });
  sheet.offsetWidth;
  scrim.classList.add("on");
  sheet.classList.add("ready");
  close.focus({ preventScroll: true });
  if (push) history.pushState({ sheet: true }, "", "#p/" + c.id);
}

// the close button and Esc go back in history, which lands in popstate
function closeProject(e, instant) {
  if (!sheet) return;
  if (!instant && history.state && history.state.sheet) return history.back();
  const s = sheet, sc = scrim, c = openCard;
  sheet = scrim = null;
  const done = () => {
    s.remove();
    sc.remove();
    if (sheet) return;
    openCard = null;
    draw();
    c.el.focus({ preventScroll: true });
  };
  stage.inert = bar.inert = false;
  document.getElementById("wordmark").inert = false;
  if (!instant) history.replaceState(null, "", location.pathname);
  if (instant || still.matches) return done();
  // measure where the card will be, without the hover lift
  c.el.classList.remove("cap");
  const to = c.el.getBoundingClientRect();
  s.classList.remove("ready");
  sc.classList.remove("on");
  s.querySelector(".scroll").scrollTop = 0;
  s.animate([rectOf(s.getBoundingClientRect(), getComputedStyle(s).borderRadius), rectOf(to, "20px")],
    { duration: 420, easing: "cubic-bezier(.16,1,.3,1)", fill: "forwards" }).finished.then(done);
}

addEventListener("popstate", () => {
  if (sheet) { history.replaceState(null, "", location.href); closeProject(); }
  else route();
});

document.getElementById("wordmark").addEventListener("click", () => setFilter("all"));

// ---- start: #info style links pick a filter, #p/<id> opens a project ----
function route() {
  const hash = location.hash.slice(1);
  const project = CARDS.find((c) => c.type === "projects" && "p/" + c.id === hash);
  setFilter(FILTERS.some(([id]) => id === hash) ? hash : "all", true);
  if (project) {
    pos = target = list.indexOf(project);
    draw();
    openProject(project, false);
  }
}
addEventListener("resize", () => { measure(); moveIndicator(); });
measure();
route();
document.fonts.ready.then(moveIndicator);
