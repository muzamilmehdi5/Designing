(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Header state ---------- */
  const header = $("[data-header]");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $("[data-nav-toggle]");
  const menu = $("#primary-nav");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => e.matches && setMenu(false));

  /* ---------- Active nav link on scroll ---------- */
  const links = $$(".nav__menu a[href^='#']:not(.btn)");
  const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));

  /* ---------- Toast ---------- */
  const toast = $("[data-toast]");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  /* ---------- Quantity ---------- */
  let qty = 1;
  const qtyOut = $("[data-qty-value]");
  $$("[data-qty]").forEach((b) =>
    b.addEventListener("click", () => {
      qty = Math.min(12, Math.max(1, qty + Number(b.dataset.qty)));
      qtyOut.textContent = qty;
    })
  );

  /* ---------- Cart ---------- */
  const STORE = "naz-cart";
  let cartQty = Number(localStorage.getItem(STORE)) || 0;
  const countEl = $("[data-cart-count]");
  const body = $("[data-cart-body]");
  const drawer = $("#cart");
  const scrim = $(".cart-scrim");
  const openBtn = $("[data-cart-open]");

  const renderCart = () => {
    countEl.textContent = cartQty;
    countEl.classList.toggle("has-items", cartQty > 0);
    openBtn.setAttribute("aria-label", `Open cart, ${cartQty} item${cartQty === 1 ? "" : "s"}`);
    localStorage.setItem(STORE, String(cartQty));
    body.innerHTML = cartQty
      ? `<div class="cart__line">
           <img src="assets/mango-anchar-jar.webp" alt="">
           <div><h3>Karibbean Flavours Mango Anchar</h3><p>Pickled Mangoes · Qty ${cartQty}</p><p>Price to be announced</p></div>
           <button type="button" class="cart__remove" data-cart-remove>Remove</button>
         </div>`
      : `<p class="cart__empty">Your cart is empty.</p>`;
  };

  let lastFocus;
  const setCart = (open) => {
    if (open) lastFocus = document.activeElement;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("is-locked", open);
    if (open) {
      scrim.hidden = false;
      requestAnimationFrame(() => scrim.classList.add("is-visible"));
      drawer.focus();
    } else {
      scrim.classList.remove("is-visible");
      setTimeout(() => (scrim.hidden = true), 350);
      lastFocus && lastFocus.focus && lastFocus.focus();
    }
  };

  openBtn.addEventListener("click", () => setCart(true));
  $$("[data-cart-close]").forEach((el) => el.addEventListener("click", () => setCart(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (drawer.classList.contains("is-open")) setCart(false);
    else if (menu.classList.contains("is-open")) setMenu(false);
  });
  body.addEventListener("click", (e) => {
    if (!e.target.closest("[data-cart-remove]")) return;
    cartQty = 0;
    renderCart();
  });

  $("[data-add-to-cart]").addEventListener("click", () => {
    cartQty += qty;
    renderCart();
    countEl.classList.remove("bump");
    void countEl.offsetWidth;
    countEl.classList.add("bump");
    showToast(`${qty} × Mango Anchar added to your cart`);
    qty = 1;
    qtyOut.textContent = qty;
  });

  renderCart();

  /* ---------- Story expand ---------- */
  const storyBtn = $("[data-story-cta]");
  const storyMore = $("#story-more");
  storyBtn.addEventListener("click", () => {
    const open = storyMore.hidden;
    storyMore.hidden = !open;
    storyBtn.setAttribute("aria-expanded", String(open));
    storyBtn.textContent = open ? "Show Less" : "Discover Our Story";
  });

  /* ---------- Legal links (single-page build) ---------- */
  $$("[data-soon]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(`${a.textContent} will be published soon.`);
    })
  );

  /* ---------- Subtle reveal ---------- */
  const revealTargets = $$(".section-head, .product__visual, .product__copy, .why__item, .serve__item, .story__copy, .final__inner");
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  revealTargets.forEach((el) => io.observe(el));
})();
