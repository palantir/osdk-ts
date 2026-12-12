---
"@osdk/api": patch
"@osdk/client": patch
"@osdk/faux": patch
---

Accept geotime-series properties directly as action parameters and expose `getGeotimeSeriesReference()` to retrieve their references. The asynchronous getter reuses references from fetched objects and loads them on demand for properties received through subscriptions.
