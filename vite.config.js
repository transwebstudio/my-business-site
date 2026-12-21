import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        apps: resolve(__dirname, "apps.html"),
        contact: resolve(__dirname, "contact.html"),
        translation: resolve(__dirname, "translation.html"),
        webDevelopment: resolve(__dirname, "web-development.html"),
      },
    },
  },
});