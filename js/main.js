(() => {
  const STUDIO_CONFIG = {
    navSelector: "header nav a, .nav-link",
    formId: "project-inquiry-form",
    statusId: "form-status",
    nameInputId: "client-name",
    serviceSelectId: "service-needed",
    contactEmail: "transwebstudio@gmail.com",
  };

  function normalizePath(pathname) {
    const cleaned = (pathname || "")
      .split("?")[0]
      .split("#")[0]
      .replace(/\/+$/, "")
      .replace(/\/index\.html$/, "")
      .replace(/\.html$/, "");

    return cleaned === "" ? "/" : cleaned;
  }

  function highlightActiveNav() {
    const currentNorm = normalizePath(window.location.pathname);
    const links = document.querySelectorAll(STUDIO_CONFIG.navSelector);

    links.forEach((link) => {
      link.classList.remove("active");
      link.removeAttribute("aria-current");

      const href = (link.getAttribute("href") || "").trim();
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        /^https?:\/\//i.test(href)
      ) {
        return;
      }

      try {
        const targetUrl = new URL(href, window.location.origin);
        const targetNorm = normalizePath(targetUrl.pathname);
        const isRootMatch =
          (currentNorm === "/" || currentNorm === "/index") &&
          (targetNorm === "/" || targetNorm === "/index");

        if (isRootMatch || targetNorm === currentNorm) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
      } catch {
        // Ignore malformed relative links
      }
    });
  }

  function preselectServiceFromQuery() {
    const selectEl = document.getElementById(STUDIO_CONFIG.serviceSelectId);
    if (!selectEl) return;

    const params = new URLSearchParams(window.location.search);
    const rawParam = (params.get("service") || "").trim().toLowerCase();
    if (!rawParam) return;

    const aliases = {
      web: ["web", "web development", "web services"],
      "web-development": ["web", "web development", "web services"],
      apps: ["app", "apps", "app development", "app services"],
      translation: ["translation", "translation services", "document translation"],
      both: ["both", "web development + translation", "web + translation"],
    };

    const candidates = aliases[rawParam] || [rawParam];
    const matchedOption = Array.from(selectEl.options).find((option) => {
      const value = (option.value || "").trim().toLowerCase();
      const label = (option.textContent || "").trim().toLowerCase();
      return candidates.includes(value) || candidates.some((c) => label.includes(c));
    });

    if (matchedOption) {
      selectEl.value = matchedOption.value;
    }
  }

  function bindInquiryForm() {
    const form = document.getElementById(STUDIO_CONFIG.formId);
    const statusEl = document.getElementById(STUDIO_CONFIG.statusId);
    if (!form || !statusEl || form.dataset.bound === "true") return;

    form.dataset.bound = "true";
    statusEl.setAttribute("aria-live", "polite");

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const nameEl = document.getElementById(STUDIO_CONFIG.nameInputId);
      const selectEl = document.getElementById(STUDIO_CONFIG.serviceSelectId);
      const submitBtn = form.querySelector('button[type="submit"]');

      const name = nameEl?.value.trim() || "there";
      const serviceLabel =
        selectEl && selectEl.selectedIndex >= 0
          ? selectEl.options[selectEl.selectedIndex]?.textContent?.trim()
          : "your project";

      const endpoint = (form.dataset.endpoint || "").trim();

      if (!endpoint) {
        statusEl.textContent = `Thanks, ${name}! Your inquiry for ${serviceLabel} is ready—add a data-endpoint URL on the form to send live submissions, or email ${STUDIO_CONFIG.contactEmail}.`;
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      statusEl.textContent = "Sending your inquiry...";

      try {
        const response = await fetch(endpoint, {
          method: form.method || "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }

        statusEl.textContent = `Thanks, ${name}! Your inquiry for ${serviceLabel} has been sent.`;
        form.reset();
      } catch {
        statusEl.textContent = `Could not send your inquiry right now. Please try again or email ${STUDIO_CONFIG.contactEmail}.`;
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  function initStudioSite() {
    highlightActiveNav();
    preselectServiceFromQuery();
    bindInquiryForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStudioSite);
  } else {
    initStudioSite();
  }
})();