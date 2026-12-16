---
"@osdk/maker": patch
"@osdk/maker-import": patch
---

Infer range allowed values for custom decimal parameters and preserve decimal bounds in derived action parameters. Default omitted local decimal bounds to precision 5 and scale 2. Require complete bounds on decimal shared property types used to back object properties, and use the shared property's type instead of the object's authored type. Preserve supplied decimal precision and scale in imported property types.
