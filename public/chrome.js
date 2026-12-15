// Shared site header, footer and bag dialog, used by the home page and every look page.
const INSTAGRAM_BRAND = "https://www.instagram.com/durvun_arvait_brand/";
const INSTAGRAM_HOUSE =
  "https://www.instagram.com/durvun_arvait_soyliin_urguu/";

const headerMarkup = `
  <a class="skip-link" href="#top">Үндсэн агуулга руу шилжих</a>
  <header class="topbar" data-topbar>
    <a class="logo" href="/"><img src="/images/logo.jpg" alt=""><span>DURVUN ARVAIT</span></a>
    <nav class="main-nav" aria-label="Үндсэн цэс">
      <a href="/#tuukh">Үүх түүх</a><a href="/#runway">Runway</a><a href="/#queens">Хатдын хувцас</a><a href="/#collection">Цуглуулга</a><a href="/#finder">Дээл сонгох</a><a href="/#huree">Hüree Party</a><a href="/#urguu">Өргөө</a>
    </nav>
    <div class="topbar-right">
      <a href="${INSTAGRAM_BRAND}" target="_blank" rel="noopener">Instagram</a>
      <button class="bag-button" type="button" data-open-bag>Сагс (<span data-bag-count>0</span>)</button>
    </div>
  </header>`;

const footerMarkup = `
  <footer class="footer">
    <div class="ornament-band"></div>
    <div class="footer-main">
      <div class="footer-brand">
        <img src="/images/logo.jpg" alt="">
        <p class="footer-name">Дөрвөн Арвайт</p>
        <p class="footer-motto">Өв соёлоос ургасан загвар</p>
      </div>
      <p class="mongol-script footer-script" lang="mn-Mong" aria-hidden="true">ᠮᠣᠩᠭᠣᠯ ᠳᠡᠪᠡᠯ</p>
      <nav class="footer-col" aria-label="Footer цэс">
        <p class="footer-label">Цэс</p>
        <a href="/#tuukh">Үүх түүх</a><a href="/#runway">Runway</a><a href="/#queens">Хатдын хувцас</a><a href="/#collection">Цуглуулга</a><a href="/#finder">Дээл сонгох</a><a href="/#huree">Hüree Party</a>
      </nav>
      <div class="footer-col">
        <p class="footer-label">Холбоо барих</p>
        <p>Дөрвөн Арвайт Соёлын өргөө<br>Талбайн урд өнцөг, Урчуудын эвлэлийн хороо 2</p>
        <a href="${INSTAGRAM_BRAND}" target="_blank" rel="noopener">@durvun_arvait_brand</a>
        <a href="${INSTAGRAM_HOUSE}" target="_blank" rel="noopener">@durvun_arvait_soyliin_urguu</a>
      </div>
    </div>
    <div class="footer-bottom"><span>© 2026 Дөрвөн Арвайт</span><span>Mongolian heritage — timeless fashion</span></div>
  </footer>
  <dialog class="bag" data-bag aria-label="Сагс">
    <form class="bag-form" data-order-form>
      <h3>Сагс</h3>
      <ul data-bag-items></ul>
      <label class="visually-hidden" for="bag-name">Нэр</label>
      <input id="bag-name" name="name" placeholder="Нэр" required maxlength="80" autocomplete="name">
      <label class="visually-hidden" for="bag-phone">Утас</label>
      <input id="bag-phone" name="phone" placeholder="Утас" required autocomplete="tel">
      <p class="form-message" data-form-message role="status"></p>
      <div class="bag-actions">
        <button type="button" data-close-bag>Хаах</button>
        <button type="submit">Захиалах</button>
      </div>
    </form>
  </dialog>`;

export function renderSiteChrome() {
  document
    .querySelector("[data-site-header]")
    ?.insertAdjacentHTML("afterbegin", headerMarkup);
  document
    .querySelector("[data-site-footer]")
    ?.insertAdjacentHTML("afterbegin", footerMarkup);
}

export function setupMotion() {
  document.documentElement.classList.replace("no-js", "js-motion");
  const topbar = document.querySelector("[data-topbar]");
  window.addEventListener(
    "scroll",
    () => topbar?.classList.toggle("is-scrolled", window.scrollY > 10),
    { passive: true },
  );

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12 },
  );
  document
    .querySelectorAll(".reveal")
    .forEach((element) => observer.observe(element));
}
