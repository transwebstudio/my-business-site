function initStudioSite() {
  // 1. Highlight current page in top navigation (supports clean URLs & .html)
  const normalizePath = (p) =>
    (p || "")
      .split("?")[0]
      .split("#")[0]
      .replace(/\/+$/, "")
      .replace(/\.html$/, "") || "/index";

  const currentNorm = normalizePath(window.location.pathname);

  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("http")) return;

    const targetUrl = new URL(href, window.location.origin);
    if (normalizePath(targetUrl.pathname) === currentNorm) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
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
      translation: ["translation", "translation services", "document translation"],
      both: ["both", "web development + translation", "web + translation"]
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
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("client-name")?.value.trim() || "there";
      const selectedLabel =
        serviceSelect?.options[serviceSelect.selectedIndex]?.textContent?.trim() || "your project";
      formStatus.textContent = `Thanks, ${name}! Your inquiry for ${selectedLabel} is ready to send—connect your form endpoint (such as Formspree or a Cloudflare Worker) to receive submissions live.`;
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStudioSite);
} else {
  initStudioSite();
}