import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { getAuthenticatedContext } from "../auth/context.js";
import { normalizePrincipalIdForPath, normalizeTenantIdForPath, resolveTenantPrincipalScope } from "../config/scope.js";

const DEFAULT_TIMEOUT_MS = 15000;
const INVENTORY_PATH = fileURLToPath(new URL("../../inventory/census-api-inventory.json", import.meta.url));
const inventory = JSON.parse(readFileSync(INVENTORY_PATH, "utf8"));
const datasetById = new Map(inventory.operations.map((entry) => [entry.id, entry]));

function parseResponseBody(contentType, text) {
  if (!text) return null;
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

export class TargetServiceClient {
  constructor({
    baseUrl,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    mcpServerName = "census-economic-census-mcp",
    vaultService,
    configStore
  }) {
    this.baseUrl = String(baseUrl ?? "https://api.census.gov/data").replace(/\/+$/, "");
    this.baseOrigin = new URL(this.baseUrl).origin;
    this.timeoutMs = Number(timeoutMs) > 0 ? Number(timeoutMs) : DEFAULT_TIMEOUT_MS;
    this.mcpServerName = mcpServerName;
    this.vaultService = vaultService;
    this.configStore = configStore;
  }

  getConnectionInfo() {
    return {
      baseUrl: this.baseUrl,
      timeoutMs: this.timeoutMs,
      authMode: "vault-api-key",
      credentialStorage: "Vault",
      inventoryCount: inventory.operations.length,
      supportedYears: inventory.summary.years
    };
  }

  listDatasets() {
    return inventory.operations.map((entry) => ({
      ...entry,
      metadata: { ...entry.metadata }
    }));
  }

  listKnownEndpoints() {
    return inventory.operations.map((entry) => ({
      method: entry.method,
      path: entry.path,
      description: entry.title,
      tool: entry.toolName
    }));
  }

  resolveScope(input = {}) {
    const auth = getAuthenticatedContext()?.metadata;
    const defaults = this.configStore?.defaultScope ?? {
      tenantId: "default",
      principalType: "user",
      principalId: "default"
    };
    if (auth) {
      const authenticated = resolveTenantPrincipalScope({
        tenantId: auth.tenantId,
        userId: auth.principalType === "account" ? undefined : auth.principalId ?? auth.userId,
        accountId: auth.principalType === "account" ? auth.principalId ?? auth.accountId : undefined
      }, {
        defaultTenantId: defaults.tenantId,
        defaultPrincipalType: defaults.principalType,
        defaultPrincipalId: defaults.principalId
      });
      if (input.tenantId !== undefined || input.userId !== undefined || input.accountId !== undefined) {
        const requested = this.configStore?.normalizeScope(input) ?? resolveTenantPrincipalScope(input);
        if (
          requested.tenantId !== authenticated.tenantId ||
          requested.principalType !== authenticated.principalType ||
          requested.principalId !== authenticated.principalId
        ) {
          throw Object.assign(new Error("Census credential scope must match the authenticated principal"), { status: 403 });
        }
      }
      return authenticated;
    }
    return this.configStore?.normalizeScope(input) ?? resolveTenantPrincipalScope(input);
  }

  getCredentialPath(scopeInput = {}) {
    const scope = this.resolveScope(scopeInput);
    const principalSegment = scope.principalType === "account" ? "accounts" : "users";
    return {
      scope,
      path: `${this.mcpServerName}/tenants/${normalizeTenantIdForPath(scope.tenantId)}/${principalSegment}/${normalizePrincipalIdForPath(scope.principalId)}/credentials/census/api-key`
    };
  }

  async setCredential(apiKey, scopeInput = {}) {
    if (!this.vaultService) throw new Error("Vault service is required for Census API credentials");
    const { scope, path } = this.getCredentialPath(scopeInput);
    const key = String(apiKey).trim();
    if (!/^[A-Za-z0-9_-]{12,256}$/.test(key)) {
      throw Object.assign(new Error("Census API key has an invalid format"), { status: 400 });
    }
    await this.vaultService.setSecret(path, {
      apiKey: key,
      provider: "us-census",
      tenantId: scope.tenantId,
      principalType: scope.principalType,
      principalId: scope.principalId,
      rotatedAt: new Date().toISOString()
    });
    return this.getCredentialInfo(scopeInput);
  }

  async deleteCredential(scopeInput = {}) {
    if (!this.vaultService) throw new Error("Vault service is required for Census API credentials");
    const { path, scope } = this.getCredentialPath(scopeInput);
    await this.vaultService.deleteSecret(path);
    return {
      configured: false,
      path,
      tenantId: scope.tenantId,
      principalType: scope.principalType,
      principalId: scope.principalId
    };
  }

  async getCredentialInfo(scopeInput = {}) {
    const { path, scope } = this.getCredentialPath(scopeInput);
    const secret = await this.vaultService?.getSecret(path).catch((error) => {
      if (Number(error?.statusCode ?? error?.response?.statusCode) === 404) return null;
      throw error;
    });
    const apiKey = String(secret?.apiKey ?? "");
    return {
      configured: Boolean(apiKey),
      path,
      tenantId: scope.tenantId,
      principalType: scope.principalType,
      principalId: scope.principalId,
      fingerprint: apiKey ? createHash("sha256").update(apiKey).digest("hex").slice(0, 12) : null,
      rotatedAt: secret?.rotatedAt ?? null
    };
  }

  async resolveCredential(scopeInput = {}) {
    if (!this.vaultService) throw new Error("Vault service is required for Census API credentials");
    const { path } = this.getCredentialPath(scopeInput);
    const secret = await this.vaultService.getSecret(path).catch((error) => {
      if (Number(error?.statusCode ?? error?.response?.statusCode) === 404) return null;
      throw error;
    });
    const key = String(secret?.apiKey ?? "").trim();
    if (!key) {
      throw Object.assign(
        new Error("No Census API key is configured for this tenant/principal; use census_credential_set."),
        { status: 424 }
      );
    }
    return key;
  }

  async fetchUrl(url, { includeCredential = false, scope } = {}) {
    const target = new URL(url);
    if (target.origin !== this.baseOrigin) {
      throw Object.assign(new Error("Census request is outside the configured official Census API origin"), { status: 400 });
    }
    if (includeCredential) target.searchParams.set("key", await this.resolveCredential(scope));
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(target, {
        method: "GET",
        headers: { Accept: "application/json", "User-Agent": "census-economic-census-mcp/0.1" },
        signal: controller.signal
      });
      const text = await response.text();
      const contentType = String(response.headers.get("content-type") ?? "");
      const parsed = parseResponseBody(contentType, text);
      if (!response.ok) {
        const error = new Error(`Census API request failed: ${target.pathname} -> ${response.status}`);
        error.status = response.status;
        error.response = parsed;
        throw error;
      }
      return {
        method: "GET",
        path: target.pathname,
        status: response.status,
        contentType,
        data: parsed
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  getDataset(year, datasetPath) {
    const entry = datasetById.get(`${String(year)}:${String(datasetPath)}`);
    if (!entry) throw Object.assign(new Error("Dataset is not in the committed Economic Census API inventory"), { status: 404 });
    return entry;
  }

  async queryDataset({ year, datasetPath, get, predicates = {}, query = {}, scope }) {
    const dataset = this.getDataset(year, datasetPath);
    const url = new URL(dataset.endpoint);
    if (get !== undefined) url.searchParams.set("get", Array.isArray(get) ? get.join(",") : String(get));
    for (const [name, value] of Object.entries({ ...query, ...predicates })) {
      if (value !== undefined && value !== null) url.searchParams.set(name, String(value));
    }
    return this.fetchUrl(url, { includeCredential: true, scope });
  }

  async getMetadata({ year, datasetPath, kind }) {
    const dataset = this.getDataset(year, datasetPath);
    const url = dataset.metadata[kind];
    if (!url) throw Object.assign(new Error(`Official ${kind} metadata is unavailable for this dataset`), { status: 404 });
    return this.fetchUrl(url);
  }

  async request({ method = "GET", path = "/", query, scope }) {
    if (String(method).toUpperCase() !== "GET") {
      throw Object.assign(new Error("Census API integration only supports read-only GET operations"), { status: 405 });
    }
    const operation = inventory.operations.find((entry) => entry.path === path);
    if (!operation) {
      throw Object.assign(new Error("Path is not in the committed official Economic Census dataset inventory"), { status: 404 });
    }
    return this.queryDataset({
      year: operation.year,
      datasetPath: operation.datasetPath,
      query,
      scope
    });
  }

  async healthCheck() {
    return this.fetchUrl(`${this.baseOrigin}/data.json`);
  }
}
