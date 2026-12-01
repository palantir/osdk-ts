---
"@osdk/client": patch
---

Share consistency keys across handles for the same agent session within a client, so a state read through one handle uses the key returned by a read or event sent through another.
