/* NAZ Admin — sign in, forgot password and reset password forms. */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);

  // Show / hide password
  document.querySelectorAll("[data-toggle-pw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.togglePw);
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.innerHTML = show
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
      input.focus();
    });
  });

  const alertBox = $("[data-alert]");
  const showError = (msg) => {
    if (!alertBox) return;
    $("[data-alert-text]", alertBox).textContent = msg;
    alertBox.hidden = false;
  };
  const clearError = () => { if (alertBox) alertBox.hidden = true; document.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid")); };
  const invalid = (input, msg) => { input.classList.add("is-invalid"); input.focus(); showError(msg); return false; };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  async function post(url, body) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-NAZ-Admin": "1" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    });
    let data = {};
    try { data = await res.json(); } catch (e) { /* non-JSON */ }
    if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
  }

  const form = $("[data-form]");
  if (!form) return;
  const submit = $("button[type=submit]", form);
  const busy = (on) => { submit.disabled = on; submit.classList.toggle("is-loading", on); };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();
    const kind = form.dataset.form;
    try {
      if (kind === "login") {
        const email = form.email.value.trim();
        if (!EMAIL_RE.test(email)) return invalid(form.email, "Enter a valid email address.");
        if (!form.password.value) return invalid(form.password, "Enter your password.");
        busy(true);
        await post("/api/auth/login", { email, password: form.password.value, remember: form.remember.checked });
        const next = new URLSearchParams(location.search).get("next");
        location.replace(next && next.startsWith("#/") ? "/admin" + next : "/admin");
        return;
      }
      if (kind === "forgot") {
        const email = form.email.value.trim();
        if (!EMAIL_RE.test(email)) return invalid(form.email, "Enter a valid email address.");
        busy(true);
        await post("/api/auth/forgot", { email });
        form.hidden = true;
        $("[data-done]").hidden = false;
        return;
      }
      if (kind === "reset") {
        const token = new URLSearchParams(location.search).get("token");
        if (!token) return showError("This reset link is incomplete. Please request a new one.");
        const pw = form.password.value;
        if (pw.length < 10 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return invalid(form.password, "Use at least 10 characters with letters and numbers.");
        if (pw !== form.confirm.value) return invalid(form.confirm, "The two passwords don't match.");
        busy(true);
        await post("/api/auth/reset", { token, password: pw });
        form.hidden = true;
        $("[data-done]").hidden = false;
        history.replaceState(null, "", location.pathname); // drop the token from the address bar
      }
    } catch (err) {
      showError(err.message);
      if (kind === "login") { form.password.value = ""; form.password.focus(); }
    } finally {
      busy(false);
    }
  });
})();
