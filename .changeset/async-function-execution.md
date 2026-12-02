---
"@osdk/api": minor
"@osdk/client": minor
"@osdk/react-components": patch
"@osdk/unit-testing": minor
---

Add `client(query).experimental_executeFunctionAsync(params)` for async query execution. The returned handle provides `experimental_getResult()` and `experimental_cancel()`.

In Superrepo development, async execution uses the platform API. Use `executeFunction` to run unpublished local edits.
