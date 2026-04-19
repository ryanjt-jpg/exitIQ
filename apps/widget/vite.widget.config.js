import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/widget.js"),
      name: "ExitIQWidget",
      formats: ["umd"],
      fileName: () => "booked.js"
    },
    minify: "esbuild",
    emptyOutDir: true
  }
});
