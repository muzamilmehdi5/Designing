# Wounds2Wonders — website

A static, dependency-free one-page site: `index.html`, `css/styles.css`, `js/main.js`, `assets/img/`.
Open `index.html` in a browser to preview, or deploy the `wounds2wonders/` folder to any static host
(Netlify, Vercel, Cloudflare Pages, GitHub Pages). There is no build step.

## Before launch: content to add

Placeholder text is wrapped in `<span class="edit">[…]</span>` and shows with a soft pink highlight on the page.
Search the HTML for `[` or `EDIT:` to find every one. Nothing has been invented: no testimonials, dates, prices,
founder details or statistics.

| Where | What to add |
|---|---|
| About | Founder name, founder story, certifications/training |
| Experiences → Soul Sessions | Confirm format (one-to-one or group) |
| Events | Real event title, date, venue, time, price. Duplicate an `<article class="event">` per event |
| Community | One line for each circle (Art Circle Pakistan, Long Island, Bahria Town) |
| Testimonials | Real participant words, shared with permission |
| Resources | Confirm or remove journaling prompts and meditation audio |
| FAQ | Materials, online vs in person, cancellation policy, booking link |
| Contact | Real email address |
| `<head>` | Live domain in `<link rel="canonical">` |

## Photos

The Instagram profile could not be accessed while building, so every photo is a labelled placeholder frame
(`<figure class="photo">`). To add a real photo, replace the `<div class="photo__slot">…</div>` inside the figure with:

```html
<img src="assets/img/your-photo.webp" alt="Describe the photo" loading="lazy" width="1200" height="1500">
```

The frame keeps its shape (arch, rectangle, etc.) and crops the image to fit. Export photos as WebP,
about 1600px on the long edge.

The emblem (`assets/img/emblem.webp`) comes from the Figma file. It is 400×400. A larger original
(1200px or more) would look sharper in the hero on high-resolution screens.

## Integrations that still need configuring

Open `js/main.js` and fill in the `CONFIG` block at the top:

- **`FORM_ENDPOINT`**: the contact/booking form. A free form backend works, such as Formspree
  (create a form, then paste its `https://formspree.io/f/…` URL).
- **`NEWSLETTER_ENDPOINT`**: the free-guide and newsletter signup. Use your email provider's form endpoint
  (Mailchimp, Kit, Brevo), or a second Formspree form. The provider's welcome email should deliver
  the breathwork guide PDF. **The guide itself still needs to be written and uploaded.**
- **`CONTACT_EMAIL`**: a fallback. If an endpoint is empty, the form opens the visitor's email app with
  the message pre-filled.

Until one of these is set, the forms show a message pointing people to Instagram. They never pretend to succeed.

There is **no online booking or payment**. "Register interest" and "Book a session" go to the enquiry form.
To take bookings, add a link to a booking tool (Calendly, Acuity, Eventbrite), for example in the event rows and in the FAQ.

## Notes

- Fonts: Cormorant Garamond (headings) and Manrope (body), loaded from Google Fonts.
- Accessibility: semantic landmarks, a skip link, keyboard-friendly menu (Esc closes it), native `<details>` FAQ,
  labelled form fields, visible focus states, and `prefers-reduced-motion` support.
- Motion is limited to fade-in on scroll, the image preview when you hover an experience (desktop only), and
  the optional "Try it now" breathing exercise.
