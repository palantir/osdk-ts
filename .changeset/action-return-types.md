---
"@osdk/api": minor
"@osdk/client": minor
"@osdk/foundry-sdk-generator": patch
"@osdk/generator": minor
"@osdk/generator-converters": minor
---

Add types for function-backed action return values: `ActionMetadata.returnType` (an `ActionDataTypeDefinition`), the `ActionResult` namespace, `ActionReturnValue`, and a `ReturnValue` type parameter on `ActionEditResponse` and `ActionReturnTypeForOptions` (defaults keep existing types unchanged). The action metadata converter now fills in `returnType` and throws a `GeneratorError` for return types the OSDK cannot represent; the SDK generator's metadata resolver reports them as errors. Generated actions with a return type now export a `ReturnType` and type `applyAction` as `ActionReturnTypeForOptions<OP, ReturnType>`, and `@osdk/client` re-exports `ActionResult` and `ActionReturnValue` for the generated code.
