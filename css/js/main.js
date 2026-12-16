document.addEventListener("DOMContentLoaded", () => {
  // Highlight current page in top navigation
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPath) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });

  // Pre-select service on contact.html via ?service=web or ?service=translation
  const serviceSelect = document.getElementById("service-needed");
  if (serviceSelect) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get("service");

    if (serviceParam === "web") {
      serviceSelect.value = "Web Development";
    } else if (serviceParam === "translation") {
      serviceSelect.value = "Translation Services";
    } else if (serviceParam === "both") {
      serviceSelect.value = "Web Development + Translation";
    }
  }

  // Friendly form confirmation feedback
  const inquiryForm = document.getElementById("project-inquiry-form");
  const formStatus = document.getElementById("form-status");
  if (inquiryForm && formStatus) {
    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("client-name")?.value.trim() || "there";
      const selectedService = serviceSelect?.value || "your project";
      formStatus.textContent = `Thanks, ${name}! Your inquiry for ${selectedService} is ready to send—connect your form endpoint (such as Formspree or a Cloudflare Worker) to receive submissions live.`;
    });
  }
});