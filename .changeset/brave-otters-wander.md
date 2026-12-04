---
"@osdk/faux": patch
"@osdk/react": minor
"@osdk/react-components": minor
---

Page the faux admin markings and marking categories endpoints by `pageSize` and `pageToken`; add `pageSize`, `hasMore` and `fetchMore` to `useMarkings` and `useMarkingCategories`; `CbacPicker` and `CbacPickerDialog` load CBAC markings and categories 5 pages at a time (new `BaseCbacPicker` props `hasMoreMarkings`, `hasMoreCategories`, `isLoadingMore`, `onLoadMore`)
