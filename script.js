const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const root = document.documentElement;
const toggle = $(".theme");
toggle.setAttribute("aria-pressed", root.dataset.theme === "dark");
toggle.onclick = () => {
  const dark = root.dataset.theme !== "dark";
  root.dataset.theme = dark ? "dark" : "light";
  toggle.setAttribute("aria-pressed", dark);
  try {
    localStorage.setItem("vd-theme", root.dataset.theme);
  } catch {}
};
$("#year").textContent = new Date().getFullYear();

const menu = $(".menu");
function setMenu(open) {
  menu.setAttribute("aria-expanded", open);
  $("#nav").classList.toggle("open", open);
  if (open) $("#nav a").focus({ preventScroll: true });
}
menu.onclick = () => setMenu(!$("#nav").classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest("header")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#nav").classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
const links = $$("nav a");
function trackScroll() {
  $("header").classList.toggle("pinned", scrollY > 16);
  let current = links.filter((a) => $(a.hash).getBoundingClientRect().top <= innerHeight * 0.34).pop();
  if (innerHeight + scrollY >= root.scrollHeight - 3) current = links.at(-1);
  links.forEach((a) => {
    if (a === current) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  });
}
addEventListener("scroll", trackScroll, { passive: true });
trackScroll();

$$(".filters button").forEach(
  (btn) =>
    (btn.onclick = () => {
      $$(".filters button").forEach((b) => b.setAttribute("aria-pressed", btn === b));
      const filter = btn.dataset.filter;
      $$("[data-category]").forEach((card) => {
        card.hidden = filter !== "all" && !card.dataset.category.split(" ").includes(filter);
      });
    }),
);
$$("[data-open]").forEach(
  (button) =>
    (button.onclick = () => {
      const target = document.getElementById(button.dataset.open);
      button.closest("dialog")?.close();
      target.showModal();
      target.scrollTop = 0;
    }),
);
$$("dialog").forEach(
  (d) =>
    (d.onclick = (e) => {
      const rect = d.getBoundingClientRect();
      if (
        e.target === d &&
        (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      )
        d.close();
    }),
);

const form = $("#inputs");
function updateSheet() {
  $$("[data-value]").forEach((node) => {
    const field = form.elements.namedItem(node.dataset.value);
    const value = field.value.trim();
    const section = node.closest("section");
    if (section) section.hidden = !value;
    node.textContent = value || field.placeholder;
  });
}
form.addEventListener("input", updateSheet);
form.addEventListener("reset", () => requestAnimationFrame(updateSheet));
form.onsubmit = (e) => {
  e.preventDefault();
  updateSheet();
  window.print();
};
updateSheet();

let clearTimer;
$("#copy").onclick = async () => {
  const msg = $('[role="status"]');
  const link = $(".contacts a");
  try {
    await navigator.clipboard.writeText(link.textContent.trim());
    msg.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(link);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    msg.textContent = "Email selected. Use Copy.";
  }
  clearTimeout(clearTimer);
  clearTimer = setTimeout(() => (msg.textContent = ""), 2600);
};
