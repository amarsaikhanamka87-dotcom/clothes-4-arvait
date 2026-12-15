import { renderSiteChrome, setupMotion } from "./chrome.js";
import { renderLookList, renderInsta } from "./render.js";
import { setupRunway } from "./runway.js";
import { setupRunwayScene } from "./runway-scene.js";
import { renderCollection } from "./collection.js";
import { setupBag, addToBag } from "./bag.js";
import { setupFinder } from "./finder.js";
import { renderHeritageEntry } from "./heritage-entry.js";

const CHILD_CATEGORY = "Хүүхэд";
const lookList = document.querySelector("[data-look-list]");

function fillText(selector, text) {
  document.querySelectorAll(selector).forEach((element) => {
    element.textContent = text;
  });
}

function startRunway(adultLooks) {
  fillText("[data-look-total]", String(adultLooks.length).padStart(2, "0"));
  const lookLink = document.querySelector("[data-look-link]");

  const showActiveLook = (index) => {
    const look = adultLooks[index];
    fillText("[data-look-number]", String(index + 1).padStart(2, "0"));
    fillText("[data-look-title]", `${look.title} · ${look.category}`);
    lookLink.href = `/looks/${look.id}`;
    [...lookList.children].forEach((card, cardIndex) =>
      card.classList.toggle("is-active", cardIndex === index),
    );
  };

  let runway = null;
  renderLookList(
    lookList,
    adultLooks,
    (index) => runway?.scrollToLook(index),
    addToBag,
  );
  setupRunwayScene({
    stage: document.querySelector(".stage"),
    section: document.querySelector("[data-runway]"),
  });
  runway = setupRunway({
    section: document.querySelector("[data-runway]"),
    lineup: document.querySelector("[data-lineup]"),
    list: lookList,
    looks: adultLooks,
    onActiveChange: showActiveLook,
  });
  document
    .querySelector("[data-prev]")
    .addEventListener("click", runway.previous);
  document.querySelector("[data-next]").addEventListener("click", runway.next);
}

async function start() {
  renderSiteChrome();
  renderHeritageEntry(document.querySelector("[data-heritage-entry]"));
  setupBag();
  setupMotion();
  try {
    const response = await fetch("/api/site");
    if (!response.ok) throw new Error("site request failed");
    const { looks } = await response.json();
    startRunway(looks.filter((look) => look.category !== CHILD_CATEGORY));
    renderCollection({
      list: document.querySelector("[data-collection]"),
      preview: document.querySelector("[data-preview]"),
      filterGroup: document.querySelector("[data-filters]"),
      looks,
    });
    setupFinder({ section: document.querySelector("#finder"), looks });
    renderInsta(document.querySelector("[data-insta]"), looks.slice(0, 5));
  } catch {
    fillText(
      "[data-look-title]",
      "Мэдээлэл ачаалж чадсангүй. Хуудсаа дахин ачаална уу.",
    );
  }
}

start();
