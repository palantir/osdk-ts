---
"@osdk/create-app.template.expo.v2": patch
"@osdk/create-app.template.react": patch
"@osdk/create-app.template.react-public.beta": patch
"@osdk/create-app.template.react.beta": patch
"@osdk/create-app.template.tutorial-todo-aip-app": patch
"@osdk/create-app.template.tutorial-todo-aip-app.beta": patch
"@osdk/create-app.template.tutorial-todo-app": patch
"@osdk/create-app.template.tutorial-todo-app.beta": patch
"@osdk/create-app.template.typescript-library.beta": patch
"@osdk/create-widget.template.react.v2": patch
---

Every oxlint template now has the same `lint:fix` (`oxlint --fix`) and `fix` (`oxlint --fix && oxfmt`) scripts. `typecheck` (`tsc --noEmit`) moves from the React 2.x templates to Expo, the only template whose `build` doesn't typecheck. The typescript-library template drops `test:watch`.
