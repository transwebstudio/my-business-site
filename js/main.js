function initStudioSite() {
  // 1. Highlight current page in top navigation (supports clean URLs, .html, and /es/*)
  const normalizePath = (p) => {
    const cleaned = (p || "")
      .split("?")[0]
      .split("#")[0]
      .replace(/\/+$/, "")
      .replace(/\/index\.html$/, "")
      .replace(/\.html$/, "");
    return cleaned === "" ? "/" : cleaned;
  };

  const currentNorm = normalizePath(window.location.pathname);
  const navLinks = document.querySelectorAll("header nav a, .nav-link");

  navLinks.forEach((link) => {
    link.classList.remove("active");
    link.removeAttribute("aria-current");

    const href = (link.getAttribute("href") || "").trim();
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:")
    ) {
      return;
    }

    try {
      const targetUrl = new URL(href, window.location.origin);
      const targetNorm = normalizePath(targetUrl.pathname);
      const isMatch =
        targetNorm === currentNorm ||
        (currentNorm === "/" && targetNorm === "/index") ||
        (currentNorm === "/index" && targetNorm === "/");

      if (isMatch) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }
    } catch {
      // Ignore malformed relative links
    }
  });

  // 2. Pre-select service on /contact via ?service=web, ?service=translation, or ?service=both
  const serviceSelect = document.getElementById("service-needed");
  if (serviceSelect) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = (params.get("service") || "").trim().toLowerCase();

    const aliases = {
      web: ["web", "web development", "web services"],
      "web-development": ["web", "web development", "web services"],
      apps: ["app", "apps", "app development", "app services"],
      translation: ["translation", "translation services", "document translation"],
      both: ["both", "web development + translation", "web + translation"],
    };

    const candidates = aliases[serviceParam] || (serviceParam ? [serviceParam] : []);

    if (candidates.length > 0) {
      const matchedOption = Array.from(serviceSelect.options).find((opt) => {
        const val = (opt.value || "").trim().toLowerCase();
        const label = (opt.textContent || "").trim().toLowerCase();
        return candidates.includes(val) || candidates.some((c) => label.includes(c));
      });

      if (matchedOption) {
        serviceSelect.value = matchedOption.value;
      }
    }
  }

  // 3. Form confirmation feedback
  const inquiryForm = document.getElementById("project-inquiry-form");
  const formStatus = document.getElementById("form-status");
  if (inquiryForm && formStatus && !inquiryForm.dataset.bound) {
    inquiryForm.dataset.bound = "true";
    formStatus.setAttribute("aria-live", "polite");

    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("client-name");
      const name = nameInput?.value.trim() || "there";

      const selectEl = document.getElementById("service-needed");
      const selectedOption =
        selectEl && selectEl.selectedIndex >= 0
          ? selectEl.options[selectEl.selectedIndex]
          : null;
      const selectedLabel = selectedOption?.textContent?.trim() || "your project";

      formStatus.textContent = `Thanks, ${name}! Your inquiry for ${selectedLabel} is ready to send—connect your form endpoint (such as Formspree or a Cloudflare Worker) to receive submissions live.`;
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStudioSite);
} else {
  initStudioSite();
}