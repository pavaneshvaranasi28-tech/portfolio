const desk = document.getElementById("desk");
const last = sessionStorage.getItem("from");
const items = [
  ...PROJECTS.map((p) => ({ ...p, key: p.id, href: "/desk/project.html?p=" + p.id })),
  ...LINKS.map((l) => ({ ...l, key: l.title })),
];

let stop;
function focusOn(a) {
  if (stop) stop();
  stop = null;
  desk.querySelectorAll(".item.on").forEach((n) => n.classList.remove("on"));
  desk.toggleAttribute("data-focus", !!a);
  if (!a) return;
  a.classList.add("on");
  const art = a.querySelector(".sprite");
  stop = play(art, art.dataset.mode);
}

// names the parts that fly across to the next page
function share(a) {
  desk.querySelectorAll(".item .sprite, .item__title").forEach((n) => (n.style.viewTransitionName = ""));
  a.querySelector(".sprite").style.viewTransitionName = "object";
  a.querySelector(".item__title").style.viewTransitionName = "title";
}

items.forEach((item, i) => {
  const a = el("a", "item");
  a.href = item.href;
  a.style.setProperty("--i", i);
  const art = sprite(item.art);
  if (item.art === "robot") art.dataset.mode = "idle";
  const caption = el("span", "item__caption");
  caption.append(el("span", "item__title", item.title), el("span", "item__line", item.line));
  a.append(art, caption);
  a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") focusOn(a); });
  a.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") focusOn(null); });
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) focusOn(a); });
  a.addEventListener("blur", () => focusOn(null));
  a.addEventListener("click", () => {
    if (!item.id) return;
    sessionStorage.setItem("from", item.id);
    share(a);
  });
  desk.append(a);
  if (item.id && item.id === last) share(a);
});

// objects arrive one by one on a first visit, not when coming back
if (!last) desk.setAttribute("data-enter", "");
addEventListener("pageshow", (e) => { if (e.persisted) { focusOn(null); desk.removeAttribute("data-enter"); } });
