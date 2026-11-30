# Glossary

- **Endpoint**: one path of the Amazon Data API, such as `product-details`. Each client method requests exactly one endpoint.
- **Endpoint catalogue**: `ENDPOINTS` in `packages/client/src/endpoints.ts`. One entry per client method, holding the endpoint path, the input schema and any fixed query values. The client takes its parameter types from it and the MCP server takes its tool input schemas from it.
- **Marketplace**: one Amazon site, named by an ISO country code (`Country`). `GB` is amazon.co.uk.
- **Tool**: an MCP tool in `packages/mcp`. Each tool calls one client method. `scrapeUrl` and `productDetailsBatch` are client-only and have no tool.
- **Envelope**: the `{ data, meta }` wrapper around every successful response.
- **Refinements**: the filter values a search, category or deals response returns. They go back into a later call as `filters`, `department` or `brand`.
