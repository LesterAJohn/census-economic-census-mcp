import assert from "node:assert/strict";
import test from "node:test";
import { TargetServiceClient } from "../src/services/targetService.js";

function createClient() {
  const secrets = new Map();
  const vaultService = {
    async getSecret(path) {
      const value = secrets.get(path);
      if (!value) {
        const error = new Error("not found");
        error.statusCode = 404;
        throw error;
      }
      return value;
    },
    async setSecret(path, value) { secrets.set(path, value); },
    async deleteSecret(path) { secrets.delete(path); }
  };
  const configStore = {
    defaultScope: { tenantId: "default", principalType: "user", principalId: "default" },
    normalizeScope(input = {}) {
      return {
        tenantId: input.tenantId ?? "default",
        principalType: input.accountId ? "account" : "user",
        principalId: input.accountId ?? input.userId ?? "default",
        userId: input.accountId ? undefined : input.userId ?? "default",
        accountId: input.accountId
      };
    }
  };
  return {
    secrets,
    client: new TargetServiceClient({
      baseUrl: "https://api.census.gov/data",
      timeoutMs: 1000,
      mcpServerName: "census-economic-census-mcp",
      vaultService,
      configStore
    })
  };
}

test("inventory contains documented Economic Census vintages and generated tools", () => {
  const { client } = createClient();
  const datasets = client.listDatasets();
  assert.equal(datasets.length, 174);
  assert.deepEqual([...new Set(datasets.map((entry) => entry.year))], [2002, 2007, 2012, 2017, 2022]);
  assert.ok(datasets.every((entry) => /^census_[0-9]+_[a-z0-9_]+_query$/.test(entry.toolName)));
});

test("credentials stay in Vault and metadata responses redact the key", async () => {
  const { client, secrets } = createClient();
  const result = await client.setCredential("abcdefghijklmnop", { tenantId: "tenant-a", userId: "user-a" });
  assert.equal(result.configured, true);
  assert.equal("apiKey" in result, false);
  assert.match(result.path, /tenants\/tenant-a\/users\/user-a\/credentials\/census\/api-key/);
  assert.equal([...secrets.values()][0].apiKey, "abcdefghijklmnop");
  assert.equal(JSON.stringify(result).includes("abcdefghijklmnop"), false);
});

test("dataset queries add the scoped API key without returning it", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  const { client } = createClient();
  await client.setCredential("abcdefghijklmnop", { tenantId: "tenant-a", userId: "user-a" });
  let requestedUrl;
  globalThis.fetch = async (url) => {
    requestedUrl = new URL(url);
    return new Response(JSON.stringify([["EMP"], ["10"]]), { status: 200, headers: { "content-type": "application/json" } });
  };
  const response = await client.queryDataset({
    year: 2022, datasetPath: "ecnbasic", get: "EMP",
    predicates: { for: "us:*" }, scope: { tenantId: "tenant-a", userId: "user-a" }
  });
  assert.equal(requestedUrl.searchParams.get("key"), "abcdefghijklmnop");
  assert.equal(response.path, "/data/2022/ecnbasic");
  assert.equal(JSON.stringify(response).includes("abcdefghijklmnop"), false);
});

test("adapter rejects unknown dataset paths and non-read methods", async () => {
  const { client } = createClient();
  await assert.rejects(
    () => client.queryDataset({ year: 2022, datasetPath: "invented_dataset" }),
    /committed Economic Census API inventory/
  );
  await assert.rejects(
    () => client.request({ method: "DELETE", path: "/2022/ecnbasic" }),
    /read-only GET/
  );
});
