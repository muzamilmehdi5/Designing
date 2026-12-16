(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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

  /* =====================================================================
     Catalogue: products, prices, sales, images and descriptions come from
     the store API (managed in the admin panel). If the API can't be reached,
     the page keeps its built-in content.
     ===================================================================== */
  let currency = "";
  let catalogue = [];   // active products
  let current = null;   // product shown on this page

  const fmt = (n) => {
    try {
      const cents = Math.round(Number(n) * 100) % 100 !== 0;
      const digits = { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 };
      return currency ? new Intl.NumberFormat(undefined, { style: "currency", currency, ...digits }).format(n) : Number(n).toFixed(2);
    } catch (e) { return Number(n).toFixed(2); }
  };
  const unitPrice = (p) => (p ? (p.on_sale ? Number(p.sale_price) : p.price != null ? Number(p.price) : null) : null);
  const productUrl = (p) => `product.html?p=${encodeURIComponent(p.slug)}`;
  const fullName = (p) => [p.brand, p.name].filter(Boolean).join(" ");
  const maxQty = (p) => Math.max(1, Math.min(12, p && p.stock_quantity != null ? p.stock_quantity : 12));

  async function loadCatalogue() {
    if (location.protocol === "file:") return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch("/api/store/products", { signal: ctrl.signal, headers: { Accept: "application/json" } });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    } finally { clearTimeout(timer); }
  }

  /** Price markup: "Price to be announced", a plain price, or original + sale + "30% OFF". */
  function priceHtml(p, valueClass) {
    if (!p || p.price == null) return `<span class="${valueClass}" data-price-value>${isProductPage ? "Price to be announced" : "To be announced"}</span>`;
    if (p.on_sale) {
      return `<span class="price-was"><span class="sr-only">Was </span>${esc(fmt(p.price))}</span>` +
        `<span class="${valueClass}" data-price-value><span class="sr-only">Now </span>${esc(fmt(p.sale_price))}</span>` +
        `<span class="sale-badge">${p.discount_percent}% OFF</span>`;
    }
    return `<span class="${valueClass}" data-price-value>${esc(fmt(p.price))}</span>`;
  }

  function setBuyable(p) {
    const out = p && !p.in_stock;
    $$("[data-add-to-cart], [data-buy-now]").forEach((b) => {
      b.disabled = !!out;
      b.classList.toggle("is-disabled", !!out);
    });
    $$("[data-stock-note]").forEach((n) => n.remove());
    if (out) {
      const where = $(".pd__buy") || $(".product__buy");
      if (where) where.insertAdjacentHTML("afterend", '<p class="stock-note" data-stock-note>Out of stock — check back soon.</p>');
    } else if (p && p.stock_quantity != null && p.stock_quantity <= 5) {
      const where = $(".pd__buy") || $(".product__buy");
      if (where) where.insertAdjacentHTML("afterend", `<p class="stock-note stock-note--low" data-stock-note>Only ${p.stock_quantity} left in stock.</p>`);
    }
  }

  function renderHome(p) {
    const section = $("#product");
    if (!section) return;
    if (!p) {
      const card = $(".product__card", section);
      if (card) card.innerHTML = '<p class="product__desc">New products are coming soon.</p>';
      return;
    }
    const img = $(".product__visual img", section);
    if (img && p.images[0]) { img.src = p.images[0].url; img.alt = p.images[0].alt || fullName(p); }
    const stamp = $(".product__stamp", section);
    if (stamp) {
      if (p.on_sale) { stamp.innerHTML = `${p.discount_percent}%<br>OFF`; stamp.classList.add("is-sale"); }
      else { stamp.innerHTML = "Signature<br>Jar"; stamp.classList.remove("is-sale"); }
    }
    const set = (sel, text) => { const el = $(sel, section); if (el) { el.textContent = text; el.hidden = !text; } };
    set(".product__brand", p.brand);
    set(".product__name", p.name);
    set(".product__sub", p.subtitle);
    set(".product__desc", p.short_description);
    const price = $(".product__price", section);
    if (price) price.innerHTML = `<span class="product__price-label">Price</span>${priceHtml(p, "product__price-value")}`;
    $$('a[href="#product"].footer__cta').forEach((a) => { a.firstChild.textContent = `Shop ${p.name} `; });
  }

  /** Tall packshots (like a jar on white) are shown whole; wide photos fill the frame. */
  function autofit(img, apply) {
    const run = () => { if (img.naturalWidth) apply(img.naturalHeight > img.naturalWidth * 1.05 ? "contain" : "cover"); };
    if (img.complete) run(); else img.addEventListener("load", run, { once: true });
  }

  function renderProductPage(p) {
    if (!p) {
      document.title = "Product not available | NAZ";
      const info = $(".pd__info");
      if (info) info.innerHTML = `<p class="eyebrow"><span class="eyebrow__rule"></span>NAZ</p><h1 class="pd__title" id="pd-title">This product isn't available</h1><p class="pd__desc">It may have been removed or is not on sale right now.</p><a class="btn btn--primary btn--lg" href="index.html#product">Back to the shop</a>`;
      const gal = $(".pd__gallery");
      if (gal) gal.hidden = true;
      return;
    }
    document.title = `${fullName(p)} | NAZ — Natural Authentic Zaiqa`;
    const title = $(".pd__title");
    if (title) title.innerHTML = p.brand ? `${esc(p.brand)} <em>${esc(p.name)}</em>` : `<em>${esc(p.name)}</em>`;
    const sub = $(".pd__subtitle"); if (sub) { sub.textContent = p.subtitle; sub.hidden = !p.subtitle; }
    const desc = $(".pd__desc"); if (desc) { desc.textContent = p.short_description; desc.hidden = !p.short_description; }
    const crumb = $(".crumbs li[aria-current]"); if (crumb) crumb.textContent = p.name;
    const price = $("[data-price]");
    if (price) price.innerHTML = priceHtml(p, "pd__price-value");

    // Gallery
    const stage = $("[data-zoom]");
    const main = $("[data-main]");
    const thumbs = $(".pd__thumbs");
    if (main && p.images.length) {
      main.src = p.images[0].url;
      main.alt = p.images[0].alt || fullName(p);
      main.removeAttribute("width"); main.removeAttribute("height");
      autofit(main, (fit) => { main.dataset.fit = fit; });
    }
    if (thumbs) {
      thumbs.innerHTML = p.images.length > 1 ? p.images.map((im, i) => `
        <button type="button" class="pd__thumb${i ? "" : " is-active"}" role="listitem"${i ? "" : ' aria-current="true"'} data-src="${esc(im.url)}" data-alt="${esc(im.alt || fullName(p))}">
          <img src="${esc(im.url)}" alt="" ${i ? 'loading="lazy"' : ""}><span class="sr-only">View image ${i + 1}</span>
        </button>`).join("") : "";
      thumbs.hidden = p.images.length < 2;
      $$(".pd__thumb img", thumbs).forEach((img) => autofit(img, (fit) => {
        img.classList.toggle("is-contain", fit === "contain");
        img.closest(".pd__thumb").dataset.fit = fit;
      }));
    }

    // Sections written specifically for Mango Anchar (notes, highlights, serving ideas, FAQ)
    // stay on its page only; other products show their own content.
    const original = p.slug === "mango-anchar";
    $$("[data-original-only]").forEach((el) => { el.hidden = !original; });
    const eyebrow = $("[data-pd-eyebrow]");
    if (eyebrow) eyebrow.lastChild.textContent = p.featured ? "NAZ Signature Product" : (p.category ? p.category.name : "NAZ");
    const storyImg = $(".story--flip .story__media img");
    if (storyImg && !original && p.images.length) {
      const im = p.images[1] || p.images[0];
      storyImg.src = im.url; storyImg.alt = im.alt || fullName(p);
    }

    if (stage) {
      $$(".sale-flag", stage).forEach((f) => f.remove());
      if (p.on_sale) stage.insertAdjacentHTML("beforeend", `<span class="sale-flag">${p.discount_percent}% OFF</span>`);
    }

    // About section: the detailed description from the admin panel
    const about = $(".story--flip .story__copy");
    if (about) {
      const lead = $(".section-lead", about);
      if (lead && p.description_html) {
        const rich = document.createElement("div");
        rich.className = "section-lead rich-text";
        rich.innerHTML = p.description_html; // sanitised on the server
        lead.replaceWith(rich);
      }
      const shop = $("a.btn", about); if (shop) shop.textContent = `Shop ${p.name}`;
    }
  }

  /** "More from NAZ" grid with every other active product (only when there are some). */
  function renderMore(exclude) {
    const others = catalogue.filter((p) => p !== exclude);
    $$("[data-more]").forEach((s) => s.remove());
    if (!others.length) return;
    const anchor = isProductPage ? $(".story--flip") : $("#product");
    if (!anchor) return;
    anchor.insertAdjacentHTML("afterend", `
      <section class="more section" data-more aria-labelledby="more-title">
        <div class="container">
          <header class="section-head">
            <p class="eyebrow"><span class="eyebrow__rule"></span>Shop NAZ</p>
            <h2 class="section-title" id="more-title">More From <em>Our Kitchen</em></h2>
          </header>
          <div class="more__grid">
            ${others.map((p) => `
              <a class="more__card" href="${productUrl(p)}">
                <div class="more__img">
                  ${p.images[0] ? `<img src="${esc(p.images[0].url)}" alt="${esc(p.images[0].alt || fullName(p))}" loading="lazy">` : ""}
                  ${p.on_sale ? `<span class="sale-flag">${p.discount_percent}% OFF</span>` : ""}
                  ${p.in_stock ? "" : '<span class="more__soldout">Out of stock</span>'}
                </div>
                <div class="more__body">
                  ${p.brand ? `<p class="product__brand">${esc(p.brand)}</p>` : ""}
                  <h3 class="more__name">${esc(p.name)}</h3>
                  ${p.subtitle ? `<p class="product__sub">${esc(p.subtitle)}</p>` : ""}
                  <p class="more__price">${priceHtml(p, "more__price-value")}</p>
                </div>
              </a>`).join("")}
          </div>
        </div>
      </section>`);
    $$("[data-more] .more__img img").forEach((img) => autofit(img, (fit) => img.classList.toggle("is-cover", fit === "cover")));
  }

  /* ---------- Quantity ---------- */
  let qty = 1;
  const qtyOut = $("[data-qty-value]");
  const qtyBtns = $$("[data-qty]");
  const renderQty = () => {
    if (qtyOut) qtyOut.textContent = qty;
    qtyBtns.forEach((b) => {
      const step = Number(b.dataset.qty);
      b.disabled = (step < 0 && qty <= 1) || (step > 0 && qty >= maxQty(current)) || (current && !current.in_stock);
    });
  };
  qtyBtns.forEach((b) =>
    b.addEventListener("click", () => {
      qty = Math.min(maxQty(current), Math.max(1, qty + Number(b.dataset.qty)));
      renderQty();
    })
  );

  /* ---------- Cart (line items by product) ---------- */
  const STORE = "naz-cart-v2";
  const readCart = () => {
    try {
      const items = JSON.parse(localStorage.getItem(STORE) || "[]");
      if (Array.isArray(items)) return items.filter((i) => i && typeof i.slug === "string" && Number(i.qty) > 0);
    } catch (e) { /* ignore */ }
    return [];
  };
  let cart = readCart();
  const legacyQty = (() => { try { return Number(localStorage.getItem("naz-cart")) || 0; } catch (e) { return 0; } })();
  const saveCart = () => { try { localStorage.setItem(STORE, JSON.stringify(cart)); localStorage.removeItem("naz-cart"); } catch (e) { /* storage unavailable */ } };

  const countEl = $("[data-cart-count]");
  const body = $("[data-cart-body]");
  const drawer = $("#cart");
  const scrim = $(".cart-scrim");
  const openBtn = $("[data-cart-open]");
  const bySlug = (slug) => catalogue.find((p) => p.slug === slug);

  const renderCart = () => {
    const total = cart.reduce((n, i) => n + i.qty, 0);
    if (countEl) {
      countEl.textContent = total;
      countEl.classList.toggle("has-items", total > 0);
    }
    if (openBtn) openBtn.setAttribute("aria-label", `Open cart, ${total} item${total === 1 ? "" : "s"}`);
    saveCart();
    if (!body) return;
    if (!cart.length) { body.innerHTML = `<p class="cart__empty">Your cart is empty.</p>`; return; }
    let sum = 0, priced = true;
    body.innerHTML = cart.map((i) => {
      const p = bySlug(i.slug) || (i.slug === "mango-anchar" ? { name: "Mango Anchar", brand: "Karibbean Flavours", subtitle: "Traditional Pickled Mangoes", images: [{ url: "assets/mango-anchar-jar.webp" }] } : null);
      if (!p) return "";
      const unit = unitPrice(p);
      if (unit == null) priced = false; else sum += unit * i.qty;
      const line = unit == null ? "Price to be announced" : fmt(unit * i.qty);
      return `<div class="cart__line">
        <img src="${esc(p.images && p.images[0] ? p.images[0].url : "assets/mango-anchar-jar.webp")}" alt="">
        <div><h3>${esc(fullName(p))}</h3><p>${esc(p.subtitle || "")}${p.subtitle ? " · " : ""}Qty ${i.qty}</p><p>${esc(line)}${p.on_sale ? ` <span class="sale-badge sale-badge--sm">${p.discount_percent}% OFF</span>` : ""}</p></div>
        <button type="button" class="cart__remove" data-cart-remove="${esc(i.slug)}">Remove</button>
      </div>`;
    }).join("") + (cart.length > 1 || priced ? `<p class="cart__total"><span>Total</span><strong>${priced ? esc(fmt(sum)) : "To be confirmed"}</strong></p>` : "");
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
    const btn = e.target.closest("[data-cart-remove]");
    if (!btn) return;
    cart = cart.filter((i) => i.slug !== btn.dataset.cartRemove);
    renderCart();
  });

  const addToCart = () => {
    const slug = current ? current.slug : "mango-anchar";
    if (current && !current.in_stock) return 0;
    const added = qty;
    const line = cart.find((i) => i.slug === slug);
    if (line) line.qty = Math.min(line.qty + added, current && current.stock_quantity != null ? current.stock_quantity : 99);
    else cart.push({ slug, qty: added });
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
      if (added) showToast(`${added} × ${current ? current.name : "Mango Anchar"} added to your cart`);
    })
  );
  $$("[data-buy-now]").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (addToCart()) setCart(true);
    })
  );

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

  /* ---------- Product gallery + zoom (thumbs are delegated, so they can be re-rendered) ---------- */
  const gallery = $("[data-gallery]");
  if (gallery) {
    const stage = $("[data-zoom]", gallery);
    const main = $("[data-main]", gallery);
    const thumbsEl = $(".pd__thumbs", gallery);
    const thumbs = () => $$(".pd__thumb", gallery);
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
      thumbs().forEach((b) => {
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
        if (!t.dataset.fit) autofit(main, (fit) => { main.dataset.fit = fit; });
        main.classList.remove("is-swapping");
      }, 160);
    };
    if (thumbsEl) {
      thumbsEl.addEventListener("click", (e) => { const t = e.target.closest(".pd__thumb"); if (t) select(t); });
      thumbsEl.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const list = thumbs();
        const i = list.indexOf(e.target.closest(".pd__thumb"));
        if (i < 0) return;
        e.preventDefault();
        const next = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
        next.focus();
        select(next);
      });
    }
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
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  const reveal = (root = document) => {
    const targets = $$(".section-head, .product__visual, .product__copy, .why__item, .serve__item, .story__copy, .final__inner, .faq__item, .more__card", root)
      .filter((el) => !el.classList.contains("reveal"));
    targets.forEach((el) => { el.classList.add("reveal"); io.observe(el); });
  };
  reveal();

  /* ---------- Boot: initial render with built-in content, then live catalogue ---------- */
  renderQty();
  renderCart();

  loadCatalogue().then((data) => {
    if (!data) return; // no server: keep the built-in page content
    currency = data.store && data.store.currency || "";
    catalogue = data.products || [];
    const wanted = new URLSearchParams(location.search).get("p");
    if (isProductPage) current = wanted ? bySlug(wanted) || null : catalogue.find((p) => p.featured) || catalogue[0] || null;
    else current = catalogue.find((p) => p.featured) || catalogue[0] || null;

    // Old single-number carts become a line for the original product.
    if (legacyQty > 0 && !cart.length && bySlug("mango-anchar")) cart.push({ slug: "mango-anchar", qty: legacyQty });
    cart = cart.filter((i) => bySlug(i.slug)); // drop products that were removed or set to Draft
    cart.forEach((i) => { const p = bySlug(i.slug); if (p.stock_quantity != null) i.qty = Math.min(i.qty, Math.max(p.stock_quantity, 0)); });
    cart = cart.filter((i) => i.qty > 0);

    if (isProductPage) renderProductPage(current); else renderHome(current);
    setBuyable(current);
    renderMore(current);
    qty = Math.min(qty, maxQty(current));
    renderQty();
    renderCart();
    reveal();
  });
})();
