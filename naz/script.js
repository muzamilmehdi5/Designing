(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const isProductPage = document.body.classList.contains("page-product");

  /* ---------- Header state ---------- */
  const header = $("[data-header]");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const toggle = $("[data-nav-toggle]");
  const menu = $("#primary-nav");
  const setMenu = (open) => {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("is-locked", open);
  };
  if (toggle && menu) {
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => e.matches && setMenu(false));
  }

  /* ---------- Active nav link on scroll (home page only) ---------- */
  if (!isProductPage) {
    const links = $$(".nav__menu a[href^='#']:not(.btn)");
    const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Toast ---------- */
  const toast = $("[data-toast]");
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  /* ---------- Price (editable placeholder) ---------- */
  const priceEl = $("[data-price]");
  const unitPrice = priceEl && priceEl.dataset.amount ? Number(priceEl.dataset.amount) : null;
  const currency = (priceEl && priceEl.dataset.currency) || "";
  const fmt = (n) => {
    try {
      return currency ? new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n) : n.toFixed(2);
    } catch (e) { return n.toFixed(2); }
  };
  if (priceEl && unitPrice !== null && !Number.isNaN(unitPrice)) {
    const out = $("[data-price-value]", priceEl);
    if (out) out.textContent = fmt(unitPrice);
  }

  /* ---------- Quantity ---------- */
  let qty = 1;
  const MAX_QTY = 12;
  const qtyOut = $("[data-qty-value]");
  const qtyBtns = $$("[data-qty]");
  const renderQty = () => {
    if (qtyOut) qtyOut.textContent = qty;
    qtyBtns.forEach((b) => {
      const step = Number(b.dataset.qty);
      b.disabled = (step < 0 && qty <= 1) || (step > 0 && qty >= MAX_QTY);
    });
  };
  qtyBtns.forEach((b) =>
    b.addEventListener("click", () => {
      qty = Math.min(MAX_QTY, Math.max(1, qty + Number(b.dataset.qty)));
      renderQty();
    })
  );
  renderQty();

  /* ---------- Cart ---------- */
  const STORE = "naz-cart";
  const read = () => { try { return Number(localStorage.getItem(STORE)) || 0; } catch (e) { return 0; } };
  const save = (n) => { try { localStorage.setItem(STORE, String(n)); } catch (e) { /* storage unavailable */ } };
  let cartQty = read();
  const countEl = $("[data-cart-count]");
  const body = $("[data-cart-body]");
  const drawer = $("#cart");
  const scrim = $(".cart-scrim");
  const openBtn = $("[data-cart-open]");

  const renderCart = () => {
    if (countEl) {
      countEl.textContent = cartQty;
      countEl.classList.toggle("has-items", cartQty > 0);
    }
    if (openBtn) openBtn.setAttribute("aria-label", `Open cart, ${cartQty} item${cartQty === 1 ? "" : "s"}`);
    save(cartQty);
    if (!body) return;
    const total = unitPrice !== null && !Number.isNaN(unitPrice) ? fmt(unitPrice * cartQty) : "Price to be announced";
    body.innerHTML = cartQty
      ? `<div class="cart__line">
           <img src="assets/mango-anchar-jar.webp" alt="">
           <div><h3>Karibbean Flavours Mango Anchar</h3><p>Traditional Pickled Mangoes · Qty ${cartQty}</p><p>${total}</p></div>
           <button type="button" class="cart__remove" data-cart-remove>Remove</button>
         </div>`
      : `<p class="cart__empty">Your cart is empty.</p>`;
  };

  let lastFocus;
  const setCart = (open) => {
    if (!drawer || !scrim) return;
    if (open) lastFocus = document.activeElement;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("is-locked", open);
    if (open) {
      scrim.hidden = false;
      requestAnimationFrame(() => scrim.classList.add("is-visible"));
      drawer.focus();
    } else {
      scrim.classList.remove("is-visible");
      setTimeout(() => (scrim.hidden = true), 350);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  };

  if (openBtn) openBtn.addEventListener("click", () => setCart(true));
  $$("[data-cart-close]").forEach((el) => el.addEventListener("click", () => setCart(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (drawer && drawer.classList.contains("is-open")) setCart(false);
    else if (menu && menu.classList.contains("is-open")) setMenu(false);
  });
  if (body) body.addEventListener("click", (e) => {
    if (!e.target.closest("[data-cart-remove]")) return;
    cartQty = 0;
    renderCart();
  });

  const addToCart = () => {
    const added = qty;
    cartQty += added;
    renderCart();
    if (countEl) {
      countEl.classList.remove("bump");
      void countEl.offsetWidth;
      countEl.classList.add("bump");
    }
    qty = 1;
    renderQty();
    return added;
  };

  $$("[data-add-to-cart]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const added = addToCart();
      showToast(`${added} × Mango Anchar added to your cart`);
    })
  );
  $$("[data-buy-now]").forEach((btn) =>
    btn.addEventListener("click", () => {
      addToCart();
      setCart(true);
    })
  );

  renderCart();

  /* ---------- Story expand (home page) ---------- */
  const storyBtn = $("[data-story-cta]");
  const storyMore = $("#story-more");
  if (storyBtn && storyMore) {
    storyBtn.addEventListener("click", () => {
      const open = storyMore.hidden;
      storyMore.hidden = !open;
      storyBtn.setAttribute("aria-expanded", String(open));
      storyBtn.textContent = open ? "Show Less" : "Discover Our Story";
    });
  }

  /* ---------- Product gallery + zoom ---------- */
  const gallery = $("[data-gallery]");
  if (gallery) {
    const stage = $("[data-zoom]", gallery);
    const main = $("[data-main]", gallery);
    const thumbs = $$(".pd__thumb", gallery);
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");

    const setZoom = (on) => stage.classList.toggle("is-zoomed", on);
    const moveOrigin = (e) => {
      const r = stage.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      main.style.transformOrigin = `${x}% ${y}%`;
    };

    stage.addEventListener("pointerenter", (e) => { if (fine.matches && e.pointerType === "mouse") { moveOrigin(e); setZoom(true); } });
    stage.addEventListener("pointermove", (e) => { if (stage.classList.contains("is-zoomed")) moveOrigin(e); });
    stage.addEventListener("pointerleave", () => setZoom(false));
    stage.addEventListener("click", (e) => {
      if (fine.matches && e.pointerType === "mouse") return;
      moveOrigin(e);
      setZoom(!stage.classList.contains("is-zoomed"));
    });
    stage.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      main.style.transformOrigin = "50% 50%";
      setZoom(!stage.classList.contains("is-zoomed"));
    });

    const select = (t) => {
      thumbs.forEach((b) => {
        const on = b === t;
        b.classList.toggle("is-active", on);
        if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
      setZoom(false);
      main.classList.add("is-swapping");
      setTimeout(() => {
        main.src = t.dataset.src;
        main.alt = t.dataset.alt || "";
        main.dataset.fit = t.dataset.fit || "contain";
        main.classList.remove("is-swapping");
      }, 160);
    };
    thumbs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const next = thumbs[(i + (e.key === "ArrowRight" ? 1 : thumbs.length - 1)) % thumbs.length];
        next.focus();
        select(next);
      });
    });
  }

  /* ---------- FAQ: one open at a time ---------- */
  const faq = $("[data-faq]");
  if (faq) {
    const items = $$("details", faq);
    items.forEach((d) => d.addEventListener("toggle", () => {
      if (d.open) items.forEach((o) => { if (o !== d) o.open = false; });
    }));
  }

  /* ---------- Legal links (not yet published) ---------- */
  $$("[data-soon]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showToast(`${a.textContent} will be published soon.`);
    })
  );

  /* ---------- Subtle reveal ---------- */
  const revealTargets = $$(".section-head, .product__visual, .product__copy, .why__item, .serve__item, .story__copy, .final__inner, .faq__item");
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
