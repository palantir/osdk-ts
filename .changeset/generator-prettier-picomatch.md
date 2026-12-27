---
"@osdk/generator": patch
"@osdk/cli": patch
---

Update prettier to 3.10.3 so the CLI bundles picomatch 2.3.2 instead of 2.3.1. Some lines in generated SDK code wrap differently.
