# MCPize OAuth MCP Proxy

This directory is an independently deployable MCPize HTTP server. It exposes
Streamable HTTP MCP at `/mcp` and proxies to an external HTTPS MCP endpoint.

The root `skeleton-mcp` server and the Apify proxy are not modified or started.

## Configuration

Set `UPSTREAM_MCP_URL` and `UPSTREAM_OAUTH_TOKEN` with
`mcpize secrets set`. The manifest declares both as required deployment
secrets; the URL is treated as secret configuration to keep all runtime
environment values in MCPize's supported secret store.

| Variable | Required | Description |
| --- | --- | --- |
| `UPSTREAM_MCP_URL` | Yes | Absolute HTTPS URL of the upstream MCP endpoint |
| `UPSTREAM_OAUTH_TOKEN` | Yes, secret | OAuth bearer token sent only upstream |
| `PORT` | No | MCPize-provided HTTP port; defaults to 8080 locally |
| `UPSTREAM_REQUEST_TIMEOUT_MS` | No | Upstream timeout; defaults to 30000 |
| `MCP_PROXY_MAX_REQUEST_BYTES` | No | Request body limit; defaults to 1048576 |
| `MCP_PROXY_MAX_RESPONSE_BYTES` | No | Buffered response limit; defaults to 10485760 |
| `FORWARD_MCPIZE_IDENTITY` | No | Forward trusted `X-MCPize-*` identity headers; defaults to false |

The caller's MCPize `Authorization` header is never forwarded. The proxy uses
the configured publisher OAuth token instead. Redirects are rejected so that
token cannot leave the configured upstream host.

## Endpoints

- `GET /health`: MCPize Cloud health check
- `POST /mcp`: Streamable HTTP MCP request
- `GET /mcp`: Server event stream/session request
- `DELETE /mcp`: Session termination

MCP session and protocol headers are preserved. Server-Sent Events are
streamed without buffering; other responses use the configured response limit.

## MCPize identity

MCPize supplies trusted headers such as `X-MCPize-User-ID`,
`X-MCPize-Server-ID`, and `X-MCPize-Subscription-ID`. They can be absent for
anonymous requests. By default the proxy does not forward them upstream.
Enable `FORWARD_MCPIZE_IDENTITY=true` only when the upstream explicitly needs
and safely handles MCPize user identity.

## Billing

MCPize's gateway owns caller authentication, subscriptions, usage, and
marketplace billing. The proxy does not call a payment API itself.

For x402 per-tool pricing, MCPize supports a `pricing` section in
`mcpize.yaml`. It requires:

- A real EIP-55 payout wallet address.
- `base` or `base-sepolia`.
- A stable list of tool names exactly matching upstream `tools/list`.
- A USDC price for each billable tool.

Because those values are deployment-specific, `mcpize.yaml` intentionally
ships without x402 pricing. Add the platform-approved tool catalog and payout
wallet after the upstream tool list is known. Do not invent a recipient wallet
or price. Marketplace subscription pricing can also be configured with
`mcpize publish --pricing`.

## Local validation

```bash
cd mcpize
npm ci
npm test
```

Run locally:

```bash
PORT=8080 \
UPSTREAM_MCP_URL=https://mcp.example.test/mcp \
UPSTREAM_OAUTH_TOKEN="$UPSTREAM_OAUTH_TOKEN" \
npm start
```

## Deploy

```bash
mcpize doctor
mcpize secrets set UPSTREAM_MCP_URL
mcpize secrets set UPSTREAM_OAUTH_TOKEN
mcpize deploy
```

Keep the listing private/unpublished until `/health`, MCP initialization,
tool listing, an OAuth-forwarded tool call, usage reporting, and any configured
pricing have been verified.
