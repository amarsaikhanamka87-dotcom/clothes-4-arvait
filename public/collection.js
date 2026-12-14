import { assetUrl } from "./render.js";

// Typographic index of the whole collection, with a floating photo preview on hover.
function buildRow(look, position) {
  const item = document.createElement("li");
  item.className = "index-row";
  item.dataset.category = look.category;
  item.innerHTML = `
    <a class="index-link" href="/looks/${look.id}">
      <span class="index-number"></span>
      <span class="index-thumb"><img alt="" loading="lazy"></span>
      <span class="index-title"></span>
      <span class="index-category"></span>
      <span class="index-arrow" aria-hidden="true">→</span>
    </a>`;
  item.querySelector(".index-number").textContent = String(position).padStart(
    2,
    "0",
  );
  item.querySelector(".index-thumb img").src = assetUrl(look.image);
  item.querySelector(".index-title").textContent = look.title;
  item.querySelector(".index-category").textContent = look.category;
  item.querySelector(".index-link").dataset.image = assetUrl(look.image);
  return item;
}

function setupPreview(list, preview) {
  const previewImage = preview.querySelector("img");
  const canHover = window.matchMedia("(hover: hover)").matches;
  if (!canHover) return;

  list.addEventListener("pointerover", (event) => {
    const link = event.target.closest(".index-link");
    if (!link) return;
    previewImage.src = link.dataset.image;
    preview.classList.add("is-visible");
  });
  list.addEventListener("pointerleave", () =>
    preview.classList.remove("is-visible"),
  );
  list.addEventListener("pointermove", (event) => {
    preview.style.transform = `translate(${event.clientX + 32}px, ${event.clientY - 160}px)`;
  });
}

function setupFilters(filterGroup, list) {
  filterGroup.addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    const category = button.dataset.filter;
    filterGroup.querySelectorAll("[data-filter]").forEach((other) => {
      other.classList.toggle("is-active", other === button);
      other.setAttribute("aria-pressed", String(other === button));
    });
    [...list.children].forEach((row) => {
      row.hidden = category !== "all" && row.dataset.category !== category;
    });
  });
}

export function renderCollection({ list, preview, filterGroup, looks }) {
  list.replaceChildren(
    ...looks.map((look, index) => buildRow(look, index + 1)),
  );
  setupPreview(list, preview);
  setupFilters(filterGroup, list);
}
