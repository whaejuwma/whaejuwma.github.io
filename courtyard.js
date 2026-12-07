const cards = [...document.querySelectorAll(".catalog article")];
const categoryNav = document.querySelector(".categories");
const categoryLinks = [...categoryNav.querySelectorAll("a")];
const sections = categoryLinks.map(link => document.getElementById(link.hash.slice(1)));
const cart = document.querySelector("#cart");
const openOrder = document.querySelector("#open-order");
const quantities = new Map();

let activeLink;
let frame = 0;
function syncCategory() {
  frame = 0;
  const marker = categoryNav.offsetHeight + 20;
  const section = sections.findLast(section => section.getBoundingClientRect().top <= marker) || sections[0];
  const link = categoryLinks[sections.indexOf(section)];
  if (link === activeLink) return;
  activeLink?.removeAttribute("aria-current");
  activeLink = link;
  link.setAttribute("aria-current", "location");
  const strip = link.parentElement;
  if (strip.scrollWidth > strip.clientWidth) {
    const offset = link.getBoundingClientRect().left - strip.getBoundingClientRect().left;
    strip.scrollLeft += offset - (strip.clientWidth - link.offsetWidth) / 2;
  }
}
function scheduleSync() {
  if (!frame) frame = requestAnimationFrame(syncCategory);
}
window.addEventListener("scroll", scheduleSync, { passive: true });
window.addEventListener("resize", scheduleSync);
window.addEventListener("pageshow", scheduleSync);
syncCategory();

function updateOrder() {
  const items = document.querySelector("#items");
  items.replaceChildren();
  let count = 0;
  let total = 0;
  for (const [card, quantity] of quantities) {
    const name = card.querySelector("h3").textContent;
    const subtotal = parseInt(card.querySelector("strong").textContent, 10) * quantity;
    total += subtotal;
    count += quantity;
    const row = document.createElement("div");
    row.className = "item";
    row.textContent = `${name} × ${quantity} · ${subtotal} ₽`;
    const remove = document.createElement("button");
    remove.textContent = "−";
    remove.setAttribute("aria-label", `Убрать одну позицию: ${name}`);
    remove.onclick = () => {
      if (quantity === 1) quantities.delete(card);
      else quantities.set(card, quantity - 1);
      updateOrder();
    };
    row.append(remove);
    items.append(row);
  }
  document.querySelector("#count").textContent = count;
  document.querySelector("#cart-price").textContent = `${total} ₽`;
  openOrder.hidden = count === 0;
  if (!count && cart.open) cart.close();
  document.querySelector("#total").textContent = count ? `Итого: ${total} ₽` : "Пока пусто. Выберите что-нибудь из меню.";
}

for (const card of cards) {
  const add = document.createElement("button");
  add.className = "add";
  add.textContent = "+";
  add.setAttribute("aria-label", `Добавить: ${card.querySelector("h3").textContent}`);
  add.onclick = () => {
    quantities.set(card, (quantities.get(card) || 0) + 1);
    updateOrder();
  };
  card.querySelector("div").append(add);
}
openOrder.onclick = () => {
  updateOrder();
  cart.showModal();
};
document.querySelector("#close-order").onclick = () => cart.close();
