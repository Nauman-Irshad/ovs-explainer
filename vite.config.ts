import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages project site: https://<user>.github.io/ovs-explainer/
export default defineConfig({
  plugins: [react()],
  base: "/ovs-explainer/",
});
