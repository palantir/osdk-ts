---
"@osdk/create-app.react.beta.common": patch
"@osdk/create-app.template.expo.v2": patch
"@osdk/create-app.template.react-public.beta": patch
"@osdk/create-app.template.react.beta": patch
"@osdk/create-app.template.react": patch
"@osdk/create-app.template.tutorial-todo-aip-app.beta": patch
"@osdk/create-app.template.tutorial-todo-aip-app": patch
"@osdk/create-app.template.tutorial-todo-app.beta": patch
"@osdk/create-app.template.tutorial-todo-app": patch
"@osdk/create-app.template.typescript-library.beta": patch
"@osdk/create-widget.template.react.v2": patch
---

Scaffolded projects now use TypeScript 7 (Expo and Vue stay on TypeScript 6), oxlint 1.97, oxfmt 0.82 and oxlint-tsgolint 7. The tutorial, widget and Expo templates no longer set state inside effects, so they pass the new React lint rules. The `lint` script is now plain `oxlint`, with `maxWarnings` and `reportUnusedDisableDirectives` set in `.oxlintrc.json`.
