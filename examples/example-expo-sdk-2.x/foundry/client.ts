import { type Client, createClient } from "@osdk/client";

import { getValidAuthToken } from "./Auth";
import { FOUNDRY_URL, ONTOLOGY_RID } from "./osdkConst";

/**
 * Initialize the client to interact with the Ontology and Platform SDKs
 */
export const client: Client = createClient(
    FOUNDRY_URL, 
    ONTOLOGY_RID, 
    getValidAuthToken,
);
