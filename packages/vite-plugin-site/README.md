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

The plugin lets you configure `Cache-Control`, `CDN-Cache-Control`, and `Cloudflare-CDN-Cache-Control` response headers for your site's files in your existing `foundry.config.json`. These rules apply only to authless websites. Each header supports the same list of `{ path, value }` rules under `site.headers`:

```json
{
  "site": {
    "headers": {
      "Cache-Control": [
        { "path": "/index.html", "value": "no-cache" },
        { "path": "/assets/**", "value": "max-age=604800, immutable" }
      ],
      "CDN-Cache-Control": [
        { "path": "/index.html", "value": "no-cache" },
        { "path": "/assets/**", "value": "max-age=60" }
      ],
      "Cloudflare-CDN-Cache-Control": [
        { "path": "/index.html", "value": "no-cache" },
        { "path": "/assets/**", "value": "max-age=300" }
      ]
    }
  }
}
```

During `vite build`, the plugin reads `site.headers` from `foundry.config.json` and writes it to `.palantir/headers.config.json` in the build output. `osdk site deploy` uploads that file with the rest of your site, and Foundry applies the rules when serving site assets.

Run `npm run build` before `npx @osdk/cli site deploy`. The file is written under Vite's `build.outDir` (`dist` by default). Keep `site.directory` aligned with that directory.

Configuration discovery starts at Vite's project root and searches its parent directories. Missing configuration or `site.headers` produces no file. Invalid configuration fails the build.
