# Roundtrip coverage

Checks `export(import(omsRead)) ≈ omsRead`. Attach must reject mismatches before
writing files; this module does not implement attach.

Declare coverage against OMS schema types to catch new fields at compile time:

```ts
const coverage = Coverage.object<Read, Block>({
  name: Coverage.compare,
  version: Coverage.ignore("Server-owned version"),
  enabled: Coverage.compareWith((read, block) => read === (block ?? false)),
});

const mismatches = compareRoundtrip(read, block, coverage);
```

`Block` defaults to `Read`. Every field on either type needs a policy, even optional
fields.

## Policies

- `compare`: scalar equality.
- `object`, `array`, `mapValues`, `enumValues`: exhaustive structural coverage.
  Conjure unions need both the `type` enum and each variant's payload field.
- `ignore(reason)`: skip a subtree, including missing or extra values.
- `notHandled(reason)`: reject any non-null value, including `false`, `0`, and empty
  collections. Apply to elements or map values to allow empty collections.
- `compareWith(predicate)`: custom equality; owns the entire subtree's coverage.
- `lazy(() => coverage)`: recursive coverage.

Type or optionality differences need explicit handling. Arrays are ordered; use
`compareWith` for sets. Missing equals `undefined`, not `null`. Unknown runtime
fields and enum values fail even when equal.
