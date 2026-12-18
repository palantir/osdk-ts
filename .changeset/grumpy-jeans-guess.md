---
"@osdk/aliases": minor
---

Add experimental `Aliases.dataset()` support for resolving dataset identifiers in custom widgets and websites.

Browsers now resolve `/resources.json` against `document.baseURI`, so custom widgets load it from their dev server in developer mode. Pages without a `<base>` element, or with a same-origin one, are unaffected.
