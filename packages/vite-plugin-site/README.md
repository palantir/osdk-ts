# @osdk/vite-plugin-site

A Vite plugin with helpers for assembling Foundry sites.

```sh
npm install --save-dev @osdk/vite-plugin-site
```

Add the plugin to `vite.config.ts`:

```ts
import foundrySitePlugin from "@osdk/vite-plugin-site";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [foundrySitePlugin()],
});
```

## Response headers

The plugin generates `.palantir/headers.config.json` during builds. Configure `site.headers` in your existing `foundry.config.json`:

```json
{
  "site": {
    "headers": {
      "Cache-Control": [{ "path": "/index.html", "value": "no-cache" }]
    }
  }
}
```

Run `npm run build` before `npx @osdk/cli site deploy`. The file is written under Vite's `build.outDir` (`dist` by default). Keep `site.directory` aligned with that directory.

Configuration discovery starts at Vite's project root and searches its parent directories. Missing configuration or `site.headers` produces no file. Invalid configuration fails the build.
