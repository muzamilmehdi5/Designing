/* NAZ Admin — single-page admin app (vanilla JS, no build step). */
(() => {
  "use strict";

  /* =====================================================================
     Utilities
     ===================================================================== */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const view = $("#view");

  const ICONS = {
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    replace: '<path d="M4 4v6h6M20 20v-6h-6"/><path d="M20 10a8 8 0 0 0-14.3-4.3L4 10M4 14a8 8 0 0 0 14.3 4.3L20 14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7V5Zm0 7h7a3.5 3.5 0 0 1 0 7H7v-7Z"/>',
    italic: '<path d="M10 5h8M6 19h8M14 5l-4 14"/>',
    underline: '<path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14"/>',
    ul: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    ol: '<path d="M10 6h10M10 12h10M10 18h10M4 5h1.5v4M4 9h3M4 14.5c0-1 .8-1.5 1.5-1.5s1.5.5 1.5 1.3c0 1.2-3 2.2-3 3.7h3"/>',
    quote: '<path d="M7 7h4v6c0 2-1 3.5-3 4M14 7h4v6c0 2-1 3.5-3 4"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    clear: '<path d="M6 4h12M12 4l-4 16M4 20l16-16"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  };
  const icon = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  const hydrateIcons = (root = document) => $$("svg[data-icon]", root).forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.getAttribute("class") || ""); });

  /* ---------- API ---------- */
  class ApiError extends Error { constructor(msg, status, field) { super(msg); this.status = status; this.field = field; } }
  async function api(method, url, body) {
    const opts = { method, credentials: "same-origin", headers: { "X-NAZ-Admin": "1" } };
    if (body instanceof FormData) opts.body = body;
    else if (body !== undefined) { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
    let res;
    try { res = await fetch(url, opts); } catch (e) { throw new ApiError("Can't reach the server. Check your connection and try again.", 0); }
    let data = {};
    try { data = await res.json(); } catch (e) { /* empty */ }
    if (res.status === 401) {
      location.href = "/admin/login" + (location.hash ? "?next=" + encodeURIComponent(location.hash) : "");
      throw new ApiError("Your session has ended.", 401);
    }
    if (!res.ok) throw new ApiError(data.error || "Something went wrong. Please try again.", res.status, data.field);
    return data;
  }

  /* ---------- shared state ---------- */
  const state = { settings: { currency: "PKR", store_name: "NAZ" }, categories: [], email: "" };
  async function loadCategories() { state.categories = (await api("GET", "/api/admin/categories")).categories; return state.categories; }

  function money(amount) {
    if (amount === null || amount === undefined || amount === "") return null;
    const n = Number(amount);
    const cents = Math.round(n * 100) % 100 !== 0; // never round prices away (some currencies default to 0 decimals)
    try { return new Intl.NumberFormat(undefined, { style: "currency", currency: state.settings.currency || "PKR", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: 2 }).format(n); }
    catch (e) { return `${state.settings.currency} ${n.toFixed(2)}`; }
  }
  const pct = (price, sale) => {
    const p = Number(price), s = Number(sale);
    if (!(p > 0) || !(s > 0) || s >= p) return 0;
    return Math.round((1 - s / p) * 100);
  };
  const MONEY_RE = /^\d{1,9}(\.\d{1,2})?$/;
  const cleanMoney = (v) => String(v ?? "").trim().replace(/,/g, "");
  const date = (s) => { try { return new Date(s.replace(" ", "T") + "Z").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return s; } };
  const storeUrl = (p) => `/product.html?p=${encodeURIComponent(p.slug)}`;

  /* ---------- toasts ---------- */
  function toast(msg, type = "success") {
    const box = document.createElement("div");
    box.className = `toast toast--${type}`;
    box.setAttribute("role", type === "error" ? "alert" : "status");
    box.innerHTML = `${icon(type === "error" ? "alert" : "check")}<p>${esc(msg)}</p><button type="button" aria-label="Dismiss">×</button>`;
    $("[data-toasts]").appendChild(box);
    const close = () => box.remove();
    $("button", box).addEventListener("click", close);
    setTimeout(close, type === "error" ? 7000 : 3800);
  }

  /* ---------- modal ---------- */
  function modal({ title, text = "", body = "", confirmLabel = "Confirm", danger = false, onConfirm }) {
    return new Promise((resolve) => {
      const root = $("[data-modal-root]");
      const last = document.activeElement;
      root.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal__scrim" data-close></div>
        <form class="modal__box" novalidate>
          <div class="modal__head"><h2 id="modal-title">${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ""}</div>
          ${body ? `<div class="modal__body">${body}</div>` : '<div class="modal__body" hidden></div>'}
          <div class="modal__foot">
            <button type="button" class="btn" data-close>Cancel</button>
            <button type="submit" class="btn ${danger ? "btn--danger-solid" : "btn--primary"}">${esc(confirmLabel)}</button>
          </div>
        </form></div>`;
      const form = $("form", root);
      const done = (v) => { root.innerHTML = ""; document.removeEventListener("keydown", onKey); if (last && last.focus) last.focus(); resolve(v); };
      const onKey = (e) => { if (e.key === "Escape") done(false); };
      document.addEventListener("keydown", onKey);
      $$("[data-close]", root).forEach((b) => b.addEventListener("click", () => done(false)));
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = $("button[type=submit]", form);
        if (!onConfirm) return done(true);
        btn.classList.add("is-loading"); btn.disabled = true;
        try { const r = await onConfirm(form); if (r !== false) done(r ?? true); }
        catch (err) { showFieldError(form, err); }
        finally { btn.classList.remove("is-loading"); btn.disabled = false; }
      });
      (form.querySelector("input, textarea, select") || $("button[type=submit]", form)).focus();
    });
  }
  const confirmDialog = (opts) => modal({ confirmLabel: "Delete", danger: true, ...opts });

  function showFieldError(form, err, fieldMap = {}) {
    $$(".is-invalid", form).forEach((el) => el.classList.remove("is-invalid"));
    $$(".error-text[data-generated]", form).forEach((el) => el.remove());
    const name = fieldMap[err.field] || err.field;
    const input = name && (form.querySelector(`[name="${name}"]`) || form.querySelector(`[data-field="${name}"]`));
    if (input) {
      input.classList.add("is-invalid");
      const p = document.createElement("p");
      p.className = "error-text"; p.dataset.generated = "1"; p.textContent = err.message;
      (input.closest(".input-group") || input).after(p);
      input.focus && input.focus();
    }
    toast(err.message, "error");
  }

  // Clear a field's error as soon as the user edits it.
  document.addEventListener("input", (e) => {
    const el = e.target.closest(".is-invalid");
    if (!el) return;
    el.classList.remove("is-invalid");
    const holder = el.closest(".input-group") || el;
    const next = holder.nextElementSibling;
    if (next && next.matches(".error-text[data-generated]")) next.remove();
  });

  /* =====================================================================
     Router
     ===================================================================== */
  let dirty = false;
  let leaving = null;
  const setDirty = (v) => { dirty = v; const note = $("[data-dirty]"); if (note) { note.classList.toggle("is-dirty", v); note.textContent = v ? "Unsaved changes" : "All changes saved"; } };
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  const routes = [
    [/^#\/dashboard$/, renderDashboard, "dashboard"],
    [/^#\/products$/, renderProducts, "products"],
    [/^#\/products\/new$/, () => renderEditor(null), "products"],
    [/^#\/products\/(\d+)$/, (m) => renderEditor(Number(m[1])), "products"],
    [/^#\/categories$/, renderCategories, "categories"],
    [/^#\/sales$/, renderSales, "sales"],
    [/^#\/settings$/, renderSettings, "settings"],
  ];
  let currentHash = null;

  async function route() {
    const hash = location.hash.split("?")[0] || "#/dashboard";
    if (dirty && currentHash !== null && hash !== currentHash) {
      if (leaving) return;
      leaving = true;
      const ok = await modal({ title: "Leave without saving?", text: "You have unsaved changes on this product. If you leave now they will be lost.", confirmLabel: "Leave page", danger: true });
      leaving = null;
      if (!ok) { history.replaceState(null, "", currentHash); return; }
      setDirty(false);
    }
    const match = routes.find(([re]) => re.test(hash));
    if (!match) { location.replace("#/dashboard"); return; }
    currentHash = hash;
    $$("[data-route]").forEach((a) => a.classList.toggle("is-active", a.dataset.route === match[2]));
    $$("[data-route]").forEach((a) => (a.dataset.route === match[2] ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    closeNav();
    view.innerHTML = '<div class="loader" aria-label="Loading"></div>';
    window.scrollTo(0, 0);
    try { await match[1](hash.match(match[0])); }
    catch (err) {
      if (err.status === 401) return;
      view.innerHTML = `<div class="card empty">${icon("alert")}<h3>Couldn't load this page</h3><p>${esc(err.message)}</p><button class="btn" type="button" data-retry>Try again</button></div>`;
      $("[data-retry]", view).addEventListener("click", route);
    }
    view.focus({ preventScroll: true });
    refreshCounts();
  }
  window.addEventListener("hashchange", route);

  async function refreshCounts() {
    try {
      const s = await api("GET", "/api/admin/stats");
      const set = (k, v) => { const el = $(`[data-count="${k}"]`); if (el) el.textContent = v || ""; };
      set("products", s.total_products); set("categories", s.total_categories); set("sales", s.on_sale);
    } catch (e) { /* non-critical */ }
  }

  /* ---------- mobile nav ---------- */
  const shell = $("[data-shell]");
  const openBtn = $("[data-nav-open]");
  function closeNav() { shell.classList.remove("is-nav-open"); openBtn.setAttribute("aria-expanded", "false"); }
  openBtn.addEventListener("click", () => { shell.classList.add("is-nav-open"); openBtn.setAttribute("aria-expanded", "true"); });
  $("[data-nav-close]").addEventListener("click", closeNav);

  /* ---------- global search ---------- */
  $("[data-global-search]").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#global-search").value.trim();
    sessionStorage.setItem("naz-admin-q", q);
    if (location.hash === "#/products") route(); else location.hash = "#/products";
  });

  /* ---------- logout ---------- */
  $("[data-logout]").addEventListener("click", async () => {
    try { await api("POST", "/api/auth/logout"); } catch (e) { /* ignore */ }
    location.href = "/admin/login";
  });

  /* =====================================================================
     Shared bits of markup
     ===================================================================== */
  const thumb = (p) => p.images && p.images[0]
    ? `<img class="prod__img" src="${esc(p.images[0].url)}" alt="" loading="lazy">`
    : `<span class="prod__img prod__img--empty">${icon("image")}</span>`;
  const statusBadge = (p) => `<span class="badge badge--${p.status}">${p.status === "active" ? "Active" : "Draft"}</span>`;
  function priceCell(p) {
    if (p.price == null) return '<span class="muted">Not set</span>';
    if (p.on_sale) return `<span class="price price--sale"><s>${esc(money(p.price))}</s>${esc(money(p.sale_price))}</span>`;
    return `<span class="price">${esc(money(p.price))}</span>`;
  }
  function stockCell(p) {
    const low = Number(state.settings.low_stock_threshold || 5);
    if (!p.in_stock) return '<span class="badge badge--danger">Out of stock</span>';
    if (p.stock_quantity == null) return '<span class="badge badge--plain">In stock</span>';
    if (p.stock_quantity <= low) return `<span class="badge badge--warn">${p.stock_quantity} left</span>`;
    return `<span class="muted">${p.stock_quantity} in stock</span>`;
  }
  const productName = (p) => `<div class="prod">${thumb(p)}<div><a class="prod__name" href="#/products/${p.id}">${esc(p.name)}</a><span class="prod__sub">${esc([p.brand, p.category && p.category.name].filter(Boolean).join(" · ") || "No category")}</span></div></div>`;

  /* =====================================================================
     Dashboard
     ===================================================================== */
  async function renderDashboard() {
    const s = await api("GET", "/api/admin/stats");
    document.title = "Dashboard · NAZ Admin";
    const stat = (label, value, meta, ic, href, tone = "") => `
      <a class="card stat" href="${href}">
        <div class="stat__top"><span class="stat__label">${label}</span><span class="stat__icon ${tone}">${icon(ic)}</span></div>
        <span class="stat__value">${value}</span><span class="stat__meta">${meta}</span>
      </a>`;
    const alerts = [];
    if (s.draft_products) alerts.push(`<a class="badge--draft" href="#/products">${s.draft_products} draft product${s.draft_products > 1 ? "s" : ""} not visible on the store<span>${icon("right")}</span></a>`);
    if (s.out_of_stock) alerts.push(`<a class="badge--danger" href="#/products">${s.out_of_stock} product${s.out_of_stock > 1 ? "s are" : " is"} out of stock<span>${icon("right")}</span></a>`);
    if (s.low_stock) alerts.push(`<a class="badge--warn" href="#/products">${s.low_stock} product${s.low_stock > 1 ? "s are" : " is"} low on stock<span>${icon("right")}</span></a>`);
    const noPrice = s.recent.filter((p) => p.status === "active" && p.price == null).length;

    view.innerHTML = `
      <div class="page-head">
        <div><h1>Dashboard</h1><p>An overview of your ${esc(state.settings.store_name)} catalogue.</p></div>
        <div class="page-head__actions"><a class="btn" href="/" target="_blank" rel="noopener">${icon("external")}View store</a><a class="btn btn--primary" href="#/products/new">${icon("plus")}Add product</a></div>
      </div>
      <div class="stats">
        ${stat("Total Products", s.total_products, `${s.draft_products} draft`, "box", "#/products")}
        ${stat("Active Products", s.active_products, "Visible on the store", "eye", "#/products", "stat__icon--navy")}
        ${stat("Products on Sale", s.on_sale, s.on_sale ? "Sale badges showing" : "No active discounts", "tag", "#/sales", "stat__icon--gold")}
        ${stat("Total Categories", s.total_categories, "Used to group products", "folder", "#/categories", "stat__icon--navy")}
      </div>
      <div class="dash-grid">
        <section class="card">
          <div class="card__head"><div><h2>Recent products</h2><p>Latest added or updated</p></div><a class="btn btn--sm" href="#/products">View all</a></div>
          ${s.recent.length ? `<div class="table-wrap"><table class="table table--cards">
            <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Status</th><th class="actions"><span class="sr-only">Actions</span></th></tr></thead>
            <tbody>${s.recent.map((p) => `<tr>
              <td class="cell-main">${productName(p)}</td>
              <td data-label="Price">${priceCell(p)}${p.on_sale ? ` <span class="badge badge--sale">${p.discount_percent}% off</span>` : ""}</td>
              <td data-label="Stock">${stockCell(p)}</td>
              <td data-label="Status">${statusBadge(p)}</td>
              <td class="actions"><a class="btn btn--sm" href="#/products/${p.id}">${icon("edit")}Edit</a></td></tr>`).join("")}</tbody></table></div>`
            : `<div class="empty">${icon("box")}<h3>No products yet</h3><p>Add your first product to start selling.</p><a class="btn btn--primary" href="#/products/new">${icon("plus")}Add product</a></div>`}
        </section>
        <aside>
          <section class="card">
            <div class="card__head"><h2>Quick actions</h2></div>
            <div class="card__body">
              <div class="quick">
                <a class="quick__item" href="#/products/new"><span>${icon("plus")}</span><div>Add a product<small>Name, price, images and stock</small></div></a>
                <a class="quick__item" href="#/sales"><span>${icon("percent")}</span><div>Manage sales<small>Apply or remove discounts</small></div></a>
                <a class="quick__item" href="#/categories"><span>${icon("folder")}</span><div>Categories<small>Group your products</small></div></a>
                <a class="quick__item" href="/" target="_blank" rel="noopener"><span>${icon("external")}</span><div>Open storefront<small>See changes live</small></div></a>
              </div>
              ${alerts.length || noPrice ? `<div class="alerts">${alerts.join("")}${noPrice ? `<a class="badge--warn" href="#/products">${noPrice} active product${noPrice > 1 ? "s have" : " has"} no price yet<span>${icon("right")}</span></a>` : ""}</div>` : ""}
            </div>
          </section>
        </aside>
      </div>`;
    $$(".alerts svg", view).forEach((s) => s.setAttribute("width", "16"));
  }

  /* =====================================================================
     Products list
     ===================================================================== */
  async function renderProducts() {
    document.title = "Products · NAZ Admin";
    await loadCategories();
    const q0 = sessionStorage.getItem("naz-admin-q") || "";
    sessionStorage.removeItem("naz-admin-q");
    view.innerHTML = `
      <div class="page-head">
        <div><h1>Products</h1><p>Add, edit and organise everything you sell.</p></div>
        <div class="page-head__actions"><a class="btn btn--primary" href="#/products/new">${icon("plus")}Add product</a></div>
      </div>
      <section class="card">
        <form class="toolbar" data-filters>
          <div class="topbar__search">${icon("search")}<label class="sr-only" for="p-q">Search</label><input class="input" id="p-q" name="q" type="search" placeholder="Search by name or brand" value="${esc(q0)}"></div>
          <label class="sr-only" for="p-status">Status</label>
          <select class="select" id="p-status" name="status"><option value="">All statuses</option><option value="active">Active</option><option value="draft">Draft</option></select>
          <label class="sr-only" for="p-cat">Category</label>
          <select class="select" id="p-cat" name="category"><option value="">All categories</option>${state.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}<option value="none">Uncategorised</option></select>
          <label class="sr-only" for="p-sort">Sort</label>
          <select class="select" id="p-sort" name="sort"><option value="">Recently updated</option><option value="created">Newest</option><option value="name">Name A–Z</option><option value="price">Price high–low</option></select>
          <span class="toolbar__count" data-count-out></span>
        </form>
        <div data-list><div class="loader"></div></div>
      </section>`;
    const form = $("[data-filters]", view);
    const cat0 = sessionStorage.getItem("naz-admin-cat");
    sessionStorage.removeItem("naz-admin-cat");
    if (cat0) form.category.value = cat0;
    let timer;
    const load = async () => {
      const params = new URLSearchParams([...new FormData(form)].filter(([, v]) => v));
      const { products } = await api("GET", "/api/admin/products?" + params);
      $("[data-count-out]", view).textContent = `${products.length} product${products.length === 1 ? "" : "s"}`;
      const list = $("[data-list]", view);
      if (!products.length) {
        const filtered = [...params.keys()].length;
        list.innerHTML = `<div class="empty">${icon("box")}<h3>${filtered ? "No matching products" : "No products yet"}</h3><p>${filtered ? "Try a different search or filter." : "Add your first product to start selling."}</p>${filtered ? "" : `<a class="btn btn--primary" href="#/products/new">${icon("plus")}Add product</a>`}</div>`;
        return;
      }
      list.innerHTML = `<div class="table-wrap"><table class="table table--cards">
        <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Status</th><th>Updated</th><th class="actions"><span class="sr-only">Actions</span></th></tr></thead>
        <tbody>${products.map((p) => `<tr data-id="${p.id}">
          <td class="cell-main">${productName(p)}</td>
          <td data-label="Price">${priceCell(p)}${p.on_sale ? ` <span class="badge badge--sale">${p.discount_percent}% off</span>` : ""}</td>
          <td data-label="Stock">${stockCell(p)}</td>
          <td data-label="Status">${statusBadge(p)}${p.featured ? ' <span class="badge badge--plain" title="Shown on the home page">Featured</span>' : ""}</td>
          <td data-label="Updated" class="muted">${esc(date(p.updated_at))}</td>
          <td class="actions">
            <a class="btn btn--sm" href="#/products/${p.id}">${icon("edit")}Edit</a>
            <button class="btn btn--sm btn--ghost btn--icon" type="button" data-dup aria-label="Duplicate ${esc(p.name)}" title="Duplicate">${icon("copy")}</button>
            <button class="btn btn--sm btn--ghost btn--icon btn--danger" type="button" data-del aria-label="Delete ${esc(p.name)}" title="Delete">${icon("trash")}</button>
          </td></tr>`).join("")}</tbody></table></div>`;
      const byId = new Map(products.map((p) => [String(p.id), p]));
      $$("[data-del]", list).forEach((b) => b.addEventListener("click", () => deleteProduct(byId.get(b.closest("tr").dataset.id), load)));
      $$("[data-dup]", list).forEach((b) => b.addEventListener("click", async () => {
        b.classList.add("is-loading");
        try { const { product } = await api("POST", `/api/admin/products/${b.closest("tr").dataset.id}/duplicate`); toast(`Created "${product.name}" as a draft.`); location.hash = `#/products/${product.id}`; }
        catch (err) { toast(err.message, "error"); b.classList.remove("is-loading"); }
      }));
    };
    form.addEventListener("input", (e) => { clearTimeout(timer); timer = setTimeout(load, e.target.type === "search" ? 250 : 0); });
    form.addEventListener("submit", (e) => { e.preventDefault(); load(); });
    await load();
  }

  async function deleteProduct(p, after) {
    const ok = await confirmDialog({
      title: `Delete "${p.name}"?`,
      text: "The product and its uploaded images will be permanently removed from the store. This can't be undone.",
      confirmLabel: "Delete product",
      onConfirm: () => api("DELETE", `/api/admin/products/${p.id}`),
    });
    if (ok) { toast(`"${p.name}" was deleted.`); setDirty(false); after(); }
  }

  /* =====================================================================
     Product editor (add / edit)
     ===================================================================== */
  async function renderEditor(id) {
    await loadCategories();
    let product = null;
    if (id) product = (await api("GET", `/api/admin/products/${id}`)).product;
    const p = product || { name: "", brand: "", subtitle: "", short_description: "", description_html: "", price: null, sale_enabled: false, sale_price: null, status: "draft", stock_quantity: null, availability: "in_stock", featured: false, category_id: null, images: [] };
    document.title = `${product ? "Edit " + product.name : "Add product"} · NAZ Admin`;
    const cur = esc(state.settings.currency);
    const tracked = p.stock_quantity != null;

    view.innerHTML = `
      <a class="crumb" href="#/products">${icon("back")}Products</a>
      <div class="page-head">
        <div><h1>${product ? esc(product.name) : "Add product"}</h1><p>${product ? `Last updated ${esc(date(product.updated_at))}` : "Fill in the details below. Draft products are hidden from the store."}</p></div>
        ${product && product.status === "active" ? `<div class="page-head__actions"><a class="btn" href="${storeUrl(product)}" target="_blank" rel="noopener">${icon("external")}View on store</a></div>` : ""}
      </div>
      <form data-editor novalidate>
        <div class="editor-grid">
          <div>
            <section class="card">
              <div class="card__head"><div><h2>Basic information</h2><p>How the product is named on the store.</p></div></div>
              <div class="card__body">
                <div class="field"><label class="label" for="f-name">Product name <span class="req">*</span></label>
                  <input class="input" id="f-name" name="name" maxlength="120" required value="${esc(p.name)}" placeholder="e.g. Mango Anchar"></div>
                <div class="row">
                  <div class="field"><label class="label" for="f-brand">Brand</label><input class="input" id="f-brand" name="brand" maxlength="80" value="${esc(p.brand)}" placeholder="e.g. Karibbean Flavours"></div>
                  <div class="field"><label class="label" for="f-sub">Subtitle</label><input class="input" id="f-sub" name="subtitle" maxlength="140" value="${esc(p.subtitle)}" placeholder="e.g. Traditional Pickled Mangoes"></div>
                </div>
                <div class="field"><label class="label" for="f-short">Short description <small data-counter-for="f-short"></small></label>
                  <textarea class="textarea" id="f-short" name="short_description" maxlength="400" rows="3" placeholder="One or two sentences shown next to the price.">${esc(p.short_description)}</textarea></div>
              </div>
            </section>

            <section class="card">
              <div class="card__head"><div><h2>Detailed description</h2><p>Shown in the "About the Product" section. Basic formatting is supported.</p></div></div>
              <div class="card__body">
                <div class="rte">
                  <div class="rte__bar" role="toolbar" aria-label="Text formatting">
                    <button type="button" data-cmd="bold" title="Bold" aria-label="Bold">${icon("bold")}</button>
                    <button type="button" data-cmd="italic" title="Italic" aria-label="Italic">${icon("italic")}</button>
                    <button type="button" data-cmd="underline" title="Underline" aria-label="Underline">${icon("underline")}</button>
                    <span class="rte__sep"></span>
                    <button type="button" data-cmd="formatBlock" data-arg="h3" title="Heading" aria-label="Heading">H</button>
                    <button type="button" data-cmd="formatBlock" data-arg="p" title="Paragraph" aria-label="Paragraph">¶</button>
                    <button type="button" data-cmd="insertUnorderedList" title="Bullet list" aria-label="Bullet list">${icon("ul")}</button>
                    <button type="button" data-cmd="insertOrderedList" title="Numbered list" aria-label="Numbered list">${icon("ol")}</button>
                    <button type="button" data-cmd="formatBlock" data-arg="blockquote" title="Quote" aria-label="Quote">${icon("quote")}</button>
                    <span class="rte__sep"></span>
                    <button type="button" data-cmd="createLink" title="Add link" aria-label="Add link">${icon("link")}</button>
                    <button type="button" data-cmd="removeFormat" title="Clear formatting" aria-label="Clear formatting">${icon("clear")}</button>
                  </div>
                  <div class="editor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Detailed description" data-field="description_html" data-placeholder="Describe the taste, how to enjoy it, and what makes it special…"></div>
                </div>
              </div>
            </section>

            <section class="card">
              <div class="card__head"><div><h2>Images</h2><p>The first image is the main photo. JPG, PNG, WebP or GIF up to 5 MB each.</p></div><span class="muted" data-img-count></span></div>
              <div class="card__body">
                <label class="dropzone" data-drop>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple class="sr-only" data-file>
                  ${icon("upload")}<strong>Click to upload or drag images here</strong><span>You can add several images at once. Preview them before saving.</span>
                </label>
                <div class="gallery" data-gallery></div>
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="sr-only" data-replace-file tabindex="-1" aria-hidden="true">
              </div>
            </section>

            <section class="card">
              <div class="card__head"><div><h2>Pricing &amp; sale</h2><p>Leave the price empty to show "Price to be announced".</p></div></div>
              <div class="card__body">
                <div class="row">
                  <div class="field"><label class="label" for="f-price">Price</label>
                    <div class="input-group"><span class="input-group__prefix">${cur}</span><input class="input" id="f-price" name="price" inputmode="decimal" placeholder="0.00" value="${esc(p.price ?? "")}"></div></div>
                  <div class="field"><span class="label">Sale</span>
                    <label class="switch"><input type="checkbox" name="sale_enabled" ${p.sale_enabled ? "checked" : ""}><span class="switch__track"></span><span>Put this product on sale</span></label></div>
                </div>
                <div data-sale-fields ${p.sale_enabled ? "" : "hidden"}>
                  <div class="row">
                    <div class="field"><label class="label" for="f-sale">Sale price <span class="req">*</span></label>
                      <div class="input-group"><span class="input-group__prefix">${cur}</span><input class="input" id="f-sale" name="sale_price" inputmode="decimal" placeholder="0.00" value="${esc(p.sale_price ?? "")}"></div></div>
                    <div class="field"><label class="label" for="f-pct">Or set a discount</label>
                      <div class="input-group input-group--action"><input class="input" id="f-pct" inputmode="numeric" placeholder="e.g. 30" data-pct><span class="input-action" aria-hidden="true">%</span></div></div>
                  </div>
                  <div class="discount-preview" data-preview></div>
                </div>
              </div>
            </section>
          </div>

          <aside>
            <section class="card">
              <div class="card__head"><h2>Status</h2></div>
              <div class="card__body">
                <div class="segmented" role="radiogroup" aria-label="Status">
                  <label><input type="radio" name="status" value="active" ${p.status === "active" ? "checked" : ""}><span>Active</span></label>
                  <label><input type="radio" name="status" value="draft" ${p.status === "draft" ? "checked" : ""}><span>Draft</span></label>
                </div>
                <p class="hint mt-12" data-status-hint></p>
                <div class="divider"></div>
                <label class="check"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}>Feature on the home page</label>
                <p class="hint mt-6">The featured product is shown as the signature product on the home page.</p>
              </div>
            </section>
            <section class="card">
              <div class="card__head"><h2>Category</h2><a class="btn btn--sm btn--ghost" href="#/categories">Manage</a></div>
              <div class="card__body">
                <label class="sr-only" for="f-cat">Category</label>
                <select class="select" id="f-cat" name="category_id"><option value="">No category</option>${state.categories.map((c) => `<option value="${c.id}" ${c.id === p.category_id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
              </div>
            </section>
            <section class="card">
              <div class="card__head"><h2>Inventory</h2></div>
              <div class="card__body">
                <label class="switch"><input type="checkbox" data-track ${tracked ? "checked" : ""}><span class="switch__track"></span><span>Track stock quantity</span></label>
                <div class="field mt-16" data-stock-field ${tracked ? "" : "hidden"}>
                  <label class="label" for="f-stock">Quantity in stock</label>
                  <input class="input" id="f-stock" name="stock_quantity" inputmode="numeric" placeholder="0" value="${esc(p.stock_quantity ?? "")}">
                  <p class="hint">Shows "Out of stock" on the store automatically when it reaches 0.</p>
                </div>
                <div class="field mt-16">
                  <label class="label" for="f-avail">Availability</label>
                  <select class="select" id="f-avail" name="availability">
                    <option value="in_stock" ${p.availability === "in_stock" ? "selected" : ""}>Available to buy</option>
                    <option value="out_of_stock" ${p.availability === "out_of_stock" ? "selected" : ""}>Out of stock</option>
                  </select>
                </div>
              </div>
            </section>
            ${product ? `<section class="card"><div class="card__body stack">
              <div class="kv"><span>Store link</span><strong>/product.html?p=${esc(product.slug)}</strong></div>
              <div class="kv"><span>Created</span><strong>${esc(date(product.created_at))}</strong></div>
              <button class="btn btn--danger btn--block" type="button" data-delete>${icon("trash")}Delete product</button>
            </div></section>` : ""}
          </aside>
        </div>
        <div class="savebar">
          <span class="savebar__note" data-dirty>${product ? "All changes saved" : "Not saved yet"}</span>
          <a class="btn" href="#/products">Cancel</a>
          <button class="btn btn--primary" type="submit">${icon("check")}${product ? "Save changes" : "Create product"}</button>
        </div>
      </form>`;

    const form = $("[data-editor]", view);
    const editor = $(".editor", form);
    editor.innerHTML = p.description_html || "";

    /* --- counters --- */
    $$("[data-counter-for]", form).forEach((c) => {
      const input = $("#" + c.dataset.counterFor, form);
      const upd = () => { c.textContent = `${input.value.length}/${input.maxLength}`; };
      input.addEventListener("input", upd); upd();
    });

    /* --- status hint --- */
    const statusHint = () => {
      $("[data-status-hint]", form).textContent = form.status.value === "active"
        ? "Visible on the store as soon as you save."
        : "Hidden from the store. Only admins can see it.";
    };
    form.addEventListener("change", (e) => { if (e.target.name === "status") statusHint(); });
    statusHint();

    /* --- rich text editor --- */
    const bar = $(".rte__bar", form);
    bar.addEventListener("mousedown", (e) => { if (e.target.closest("button")) e.preventDefault(); }); // keep selection
    bar.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-cmd]");
      if (!b) return;
      editor.focus();
      if (b.dataset.cmd === "createLink") {
        const url = window.prompt("Link address (https://…)", "https://");
        if (!url || !/^(https?:\/\/|mailto:)/i.test(url.trim())) { if (url) toast("Links must start with https:// or mailto:", "error"); return; }
        document.execCommand("createLink", false, url.trim());
      } else if (b.dataset.cmd === "formatBlock") {
        document.execCommand("formatBlock", false, `<${b.dataset.arg}>`);
      } else {
        document.execCommand(b.dataset.cmd, false, null);
      }
      setDirty(true); syncBar();
    });
    const syncBar = () => ["bold", "italic", "underline", "insertUnorderedList", "insertOrderedList"].forEach((c) => {
      const btn = $(`[data-cmd="${c}"]`, bar);
      try { btn.classList.toggle("is-on", document.queryCommandState(c)); } catch (e) { /* unsupported */ }
    });
    document.addEventListener("selectionchange", () => { if (document.activeElement === editor) syncBar(); });
    editor.addEventListener("paste", (e) => { // paste as plain text so no foreign styles come in
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData("text/plain");
      document.execCommand("insertText", false, text);
    });
    editor.addEventListener("input", () => setDirty(true));
    editor.addEventListener("keydown", (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (["b", "i", "u"].includes(k)) { e.preventDefault(); document.execCommand({ b: "bold", i: "italic", u: "underline" }[k]); setDirty(true); syncBar(); }
    });

    /* --- images --- */
    // tiles: { kind: "existing"|"new", id?, url, alt, file?, replaceFile?, removed? }
    const tiles = (p.images || []).map((i) => ({ kind: "existing", id: i.id, url: i.url, alt: i.alt }));
    const gallery = $("[data-gallery]", form);
    const fileInput = $("[data-file]", form);
    const replaceInput = $("[data-replace-file]", form);
    let replaceTarget = null;
    const MAX = 12, MAX_BYTES = 5 * 1024 * 1024, TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    const visibleTiles = () => tiles.filter((t) => !t.removed);
    function drawGallery() {
      const live = visibleTiles();
      $("[data-img-count]", form).textContent = `${live.length}/${MAX}`;
      gallery.innerHTML = tiles.map((t, i) => {
        const pos = live.indexOf(t);
        const tags = [];
        if (!t.removed && pos === 0) tags.push('<span class="tile__tag tile__tag--main">Main</span>');
        if (t.kind === "new") tags.push('<span class="tile__tag tile__tag--new">New</span>');
        if (t.replaceFile) tags.push('<span class="tile__tag tile__tag--new">Replaced</span>');
        if (t.removed) tags.push('<span class="tile__tag">Will be removed</span>');
        return `<figure class="tile ${t.removed ? "is-removed" : ""}" data-i="${i}">
          <img class="tile__img" src="${esc(t.preview || t.url)}" alt="${esc(t.alt || "Product image")}">
          <div class="tile__tags">${tags.join("")}</div>
          ${t.removed ? '<div class="tile__undo"><button class="btn btn--sm" type="button" data-act="undo">Undo</button></div>' : ""}
          <div class="tile__bar">
            <button type="button" data-act="left" aria-label="Move left" title="Move left" ${t.removed || pos <= 0 ? "disabled" : ""}>${icon("left")}</button>
            <button type="button" data-act="main" aria-label="Make main image" title="Make main image" ${t.removed || pos === 0 ? "disabled" : ""}>${icon("star")}</button>
            <button type="button" data-act="replace" aria-label="Replace image" title="Replace image" ${t.removed ? "disabled" : ""}>${icon("replace")}</button>
            <button type="button" data-act="right" aria-label="Move right" title="Move right" ${t.removed || pos === live.length - 1 ? "disabled" : ""}>${icon("right")}</button>
            <button type="button" class="is-danger" data-act="remove" aria-label="Remove image" title="Remove image" ${t.removed ? "disabled" : ""}>${icon("trash")}</button>
          </div></figure>`;
      }).join("");
    }
    function checkFile(f) {
      if (!TYPES.includes(f.type)) { toast(`"${f.name}" isn't a JPG, PNG, WebP or GIF image.`, "error"); return false; }
      if (f.size > MAX_BYTES) { toast(`"${f.name}" is larger than 5 MB.`, "error"); return false; }
      return true;
    }
    function addFiles(list) {
      const files = [...list].filter(checkFile);
      const room = MAX - visibleTiles().length;
      if (files.length > room) toast(`Only ${room} more image${room === 1 ? "" : "s"} can be added (maximum ${MAX}).`, "error");
      files.slice(0, Math.max(room, 0)).forEach((f) => tiles.push({ kind: "new", file: f, preview: URL.createObjectURL(f), alt: "" }));
      if (files.length) { setDirty(true); drawGallery(); }
    }
    fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
    const drop = $("[data-drop]", form);
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
    drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));
    replaceInput.addEventListener("change", () => {
      const f = replaceInput.files[0];
      replaceInput.value = "";
      if (!f || !replaceTarget || !checkFile(f)) return;
      if (replaceTarget.kind === "new") { replaceTarget.file = f; } else { replaceTarget.replaceFile = f; }
      replaceTarget.preview = URL.createObjectURL(f);
      setDirty(true); drawGallery();
    });
    gallery.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-act]");
      if (!b) return;
      const i = Number(b.closest(".tile").dataset.i);
      const t = tiles[i];
      const live = visibleTiles();
      const swapWith = (other) => { const j = tiles.indexOf(other); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; };
      switch (b.dataset.act) {
        case "left": swapWith(live[live.indexOf(t) - 1]); break;
        case "right": swapWith(live[live.indexOf(t) + 1]); break;
        case "main": tiles.splice(i, 1); tiles.unshift(t); break;
        case "replace": replaceTarget = t; replaceInput.click(); return;
        case "remove": if (t.kind === "new") tiles.splice(i, 1); else t.removed = true; break;
        case "undo": if (visibleTiles().length >= MAX) { toast(`A product can have up to ${MAX} images.`, "error"); return; } t.removed = false; break;
        default: return;
      }
      setDirty(true); drawGallery();
    });
    drawGallery();

    /* --- pricing & sale --- */
    const saleBox = $("[data-sale-fields]", form);
    const pctInput = $("[data-pct]", form);
    const preview = $("[data-preview]", form);
    function drawPreview() {
      const price = cleanMoney(form.price.value), sale = cleanMoney(form.sale_price.value);
      const d = pct(price, sale);
      if (!MONEY_RE.test(price) || Number(price) === 0) { preview.innerHTML = "<span>Set the original price first.</span>"; return; }
      if (!MONEY_RE.test(sale)) { preview.innerHTML = "<span>Enter a sale price or a discount percentage.</span>"; return; }
      if (Number(sale) >= Number(price)) { preview.innerHTML = "<span>The sale price must be lower than the original price.</span>"; return; }
      preview.innerHTML = `<span>Store shows <s>${esc(money(price))}</s> <strong>${esc(money(sale))}</strong></span><span class="sale-off">${d}% OFF</span>`;
      if (document.activeElement !== pctInput) pctInput.value = d || "";
    }
    form.sale_enabled.addEventListener("change", () => { saleBox.hidden = !form.sale_enabled.checked; drawPreview(); });
    form.price.addEventListener("input", drawPreview);
    form.sale_price.addEventListener("input", drawPreview);
    pctInput.addEventListener("input", () => {
      const price = Number(cleanMoney(form.price.value));
      const d = Number(pctInput.value);
      if (price > 0 && d > 0 && d < 100) { form.sale_price.value = (Math.round(price * (100 - d)) / 100).toFixed(2); drawPreview(); setDirty(true); }
    });
    drawPreview();

    /* --- inventory --- */
    const track = $("[data-track]", form);
    track.addEventListener("change", () => { $("[data-stock-field]", form).hidden = !track.checked; if (track.checked && form.stock_quantity.value === "") form.stock_quantity.value = "0"; setDirty(true); });

    form.addEventListener("input", (e) => { if (!e.target.matches("[data-file], [data-replace-file]")) setDirty(true); });
    form.addEventListener("change", (e) => { if (!e.target.matches("[data-file], [data-replace-file]")) setDirty(true); });

    if (product) $("[data-delete]", form).addEventListener("click", () => deleteProduct(product, () => { location.hash = "#/products"; }));

    /* --- validation + save --- */
    function validate() {
      const fail = (name, msg) => { throw new ApiError(msg, 400, name); };
      if (!form.name.value.trim()) fail("name", "Product name is required.");
      const price = cleanMoney(form.price.value);
      if (price && !MONEY_RE.test(price)) fail("price", "Price must be a valid amount, e.g. 49.99.");
      if (form.sale_enabled.checked) {
        const sale = cleanMoney(form.sale_price.value);
        if (!price || Number(price) === 0) fail("price", "Set the original price before enabling a sale.");
        if (!sale) fail("sale_price", "Enter a sale price.");
        if (!MONEY_RE.test(sale)) fail("sale_price", "Sale price must be a valid amount, e.g. 34.99.");
        if (Number(sale) <= 0) fail("sale_price", "Sale price must be more than zero.");
        if (Number(sale) >= Number(price)) fail("sale_price", "Sale price must be lower than the original price.");
      }
      if (track.checked && !/^\d{1,7}$/.test(form.stock_quantity.value.trim())) fail("stock_quantity", "Stock must be a whole number of 0 or more.");
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("button[type=submit]", form);
      try { validate(); } catch (err) { showFieldError(form, err); return; }
      const payload = {
        name: form.name.value.trim(),
        brand: form.brand.value.trim(),
        subtitle: form.subtitle.value.trim(),
        short_description: form.short_description.value.trim(),
        description_html: editor.innerHTML,
        price: cleanMoney(form.price.value),
        sale_enabled: form.sale_enabled.checked,
        sale_price: form.sale_enabled.checked ? cleanMoney(form.sale_price.value) : cleanMoney(form.sale_price.value) || "",
        status: form.status.value,
        featured: form.featured.checked,
        category_id: form.category_id.value,
        stock_quantity: track.checked ? form.stock_quantity.value.trim() : "",
        availability: form.availability.value,
      };
      btn.classList.add("is-loading"); btn.disabled = true;
      let saved;
      try {
        saved = product
          ? (await api("PUT", `/api/admin/products/${product.id}`, payload)).product
          : (await api("POST", "/api/admin/products", payload)).product;
      } catch (err) {
        btn.classList.remove("is-loading"); btn.disabled = false;
        showFieldError(form, err);
        return;
      }
      // Images: remove, replace, upload new, then save the final order.
      const problems = [];
      try {
        for (const t of tiles.filter((x) => x.kind === "existing" && x.removed)) {
          try { await api("DELETE", `/api/admin/images/${t.id}`); } catch (err) { problems.push(err.message); }
        }
        for (const t of tiles.filter((x) => x.kind === "existing" && !x.removed && x.replaceFile)) {
          const fd = new FormData(); fd.append("image", t.replaceFile);
          try { await api("PUT", `/api/admin/images/${t.id}`, fd); } catch (err) { problems.push(err.message); }
        }
        const fresh = tiles.filter((x) => x.kind === "new");
        let current = saved;
        if (fresh.length) {
          const known = new Set(saved.images.map((i) => i.id));
          const fd = new FormData(); fresh.forEach((t) => fd.append("images", t.file));
          try {
            current = (await api("POST", `/api/admin/products/${saved.id}/images`, fd)).product;
            const added = current.images.filter((i) => !known.has(i.id)).map((i) => i.id).sort((a, b) => a - b);
            fresh.forEach((t, k) => { t.id = added[k]; });
          } catch (err) { problems.push(err.message); fresh.forEach((t) => { t.id = null; }); }
        }
        const order = visibleTiles().map((t) => t.id).filter(Boolean);
        const after = (await api("GET", `/api/admin/products/${saved.id}`)).product;
        const serverIds = after.images.map((i) => i.id);
        if (order.length === serverIds.length && order.some((idv, k) => idv !== serverIds[k]) && order.every((x) => serverIds.includes(x))) {
          await api("PUT", `/api/admin/products/${saved.id}/images/order`, { ids: order });
        }
      } catch (err) { problems.push(err.message); }

      setDirty(false);
      if (problems.length) toast(`Product saved, but some images had problems: ${problems[0]}`, "error");
      else toast(product ? "Changes saved. The store is up to date." : `"${saved.name}" was created.`);
      tiles.forEach((t) => t.preview && URL.revokeObjectURL(t.preview));
      if (!product) { currentHash = `#/products/${saved.id}`; location.hash = currentHash; }
      else route();
    });
  }

  /* =====================================================================
     Categories
     ===================================================================== */
  async function renderCategories() {
    document.title = "Categories · NAZ Admin";
    const cats = await loadCategories();
    view.innerHTML = `
      <div class="page-head">
        <div><h1>Categories</h1><p>Group products so they are easier to manage and browse.</p></div>
        <div class="page-head__actions"><button class="btn btn--primary" type="button" data-add>${icon("plus")}Add category</button></div>
      </div>
      <section class="card">
        ${cats.length ? `<div class="table-wrap"><table class="table table--cards">
          <thead><tr><th>Name</th><th>Description</th><th class="num">Products</th><th class="actions"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${cats.map((c) => `<tr data-id="${c.id}">
            <td class="cell-main"><div class="prod"><span class="prod__img prod__img--empty">${icon("folder")}</span><div><span class="prod__name">${esc(c.name)}</span><span class="prod__sub">/${esc(c.slug)}</span></div></div></td>
            <td data-label="Description" class="muted">${esc(c.description) || "—"}</td>
            <td data-label="Products" class="num"><a href="#/products" data-filter-cat="${c.id}">${c.product_count}</a></td>
            <td class="actions">
              <button class="btn btn--sm" type="button" data-edit>${icon("edit")}Edit</button>
              <button class="btn btn--sm btn--ghost btn--icon btn--danger" type="button" data-del aria-label="Delete ${esc(c.name)}" title="Delete">${icon("trash")}</button>
            </td></tr>`).join("")}</tbody></table></div>`
          : `<div class="empty">${icon("folder")}<h3>No categories yet</h3><p>Create a category such as "Pickles" or "Chutneys".</p><button class="btn btn--primary" type="button" data-add>${icon("plus")}Add category</button></div>`}
      </section>`;
    const byId = new Map(cats.map((c) => [String(c.id), c]));
    $$("[data-filter-cat]", view).forEach((a) => a.addEventListener("click", () => sessionStorage.setItem("naz-admin-cat", a.dataset.filterCat)));
    $$("[data-add]", view).forEach((b) => b.addEventListener("click", () => categoryForm(null)));
    $$("[data-edit]", view).forEach((b) => b.addEventListener("click", () => categoryForm(byId.get(b.closest("tr").dataset.id))));
    $$("[data-del]", view).forEach((b) => b.addEventListener("click", async () => {
      const c = byId.get(b.closest("tr").dataset.id);
      const ok = await confirmDialog({
        title: `Delete "${c.name}"?`,
        text: c.product_count ? `${c.product_count} product${c.product_count > 1 ? "s" : ""} in this category will become uncategorised. The products themselves are not deleted.` : "This category has no products.",
        confirmLabel: "Delete category",
        onConfirm: () => api("DELETE", `/api/admin/categories/${c.id}`),
      });
      if (ok) { toast(`Category "${c.name}" was deleted.`); route(); }
    }));
  }

  async function categoryForm(c) {
    const ok = await modal({
      title: c ? "Edit category" : "Add category",
      confirmLabel: c ? "Save changes" : "Add category",
      body: `<div class="field"><label class="label" for="c-name">Name <span class="req">*</span></label><input class="input" id="c-name" name="name" maxlength="60" required value="${esc(c ? c.name : "")}"></div>
             <div class="field"><label class="label" for="c-desc">Description <small>Optional</small></label><textarea class="textarea" id="c-desc" name="description" maxlength="300" rows="3">${esc(c ? c.description : "")}</textarea></div>`,
      onConfirm: (form) => {
        if (!form.name.value.trim()) throw new ApiError("Category name is required.", 400, "name");
        const body = { name: form.name.value.trim(), description: form.description.value.trim() };
        return c ? api("PUT", `/api/admin/categories/${c.id}`, body) : api("POST", "/api/admin/categories", body);
      },
    });
    if (ok) { toast(c ? "Category updated." : "Category added."); route(); }
  }

  /* =====================================================================
     Sales & discounts
     ===================================================================== */
  async function renderSales() {
    document.title = "Sales & Discounts · NAZ Admin";
    const { products } = await api("GET", "/api/admin/products?sort=name");
    const onSale = products.filter((p) => p.on_sale);
    const cur = esc(state.settings.currency);
    view.innerHTML = `
      <div class="page-head">
        <div><h1>Sales &amp; Discounts</h1><p>Turn sales on or off and set discounted prices. Sale badges appear on the store automatically.</p></div>
      </div>
      <div class="stats">
        <div class="card stat"><div class="stat__top"><span class="stat__label">On sale now</span><span class="stat__icon stat__icon--gold">${icon("tag")}</span></div><span class="stat__value">${onSale.length}</span><span class="stat__meta">of ${products.length} products</span></div>
        <div class="card stat"><div class="stat__top"><span class="stat__label">Biggest discount</span><span class="stat__icon stat__icon--gold">${icon("percent")}</span></div><span class="stat__value">${onSale.length ? Math.max(...onSale.map((p) => p.discount_percent)) + "%" : "—"}</span><span class="stat__meta">${onSale.length ? "Currently live" : "No active discounts"}</span></div>
      </div>
      <section class="card">
        <div class="toolbar">
          <div class="segmented" role="radiogroup" aria-label="Show">
            <label><input type="radio" name="show" value="all" checked><span>All products</span></label>
            <label><input type="radio" name="show" value="sale"><span>On sale</span></label>
          </div>
          <span class="toolbar__count">Example: ${esc(money(49.99))} → ${esc(money(34.99))} = 30% OFF</span>
        </div>
        ${products.length ? `<div class="table-wrap"><table class="table table--cards">
          <thead><tr><th>Product</th><th>Original price</th><th>Sale</th><th>Sale price</th><th>Discount</th><th class="actions"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${products.map((p) => `<tr data-id="${p.id}" data-on="${p.on_sale ? 1 : 0}">
            <td class="cell-main">${productName(p)}</td>
            <td data-label="Original price"><div class="inline-money"><div class="input-group"><span class="input-group__prefix">${cur}</span><input class="input" name="price" inputmode="decimal" aria-label="Original price for ${esc(p.name)}" value="${esc(p.price ?? "")}" placeholder="0.00"></div></div></td>
            <td data-label="Sale"><label class="switch"><input type="checkbox" name="sale_enabled" aria-label="Sale on for ${esc(p.name)}" ${p.sale_enabled ? "checked" : ""}><span class="switch__track"></span></label></td>
            <td data-label="Sale price"><div class="inline-money"><div class="input-group"><span class="input-group__prefix">${cur}</span><input class="input" name="sale_price" inputmode="decimal" aria-label="Sale price for ${esc(p.name)}" value="${esc(p.sale_price ?? "")}" placeholder="0.00"></div></div></td>
            <td data-label="Discount"><div class="input-group input-group--action"><input class="input pct-input" name="pct" inputmode="numeric" aria-label="Discount percent for ${esc(p.name)}" placeholder="%"><span class="input-action" aria-hidden="true">%</span></div></td>
            <td class="actions">
              <button class="btn btn--sm btn--primary" type="button" data-save disabled>Save</button>
              <button class="btn btn--sm btn--danger" type="button" data-remove ${p.sale_enabled ? "" : "hidden"}>Remove</button>
            </td></tr>`).join("")}</tbody></table></div>`
          : `<div class="empty">${icon("tag")}<h3>No products yet</h3><p>Add products first, then put them on sale here.</p><a class="btn btn--primary" href="#/products/new">${icon("plus")}Add product</a></div>`}
      </section>`;

    $$("input[name=show]", view).forEach((r) => r.addEventListener("change", () => {
      const only = $("input[name=show]:checked", view).value === "sale";
      $$("tbody tr", view).forEach((tr) => { tr.hidden = only && tr.dataset.on !== "1"; });
    }));

    $$("tbody tr", view).forEach((tr) => {
      const f = (n) => $(`[name=${n}]`, tr);
      const save = $("[data-save]", tr);
      const syncPct = () => { const d = pct(cleanMoney(f("price").value), cleanMoney(f("sale_price").value)); if (document.activeElement !== f("pct")) f("pct").value = d || ""; };
      const mark = () => { save.disabled = false; tr.querySelectorAll(".is-invalid").forEach((x) => x.classList.remove("is-invalid")); };
      f("price").addEventListener("input", () => { syncPct(); mark(); });
      f("sale_price").addEventListener("input", () => { syncPct(); mark(); });
      f("sale_enabled").addEventListener("change", mark);
      f("pct").addEventListener("input", () => {
        const price = Number(cleanMoney(f("price").value)), d = Number(f("pct").value);
        if (price > 0 && d > 0 && d < 100) { f("sale_price").value = (Math.round(price * (100 - d)) / 100).toFixed(2); mark(); }
      });
      syncPct();
      const submit = async (body, btn, msg) => {
        btn.classList.add("is-loading");
        try {
          const { product } = await api("PATCH", `/api/admin/products/${tr.dataset.id}`, body);
          f("price").value = product.price ?? ""; f("sale_price").value = product.sale_price ?? ""; f("sale_enabled").checked = product.sale_enabled;
          syncPct(); save.disabled = true;
          tr.dataset.on = product.on_sale ? "1" : "0";
          $("[data-remove]", tr).hidden = !product.sale_enabled;
          $(".cell-main", tr).innerHTML = productName(product);
          toast(msg(product));
          refreshCounts();
        } catch (err) {
          const input = err.field && f(err.field);
          if (input) input.classList.add("is-invalid");
          toast(err.message, "error");
        } finally { btn.classList.remove("is-loading"); }
      };
      save.addEventListener("click", () => {
        const price = cleanMoney(f("price").value), sale = cleanMoney(f("sale_price").value);
        if (price && !MONEY_RE.test(price)) { f("price").classList.add("is-invalid"); return toast("Original price must be a valid amount, e.g. 49.99.", "error"); }
        if (f("sale_enabled").checked && (!sale || !MONEY_RE.test(sale))) { f("sale_price").classList.add("is-invalid"); return toast("Enter a valid sale price.", "error"); }
        submit({ price, sale_enabled: f("sale_enabled").checked, sale_price: sale }, save,
          (p) => (p.on_sale ? `${p.name} is on sale: ${p.discount_percent}% off.` : `${p.name} saved.`));
      });
      $("[data-remove]", tr).addEventListener("click", (e) => submit({ sale_enabled: false, sale_price: "" }, e.currentTarget, (p) => `Discount removed from ${p.name}.`));
    });
  }

  /* =====================================================================
     Settings
     ===================================================================== */
  async function renderSettings() {
    document.title = "Settings · NAZ Admin";
    const { settings, admin } = await api("GET", "/api/admin/settings");
    view.innerHTML = `
      <div class="page-head"><div><h1>Settings</h1><p>Store preferences and your admin account.</p></div></div>
      <div class="editor-grid">
        <div>
          <form class="card" data-store novalidate>
            <div class="card__head"><div><h2>Store</h2><p>Used across the admin panel and storefront.</p></div></div>
            <div class="card__body">
              <div class="row">
                <div class="field"><label class="label" for="s-name">Store name <span class="req">*</span></label><input class="input" id="s-name" name="store_name" maxlength="60" value="${esc(settings.store_name)}"></div>
                <div class="field"><label class="label" for="s-cur">Currency code <span class="req">*</span></label><input class="input" id="s-cur" name="currency" maxlength="3" value="${esc(settings.currency)}" placeholder="PKR"><p class="hint">3-letter code, e.g. PKR, USD, GBP. Prices on the store use this currency.</p></div>
              </div>
              <div class="field"><label class="label" for="s-low">Low stock alert</label><input class="input" id="s-low" name="low_stock_threshold" inputmode="numeric" value="${esc(settings.low_stock_threshold)}"><p class="hint">Flag products on the dashboard when stock is at or below this number.</p></div>
              <div class="mt-16"><button class="btn btn--primary" type="submit">Save store settings</button></div>
            </div>
          </form>
          <form class="card" data-account novalidate>
            <div class="card__head"><div><h2>Admin account</h2><p>Changing your password signs you out on other devices.</p></div></div>
            <div class="card__body">
              <div class="field"><label class="label" for="a-email">Email address</label><input class="input" id="a-email" name="email" type="email" autocomplete="username" value="${esc(admin.email)}"></div>
              <div class="row">
                <div class="field"><label class="label" for="a-new">New password <small>Optional</small></label><input class="input" id="a-new" name="new_password" type="password" autocomplete="new-password"></div>
                <div class="field"><label class="label" for="a-confirm">Confirm new password</label><input class="input" id="a-confirm" name="confirm" type="password" autocomplete="new-password"></div>
              </div>
              <div class="field"><label class="label" for="a-cur">Current password <span class="req">*</span></label><input class="input" id="a-cur" name="current_password" type="password" autocomplete="current-password"><p class="hint">Required to save any change to your account.</p></div>
              <div class="mt-16"><button class="btn btn--primary" type="submit">Update account</button></div>
            </div>
          </form>
        </div>
        <aside><section class="card"><div class="card__head"><h2>Storefront</h2></div><div class="card__body stack">
          <p class="muted">Products marked Active appear on the store as soon as they are saved. Drafts stay hidden.</p>
          <a class="btn btn--block" href="/" target="_blank" rel="noopener">${icon("external")}Open storefront</a>
        </div></section></aside>
      </div>`;
    const store = $("[data-store]", view);
    store.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("button[type=submit]", store);
      btn.classList.add("is-loading");
      try {
        const out = await api("PUT", "/api/admin/settings", { store_name: store.store_name.value, currency: store.currency.value, low_stock_threshold: store.low_stock_threshold.value.trim() });
        state.settings = out.settings;
        store.currency.value = out.settings.currency;
        toast("Store settings saved.");
      } catch (err) { showFieldError(store, err); } finally { btn.classList.remove("is-loading"); }
    });
    const acc = $("[data-account]", view);
    acc.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = $("button[type=submit]", acc);
      if (acc.new_password.value && acc.new_password.value !== acc.confirm.value) return showFieldError(acc, new ApiError("The new passwords don't match.", 400, "confirm"));
      if (!acc.current_password.value) return showFieldError(acc, new ApiError("Enter your current password to save changes.", 400, "current_password"));
      btn.classList.add("is-loading");
      try {
        const out = await api("PUT", "/api/admin/account", { email: acc.email.value.trim(), current_password: acc.current_password.value, new_password: acc.new_password.value });
        setUser(out.admin.email);
        acc.current_password.value = acc.new_password.value = acc.confirm.value = "";
        toast("Account updated.");
      } catch (err) { showFieldError(acc, err); } finally { btn.classList.remove("is-loading"); }
    });
  }

  /* =====================================================================
     Boot
     ===================================================================== */
  function setUser(email) {
    state.email = email;
    $("[data-email]").textContent = email;
    $("[data-avatar]").textContent = email.slice(0, 1);
  }

  (async () => {
    hydrateIcons();
    try {
      const { settings, admin } = await api("GET", "/api/admin/settings");
      state.settings = settings;
      setUser(admin.email);
    } catch (e) { if (e.status === 401) return; }
    route();
  })();
})();
