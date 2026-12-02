import { setupServer } from "msw/node";

import { backendApiSearchHandler } from "./api/backendApiHandlers";
import { taxonomyHandler } from "./api/taxonomyHandlers";

// This configures a request mocking server with the given request handlers.
export const server = setupServer(taxonomyHandler(), ...backendApiSearchHandler);
