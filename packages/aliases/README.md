# `@osdk/aliases`

This package resolves aliases for websites and custom widgets. Its browser API is experimental.

## Install

```sh
npm install @osdk/aliases
```

## Configure a website alias

Include `resources.json` at the root of your built website so it is available at `/resources.json`. In Vite apps, place it in `public/resources.json`; Vite copies it there when building.

```json
{
  "aliases": {
    "custom": {
      "welcomeMessage": {
        "value": "Welcome to our application!",
        "description": "Message shown on the welcome page",
        "required": false
      }
    }
  }
}
```

Each key under `aliases.custom` is a name your code can request, and each `value` must be a string:

- `value` is the default string value.
- `description` is optional help text shown with the Marketplace input.
- `required` is a boolean that defaults to `false`. Set it to `true` to make the input mandatory.

When packaging a website hosted through Developer Console in Foundry Marketplace, its custom aliases appear as configurable inputs. Installers can override values; optional inputs left unspecified use the defaults from `resources.json`.

## Read an alias

```ts
import { Aliases } from "@osdk/aliases/experimental";

const welcomeMessage = await Aliases.custom("welcomeMessage");
```

Alias values are public because they are served with the website. Do not put secrets in them.

## Dataset aliases

For apps and custom widgets, declare datasets under `resources.datasets` in `public/resources.json`:

```json
{
  "version": 1,
  "resources": {
    "datasets": [
      {
        "identifier": { "rid": "ri.foundry.main.dataset.0" },
        "alias": "datasetAlias"
      }
    ]
  }
}
```

Read a dataset's RID by alias:

```ts
import { Aliases } from "@osdk/aliases/experimental";

const { rid } = await Aliases.dataset("datasetAlias");
```

`Aliases.dataset()` returns `Promise<Dataset>` with a `rid: string` field. Missing aliases reject the promise.
