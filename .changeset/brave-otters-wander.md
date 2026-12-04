---
"@osdk/react": minor
"@osdk/react-components": minor
---

Add `pageSize`, `hasMore` and `fetchMore` to `useMarkings` and `useMarkingCategories`; `CbacPicker` and `CbacPickerDialog` load CBAC markings and categories 5 pages at a time, with a new `pageSize` prop on `CbacPicker` (new `BaseCbacPicker` props `hasMoreMarkings`, `hasMoreCategories`, `isLoadingMore`, `onLoadMore`)
