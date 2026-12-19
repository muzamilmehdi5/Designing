"use strict";
/*
 * Role-based access control: the modules of the admin panel and the actions
 * each one supports. Roles store a JSON map { module: [actions] }.
 */
const MODULES = {
  dashboard: { label: "Dashboard", actions: { view: "See the dashboard overview" } },
  orders: {
    label: "Orders",
    actions: {
      view: "See orders and order details",
      create: "Create new orders",
      edit: "Edit customer details, items and notes",
      delete: "Delete orders",
      manage: "Change order and payment status",
    },
  },
  products: {
    label: "Products",
    actions: {
      view: "See products and product details",
      create: "Add and duplicate products",
      edit: "Edit product details, prices, stock and images",
      delete: "Delete products",
      manage: "Publish, unpublish and feature products",
    },
  },
  categories: {
    label: "Categories",
    actions: {
      view: "See categories",
      create: "Add categories",
      edit: "Edit categories and their images",
      delete: "Delete categories",
    },
  },
  sales: {
    label: "Sales & Discounts",
    actions: { view: "See discounts", manage: "Apply, edit and remove discounts" },
  },
  users: {
    label: "Users & Roles",
    actions: {
      view: "See users and roles",
      create: "Add users",
      edit: "Edit users, assign roles, suspend accounts",
      delete: "Delete users",
      manage: "Create, edit and delete roles and their permissions",
    },
  },
  settings: {
    label: "Settings",
    actions: { view: "See general store settings", edit: "Change general store settings" },
  },
};
const ACTIONS = ["view", "create", "edit", "delete", "manage"];

const ALL = Object.fromEntries(Object.entries(MODULES).map(([m, d]) => [m, Object.keys(d.actions)]));

/** Keep only known module/action pairs; any action implies View on that module. */
function normalize(input) {
  const out = {};
  if (!input || typeof input !== "object") return out;
  for (const [mod, def] of Object.entries(MODULES)) {
    const raw = Array.isArray(input[mod]) ? input[mod] : [];
    const acts = Object.keys(def.actions).filter((a) => raw.includes(a));
    if (acts.length && !acts.includes("view")) acts.unshift("view");
    if (acts.length) out[mod] = Object.keys(def.actions).filter((a) => acts.includes(a));
  }
  return out;
}

const has = (perms, mod, act) => !!(perms && perms[mod] && perms[mod].includes(act));

/** True when every permission in `inner` is also in `outer`. */
function isSubset(inner, outer) {
  return Object.entries(inner).every(([m, acts]) => acts.every((a) => has(outer, m, a)));
}

const DEFAULT_ROLES = [
  { name: "Owner", description: "Full access to everything, including users, roles and settings. Can't be edited or deleted.", system: 1, permissions: ALL },
  {
    name: "Manager",
    description: "Runs the store day to day: orders, catalogue and discounts. No access to users, roles or store settings.",
    system: 0,
    permissions: {
      dashboard: ["view"], orders: ["view", "create", "edit", "delete", "manage"], products: ["view", "create", "edit", "delete", "manage"],
      categories: ["view", "create", "edit", "delete"], sales: ["view", "manage"], users: ["view"], settings: ["view"],
    },
  },
  {
    name: "Catalog Editor",
    description: "Keeps products, categories and prices up to date. Can't publish products or see orders.",
    system: 0,
    permissions: { dashboard: ["view"], products: ["view", "create", "edit"], categories: ["view", "create", "edit"], sales: ["view"] },
  },
  {
    name: "Order Staff",
    description: "Takes and fulfils orders: creates orders and updates their status. Read-only access to products.",
    system: 0,
    permissions: { dashboard: ["view"], orders: ["view", "create", "edit", "manage"], products: ["view"], categories: ["view"] },
  },
];

module.exports = { MODULES, ACTIONS, ALL, normalize, has, isSubset, DEFAULT_ROLES };
