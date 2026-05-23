import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts", "src/app/config/initDb.ts"],
  format: ["cjs"],
  target: "node20",
  outDir: "dist",
  clean: true,
  sourcemap: false,
  dts: false,
});
