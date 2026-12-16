import rawMetadata from "@osdk/e2e.generated.catchall/experimental/ontology-metadata";
import type { Ontologies } from "@osdk/foundry";
import {
  type IntegrationServer,
  type IntegrationClient,
  type SeedClient,
  createIntegrationServer,
} from "@osdk/integration-testing";
import {
  type OntologySeedOutput,
  type OntologySeedFunction,
  createOntologySeedWithMetadata,
} from "@osdk/seed-helpers";
import { test as baseTest, type TestAPI } from "vitest";

const metadata = rawMetadata as Ontologies.OntologyFullMetadata;
const filteredObjectTypes = new Set(["Person", "Todo", "Game", "Book"]);
const filteredInterfaceTypes = new Set(["LibraryItem"]);

const modifiedMetadata: Ontologies.OntologyFullMetadata = {
  ontology: metadata.ontology,
  objectTypes: Object.fromEntries(
    Object.entries(metadata.objectTypes).filter(([k]) =>
      filteredObjectTypes.has(k),
    ),
  ),
  actionTypes: {},
  actionTypesFullMetadata: {},
  interfaceTypes: Object.fromEntries(
    Object.entries(metadata.interfaceTypes).filter(([k]) =>
      filteredInterfaceTypes.has(k),
    ),
  ),
  queryTypes: {},
  valueTypes: {},
  sharedPropertyTypes: {},
};

export interface IntegrationFixtures {
  server: IntegrationServer;
  client: IntegrationClient;
  seed: SeedClient;
}

/**
 * This is a fixture that injects server, seed and client to the testing functions contexts.
 * We need to initialize the server and client before the tests can consume them, and this
 * fixture ensures that all of the dependencies are ready before we run the tests.
 */
export const test: TestAPI<IntegrationFixtures> =
  baseTest.extend<IntegrationFixtures>({
    server: [
      // eslint-disable-next-line no-empty-pattern
      async ({}, use) => {
        const server = await createIntegrationServer({
          metadata: modifiedMetadata,
        });
        // `stop()` runs even if `start()` throws, so a partially started server
        // never leaks its subprocess or its `.test-run-*` directory.
        try {
          await server.start();
          await use(server);
        } finally {
          await server.stop();
        }
      },
      { scope: "worker" },
    ],
    seed: [
      async ({ server }, use) => await use(await server.getSeedClient()),
      { scope: "worker" },
    ],
    client: [
      async ({ server }, use) => await use(await server.getClient()),
      { scope: "worker" },
    ],
  });

export const createSeed: <T>(fn: OntologySeedFunction<T>) => {
  output: OntologySeedOutput;
  context: T;
} = <T>(seed: OntologySeedFunction<T>) =>
  createOntologySeedWithMetadata(modifiedMetadata, seed);
