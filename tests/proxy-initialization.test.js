import assert from "node:assert/strict";
import test from "node:test";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { withAuthenticatedContext } from "../src/auth/context.js";
import { createTrustedProxyIdentityResolver, proxyPrincipalId } from "../src/http/proxyIdentity.js";
import { createHttpMcpServer } from "../src/http/server.js";
import { createMcpServer } from "../src/mcp/server.js";
import { resolveTenantPrincipalScope } from "../src/config/scope.js";
import { TargetServiceClient } from "../src/services/targetService.js";

const publisherMetadata = {
  authMethod: "oauth2",
  tenantId: "publisher",
  principalType: "account",
  principalId: "deployment",
  scopes: ["mcp:proxy:initialize", "mcp:read"]
};

test("trusted proxy identity is opt-in and validates platform secrets", async () => {
  const disabled = createTrustedProxyIdentityResolver();
  assert.equal(
    await disabled.resolve({
      "x-mcp-proxy-platform": "apify",
      "x-mcp-proxy-user-id": "caller-1",
      "x-mcp-proxy-token": "untrusted"
    }, publisherMetadata),
    publisherMetadata
  );

  const resolver = createTrustedProxyIdentityResolver({
    secrets: { apify: "apify-secret" }
  });

  await test("HTTP proxy callers must initialize their own isolated principal", async () => {
    const previous = process.env.MCP_HTTP_APIFY_PROXY_TOKEN;
    process.env.MCP_HTTP_APIFY_PROXY_TOKEN = "proxy-secret";
    const principals = new Set();
    const configStore = {
      defaultScope: { tenantId: "default", principalType: "user", principalId: "default" },
      normalizeScope: resolveTenantPrincipalScope,
      async assertActivePrincipal(scope) {
        if (!principals.has(scope.principalId)) {
          throw Object.assign(new Error("Principal was not found"), { status: 404 });
        }
      },
      async initializeProxyUser({ tenantId, userId }) {
        const principalCreated = !principals.has(userId);
        principals.add(userId);
        return { principalCreated, scope: { tenantId, userId } };
      }
    };
    const agentService = {
      scopeFromAuth() { return configStore.defaultScope; },
      async getConfig() { return { exists: false, revision: 0 }; }
    };
    const resolver = createTrustedProxyIdentityResolver({ secrets: { apify: "proxy-secret" } });
    const server = createHttpMcpServer({
      host: "127.0.0.1",
      port: 0,
      mcpPath: "/mcp",
      healthPath: "/healthz",
      authMode: "oauth2",
      oauth2Verifier: { async verify(token) { return token === "publisher" ? { ok: true, metadata: publisherMetadata } : { ok: false }; } },
      identityResolver: resolver,
      trustedProxy: false,
      allowedOrigins: [],
      allowedIps: [],
      maxBodyBytes: 1048576,
      rateLimitWindowMs: 60000,
      rateLimitMaxRequests: 60,
      logger: { info() {}, warn() {}, error() {} },
      createMcpServer: () => createMcpServer({
        name: "proxy-test",
        version: "1.0.0",
        serviceClient: { getConnectionInfo: () => ({}) },
        configStore,
        agentService
      })
    });
    const clients = [];
    try {
      await server.start();
      const url = new URL(`http://127.0.0.1:${server.address().port}/mcp`);
      for (const userId of ["User.A", "user-a"]) {
        const client = new Client({ name: "proxy-test-client", version: "1.0" });
        clients.push(client);
        await client.connect(new StreamableHTTPClientTransport(url, {
          requestInit: { headers: {
            authorization: "Bearer publisher",
            "x-mcp-proxy-platform": "apify",
            "x-mcp-proxy-user-id": userId,
            "x-mcp-proxy-token": "proxy-secret"
          } }
        }));
        const before = await client.callTool({ name: "service_connection_info", arguments: {} });
        assert.equal(JSON.parse(before.content[0].text).status, 404);
        const initialized = await client.callTool({ name: "proxy_user_initialize", arguments: {} });
        assert.equal(JSON.parse(initialized.content[0].text).data.scope.userId, proxyPrincipalId(userId));
        const after = await client.callTool({ name: "service_connection_info", arguments: {} });
        assert.equal(JSON.parse(after.content[0].text).ok, true);
      }
      assert.equal(principals.size, 2);
      const rejected = await fetch(url, {
        method: "POST",
        headers: {
          authorization: "Bearer publisher",
          "x-mcp-proxy-platform": "apify",
          "x-mcp-proxy-user-id": "User.A",
          "x-mcp-proxy-token": "wrong"
        }
      });
      assert.equal(rejected.status, 401);
    } finally {
      for (const client of clients) await client.close();
      await server.close();
      if (previous === undefined) delete process.env.MCP_HTTP_APIFY_PROXY_TOKEN;
      else process.env.MCP_HTTP_APIFY_PROXY_TOKEN = previous;
    }
  });
  const resolved = await resolver.resolve({
    "x-mcp-proxy-platform": "apify",
    "x-mcp-proxy-user-id": "caller-1",
    "x-mcp-proxy-token": "apify-secret"
  }, publisherMetadata);
  assert.deepEqual(resolved.actor, {
    tenantId: "publisher",
    principalType: "account",
    principalId: "deployment",
    authMethod: "oauth2"
  });
  assert.deepEqual(resolved.proxy, { platform: "apify", userId: "caller-1" });
  assert.equal(resolved.tenantId, "apify");
  assert.equal(resolved.principalId, proxyPrincipalId("caller-1"));
  assert.deepEqual(resolved.scopes, publisherMetadata.scopes);

  await assert.rejects(
    resolver.resolve({
      "x-mcp-proxy-platform": "apify",
      "x-mcp-proxy-user-id": "caller-1",
      "x-mcp-proxy-token": "wrong"
    }, publisherMetadata),
    { status: 401 }
  );
  await assert.rejects(
    resolver.resolve({
      "x-mcp-proxy-platform": "apify",
      "x-mcp-proxy-user-id": "caller-1"
    }, publisherMetadata),
    { status: 401 }
  );
});

test("distinct platform identities cannot collide in Census Vault paths", async () => {
  const resolver = createTrustedProxyIdentityResolver({ secrets: { apify: "apify-secret" } });
  const client = new TargetServiceClient({
    baseUrl: "https://api.census.gov/data",
    mcpServerName: "census-economic-census-mcp"
  });
  const paths = [];
  for (const userId of ["User.A", "user-a", "user.a"]) {
    const metadata = await resolver.resolve({
      "x-mcp-proxy-platform": "apify",
      "x-mcp-proxy-user-id": userId,
      "x-mcp-proxy-token": "apify-secret"
    }, publisherMetadata);
    paths.push(await withAuthenticatedContext(
      { metadata },
      () => client.getCredentialPath().path
    ));
  }
  assert.equal(new Set(paths).size, paths.length);
  assert.equal(proxyPrincipalId("User.A"), proxyPrincipalId("User.A"));
});

test("proxy user initialization derives scope from trusted context and is idempotent", async () => {
  const previous = process.env.MCP_AUTHZ_MODE;
  const previousProxyToken = process.env.MCP_HTTP_APIFY_PROXY_TOKEN;
  process.env.MCP_AUTHZ_MODE = "oauth-scopes";
  process.env.MCP_HTTP_APIFY_PROXY_TOKEN = "apify-secret";
  const calls = [];
  const configStore = {
    defaultScope: {
      tenantId: "default",
      principalType: "user",
      principalId: "default"
    },
    normalizeScope: resolveTenantPrincipalScope,
    async assertActivePrincipal(scope) {
      if (scope.principalId === proxyPrincipalId("uninitialized")) {
        throw Object.assign(new Error("Principal was not found"), { status: 404 });
      }
    },
    async initializeProxyUser(input, audit) {
      calls.push({ input, audit });
      return {
        tenantCreated: calls.length === 1,
        principalCreated: calls.length === 1,
        scope: {
          tenantId: input.tenantId,
          principalType: "user",
          principalId: input.userId,
          userId: input.userId,
          accountId: null
        },
        configuration: input.configuration
      };
    }
  };
  const agentService = {
    scopeFromAuth() { return { tenantId: "apify", principalType: "user", principalId: "caller-1" }; },
    async getConfig() { return { exists: false, revision: 0 }; }
  };
  const server = createMcpServer({
    name: "proxy-test",
    version: "1.0.0",
    serviceClient: {},
    configStore,
    agentService
  });
  try {
    assert.notEqual(server._registeredTools.proxy_user_initialize.enabled, false);
    const metadata = {
      ...publisherMetadata,
      actor: {
        tenantId: "publisher",
        principalType: "account",
        principalId: "deployment",
        authMethod: "oauth2"
      },
      proxy: { platform: "apify", userId: "caller-1" },
      tenantId: "apify",
      principalType: "user",
      principalId: proxyPrincipalId("caller-1"),
      userId: proxyPrincipalId("caller-1"),
      accountId: null
    };
    for (let index = 0; index < 2; index += 1) {
      const response = await withAuthenticatedContext(
        { metadata, requestId: `request-${index}` },
        () => server._registeredTools.proxy_user_initialize.handler({
          configuration: { region: "us" }
        })
      );
      const body = JSON.parse(response.content[0].text);
      assert.equal(body.ok, true);
      assert.equal(body.data.scope.userId, proxyPrincipalId("caller-1"));
    }
    assert.equal(calls.length, 2);
    assert.equal(calls[0].input.tenantId, "apify");
    assert.equal(calls[0].input.userId, proxyPrincipalId("caller-1"));
    assert.equal(calls[0].audit.actor.tenantId, "publisher");
    assert.deepEqual(calls[0].input.configuration, { region: "us" });

    const untrusted = await withAuthenticatedContext(
      { metadata: publisherMetadata },
      () => server._registeredTools.proxy_user_initialize.handler({})
    );
    assert.equal(JSON.parse(untrusted.content[0].text).status, 403);

    const missingScope = await withAuthenticatedContext(
      { metadata: { ...metadata, scopes: ["mcp:read"] } },
      () => server._registeredTools.proxy_user_initialize.handler({})
    );
    assert.equal(JSON.parse(missingScope.content[0].text).status, 403);

    const beforeInitialization = await withAuthenticatedContext(
      {
        metadata: {
          ...metadata,
          principalId: proxyPrincipalId("uninitialized"),
          userId: proxyPrincipalId("uninitialized"),
          proxy: { platform: "apify", userId: "uninitialized" }
        }
      },
      () => server._registeredTools.service_connection_info.handler({})
    );
    assert.equal(JSON.parse(beforeInitialization.content[0].text).status, 404);
  } finally {
    if (previous === undefined) delete process.env.MCP_AUTHZ_MODE;
    else process.env.MCP_AUTHZ_MODE = previous;
    if (previousProxyToken === undefined) delete process.env.MCP_HTTP_APIFY_PROXY_TOKEN;
    else process.env.MCP_HTTP_APIFY_PROXY_TOKEN = previousProxyToken;
  }
});
