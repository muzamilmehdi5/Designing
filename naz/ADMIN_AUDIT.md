# NAZ Admin Panel — Audit & Fix Checklist

Audit of the first admin panel version, what was missing or broken, and how each item was fixed.
Every item below was checked in a real browser (Playwright) against a fresh database.

## Issues found and fixed

| # | Area | Issue found | Fix |
|---|---|---|---|
| 1 | Logout | Logout signed out immediately, no confirmation | "Are you sure you want to log out?" dialog (Cancel / Logout). Ends the server session, then redirects to the login screen. Warns if there are unsaved changes |
| 2 | Products | No read-only Product Details screen | New details page (`#/products/:id/view`): image gallery with preview, descriptions, pricing, inventory, category, store link, Publish / Move to draft, Edit, Delete |
| 3 | Products | Status could only be changed inside the editor | Publish / Move to draft from the product list and from the details page |
| 4 | Images | Clicking the upload area opened the file picker directly. No upload dialog, no way to drop a wrong file before adding | Image Upload modal: choose or drag files, previews with name and size, remove individual files, type and 5 MB checks with clear errors, "Add N images" |
| 5 | Images | No large preview | Image Preview modal: previous / next, arrow keys, "Main image" and "not saved yet" labels. Works in the editor and on Product Details |
| 6 | Categories | No category image or status | Categories now have an image (upload, replace, remove) and Active / Draft status. Products in a Draft category are hidden from the store |
| 7 | Categories | No Category Details screen | New page (`#/categories/:id`): image, description, status, product counts, product list, Edit, Delete, "Add product" (pre-selects the category) |
| 8 | Categories | A new category could only be created on the Categories page | "+ Add new category…" in the product form's category dropdown opens the same modal and selects the new category |
| 9 | Sales | Discounts were inline inputs only. No Create / Edit dialog, no preview before saving | "Create discount" and "Edit discount" modal: product, original price, % or sale price, live "Store shows … % OFF" preview, full validation |
| 10 | Sales | Remove discount had no confirmation | Remove Discount confirmation that states the price the product returns to |
| 11 | Sales | No list of only the sale products | "On sale" / "All products" filter (remembered), empty state with "Create discount" |
| 12 | Settings | Profile and password change were one form | Three cards: General settings, Admin profile, Change password. Show / hide password, mismatch and same-password checks |
| 13 | Loading | Plain spinner | Skeleton loading layout on every page. Error state with "Try again" (already present) |
| 14 | Notifications | Error toasts from a previous page stayed on screen | Error toasts are cleared on navigation. Success toasts stay until they time out |
| 15 | Mobile | New modals needed small-screen layout | Modals become bottom sheets on phones. No horizontal overflow on Sales, Details, Categories or Settings at 390 px |

## Screens and dialogs (all working)

**Authentication**
- Login
- Forgot Password
- Reset Password
- Logout Confirmation

**Dashboard**
- Overview stats
- Recent products
- Quick actions
- Empty, loading and error states

**Products**
- All Products (search, filters, sort)
- Add New Product
- Edit Product
- Product Details
- Delete confirmation
- Image Upload modal
- Image Preview modal
- Publish / Draft
- Duplicate

**Categories**
- All Categories
- Add / Edit Category modal (name, description, image, Active / Draft)
- Delete Category confirmation
- Category Details

**Sales & Discounts**
- All Sale Products / All Products
- Create / Edit Discount modal with sale price preview
- Remove Discount confirmation

**Settings**
- General settings
- Admin Profile
- Change Password

**Shared**
- Unsaved changes warning
- Success and error notifications

## Tests run

The browser test (`audit.js`, run in a scratch folder against a fresh database) passed 38 checks:
- **Sign-in and logout:** login, logout cancel and confirm, session ended (API returns 401 afterwards).
- **Categories:**
  - Blank and duplicate names are rejected.
  - Create with an image and Draft status, then edit to Active.
  - Details page; delete with confirmation.
- **Product creation:**
  - Created from the Category Details page, with that category pre-selected.
  - Name required; an invalid price is rejected.
  - Upload modal: three files chosen, one removed before adding, two added.
  - Preview modal with next / previous.
  - New category added from the product form's category dropdown.
  - Unsaved-changes warning when leaving the page.
- **Product status:** details page and Publish / Draft from both the details page and the list.
- **Sales:**
  - Discount requires a product.
  - 30% discount gives the right preview.
  - Edit to a 15.00 sale price shows 50% off.
  - Remove discount with confirmation.
  - The store API reflects each change.
- **Draft categories:** a product in a Draft category is hidden from the store.
- **Settings:** password mismatch rejected, wrong current password rejected, password change, then login with the new password.
- **Mobile (390 px):** Sales, Product Details, Categories and Settings have no horizontal overflow; modals checked.
- **Storefront:** a product's sale price and "% OFF" badge appear on the product page and the home page.

## Remaining notes

- **Password reset email:** needs SMTP settings (see README). Without them, the reset link is printed in the server log.
- **Category images on the storefront:** they appear in the admin only. The storefront has no category pages, and none were added, to keep the storefront design unchanged.
- **Rich text editor:** uses the browser's built-in editing commands. They are deprecated but still work in all current browsers.
