#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
cd "${SCRIPT_DIR}/.."

bash scripts/getDeclarativeIr.sh "$@"
pnpm --filter @osdk/maker generate-zod

if ! git diff --quiet -- packages/maker/src/generated; then
    mkdir -p .changeset
    printf '%s\n' \
        '---' \
        '"@osdk/maker": patch' \
        '---' \
        '' \
        'Update generated declarative resource types and Zod schemas from API Gateway.' \
        > .changeset/update-declarative-zod.md
fi
