# my-business-site
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Brand Name — Web Development &amp; Translation Services</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="index.html">Your Brand Name</a>
      <nav aria-label="Primary navigation" class="nav-links">
        <a href="#web-services">Web Services</a>
        <a href="#translation-services">Translation</a>
        <a href="#contact">Contact</a>
        <a class="lang-switch" href="es.html" lang="es" hreflang="es">ES</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="container">
        <h1>Fast Websites &amp; Accurate Translations</h1>
        <p class="hero-subtitle">
          Custom-coded websites built for speed and clarity, paired with reliable human translation and localization.
        </p>
        <a class="btn btn-primary" href="#contact">Request a Quote</a>
      </div>
    </section>

    <section id="web-services" class="section">
      <div class="container">
        <h2>Web Development Services</h2>
        <p class="section-intro">
          Clean, semantic, responsive websites tailored to small businesses and professionals without bloated templates.
        </p>
        <dl class="feature-list">
          <div class="feature-item">
            <dt>Custom Business Websites</dt>
            <dd>Mobile-friendly landing pages and multi-section sites built with accessible HTML and modern CSS.</dd>
          </div>
          <div class="feature-item">
            <dt>Redesigns &amp; Speed Improvements</dt>
            <dd>Refresh outdated layouts, fix structural issues, and keep pages lightweight and easy to maintain.</dd>
          </div>
          <div class="feature-item">
            <dt>Multilingual Site Setup</dt>
            <dd>Structure pages cleanly across languages so international visitors can navigate effortlessly.</dd>
          </div>
        </dl>
      </div>
    </section>

    <section id="translation-services" class="section section-alt">
      <div class="container">
        <h2>Translation &amp; Localization</h2>
        <p class="section-intro">
          Context-aware translations that preserve tone, terminology, and intent across English and Spanish.
        </p>
        <dl class="feature-list">
          <div class="feature-item">
            <dt>Business &amp; Client Communications</dt>
            <dd>Proposals, service guides, emails, and presentations written naturally for your target audience.</dd>
          </div>
          <div class="feature-item">
            <dt>Website &amp; Product Localization</dt>
            <dd>Translate menus, interfaces, and marketing copy while respecting character limits and layout flow.</dd>
          </div>
          <div class="feature-item">
            <dt>Proofreading &amp; Editing</dt>
            <dd>Polish existing drafts or machine-assisted translations so they read smoothly and accurately.</dd>
          </div>
        </dl>
      </div>
    </section>

    <section id="contact" class="section">
      <div class="container">
        <h2>Start a Project</h2>
        <p class="section-intro">
          Share what you need—a new website, a translation, or both—and I will follow up with next steps.
        </p>

        <!-- Replace YOUR_FORM_ID with a free form endpoint (e.g., Formspree or Web3Forms) -->
        <form class="contact-form" action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
          <div class="form-row">
            <label for="name">Your Name</label>
            <input id="name" name="name" type="text" required />
          </div>

          <div class="form-row">
            <label for="email">Email Address</label>
            <input id="email" name="email" type="email" required />
          </div>

          <div class="form-row">
            <label for="service">Service Needed</label>
            <select id="service" name="service">
              <option value="web-development">Web Development</option>
              <option value="translation">Translation Services</option>
              <option value="both">Web Development + Translation</option>
            </select>
          </div>

          <div class="form-row">
            <label for="message">Project Details &amp; Timeline</label>
            <textarea id="message" name="message" rows="5" required></textarea>
          </div>

          <button class="btn btn-primary" type="submit">Send Inquiry</button>
        </form>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <p>&copy; 2026 Your Brand Name. All rights reserved.</p>
      <p>Direct email: <a href="mailto:hello@yourdomain.com">hello@yourdomain.com</a></p>
    </div>
  </footer>
</body>
</html>