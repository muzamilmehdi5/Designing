# Columbus Bath Design – WordPress Page Template

A full-width home/landing page template that follows the Columbus Bath Design layout:
top bar → hero with estimate form → services → why choose us → trusted experts →
brands → service areas → estimate form + FAQs → Instagram → reviews → CTA → footer.

## Files

```
template-cbd-home.php      Page template ("CBD – Home (Bath & Kitchen Remodeling)")
cbd-functions.php          Enqueues CSS/JS, registers menu + logo, handles the form
cbd-assets/cbd-home.css    All styles (prefixed .cbd-), responsive
cbd-assets/cbd-home.js     Mobile menu, FAQ accordion, area dropdowns
cbd-assets/img/            Put your images here (see list below)
```

## Install

1. Copy everything in this folder into your **child theme** folder
   (`wp-content/themes/your-child-theme/`).
2. Add this line to the child theme's `functions.php`:
   ```php
   require_once get_stylesheet_directory() . '/cbd-functions.php';
   ```
3. Go to **Pages → Add New** (or edit the home page). Under **Template**, choose
   **CBD – Home (Bath & Kitchen Remodeling)** and publish.
4. Optional: **Settings → Reading → Your homepage displays → A static page** and select it.
5. **Appearance → Menus**: assign a menu to **Primary Menu**. If no menu is set, a
   built-in fallback menu is shown.
6. **Appearance → Customize → Site Identity → Logo**: upload the logo. If none is set,
   a CSS "30 years" badge is shown.

## Images

Put these in `cbd-assets/img/` (JPG, optimised; sizes are suggestions):

| File | Size | Used in |
|---|---|---|
| `hero.jpg` | 1920×900 | Hero background |
| `service-bathroom.jpg`, `service-kitchen.jpg` | 900×600 | Large service cards |
| `service-vanities.jpg`, `service-quartz.jpg`, `service-cabinetry.jpg` | 600×400 | Small service cards |
| `why-design-center.jpg`, `why-kitchen.jpg` | 900×420 | "Why choose" cards |
| `showroom.jpg` | 800×680 | Trusted experts section |
| `ig-1.jpg` … `ig-6.jpg` | 400×400 | Instagram strip |

You can also paste Media Library URLs straight into the `$cbd` array at the top of
`template-cbd-home.php`.

## Editing content

All text, links, FAQs, reviews, service areas, brands and footer links are in the
`$cbd` array at the top of `template-cbd-home.php`. From a plugin or `functions.php`
you can also change it with the `cbd_home_content` filter.

## Forms

- **Built-in form** (default): submissions are emailed to the site admin email
  (change with the `cbd_estimate_recipient` filter). It uses a nonce and a honeypot
  field. Make sure the site can send email (e.g. WP Mail SMTP).
- **Use a form plugin instead**: set `'form_shortcode' => '[contact-form-7 id="123"]'`
  in the `$cbd` array. Both estimate forms then render that shortcode.

## Notes

- The template outputs its own header and footer and dequeues the parent theme's
  stylesheets on this page only, so theme styles don't break the layout. Remove that
  block in `cbd-functions.php` if you want theme styles to load.
- Brand and association names are shown as styled text. Swap in logo images only if
  you're allowed to use them.
- The live-chat widget in the mockup is a third-party script; paste its embed code via
  your chat provider's plugin or a header/footer scripts plugin.
