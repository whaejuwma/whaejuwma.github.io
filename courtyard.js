const cards = [...document.querySelectorAll(".catalog article")];
const filters = document.querySelector(".filters");
const cart = document.querySelector("#cart");
const openOrder = document.querySelector("#open-order");
const quantities = new Map();

filters.hidden = false;
openOrder.hidden = false;
for (const filter of filters.querySelectorAll("button")) {
  filter.onclick = () => {
    for (const button of filters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button === filter));
    }
    for (const card of cards) {
      card.hidden = filter.dataset.filter !== "all" && card.dataset.kind !== filter.dataset.filter;
    }
  };
}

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
