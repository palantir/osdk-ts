---
"@osdk/client": patch
"@osdk/faux": patch
---

fetchOne and fetchOneWithErrors filter on the primary key property selector, so loadObjects no longer waits for the object metadata. The faux server supports eq filters on the primary key property.
