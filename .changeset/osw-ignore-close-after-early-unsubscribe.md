---
"@osdk/client": patch
---

Ignore `subscriptionClosed` and `refreshObjectSet` messages for an object set subscription that was unsubscribed before the server acknowledged it, instead of throwing "Expected subscription id".
