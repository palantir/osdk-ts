---
"@osdk/client": patch
---

fetchOne and fetchOneWithErrors send loadObjects in parallel with the object metadata request, using the primary key api name from the generated object type definition, and load again if the metadata has a different primary key api name
