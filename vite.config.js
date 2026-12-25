import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Fonts stay separate files: our Content-Security-Policy blocks fonts written into the stylesheet.
  build: { assetsInlineLimit: (file) => (file.endsWith(".woff2") ? false : undefined) },
});
