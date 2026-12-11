---
"@osdk/client": patch
---

Coalesce object set and link subscription changes made in the same tick into a single subscribe message, and skip sending when the subscribed set is unchanged.
