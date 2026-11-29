import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const years = ["2002", "2007", "2012", "2017", "2022"];
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDirectory = join(root, "inventory", "sources");
const outputJson = join(root, "inventory", "census-api-inventory.json");
const outputMarkdown = join(root, "inventory", "COVERAGE.md");

function slug(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function distributionUrl(dataset) {
  return dataset.distribution?.find((item) => item.format === "API")?.accessURL
    ?? dataset.distribution?.[0]?.accessURL
    ?? `https://api.census.gov/data/${dataset.c_vintage}/${dataset.c_dataset.join("/")}`;
}

function isEconomicCensusDataset(dataset) {
  const path = Array.isArray(dataset.c_dataset) ? dataset.c_dataset.join("/") : "";
  return dataset.c_isAvailable === true && /^(ecn|ewks)/.test(path);
}

async function buildInventory() {
  const operations = [];
  for (const year of years) {
    const source = join(sourceDirectory, `census-${year}.json`);
    const catalog = JSON.parse(await readFile(source, "utf8"));
    const selected = catalog.dataset
      .filter(isEconomicCensusDataset)
      .sort((left, right) => left.c_dataset.join("/").localeCompare(right.c_dataset.join("/")));

    for (const dataset of selected) {
      const datasetPath = dataset.c_dataset.join("/");
      const id = `${year}:${datasetPath}`;
      const apiPath = distributionUrl(dataset).replace("http://", "https://");
      operations.push({
        id,
        operationId: `get-${year}-${slug(datasetPath)}`,
        year: Number(year),
        datasetPath,
        method: "GET",
        path: `/${year}/${datasetPath}`,
        endpoint: apiPath,
        toolName: `census_${year}_${slug(datasetPath)}_query`,
        title: dataset.title ?? "",
        description: dataset.description ?? "",
        classification: "read-only",
        permissions: ["public Census API data; API key query parameter required"],
        available: true,
        implementationStatus: "implemented",
        metadata: {
          variables: dataset.c_variablesLink?.replace("http://", "https://") ?? null,
          geography: dataset.c_geographyLink?.replace("http://", "https://") ?? null,
          groups: dataset.c_groupsLink?.replace("http://", "https://") ?? null,
          examples: dataset.c_examplesLink?.replace("http://", "https://") ?? null,
          tags: dataset.c_tagsLink?.replace("http://", "https://") ?? null
        },
        testMapping: "tests/census-service.test.js"
      });
    }
  }

  return {
    schemaVersion: 1,
    service: "U.S. Census Bureau Economic Census API",
    generatedAt: "2026-11-29T00:00:00.000Z",
    selectionPolicy:
      "Available catalog datasets whose official c_dataset path starts with ecn or ewks for Economic Census vintages 2002, 2007, 2012, 2017, and 2022.",
    uncertainty:
      "Dataset fields, predicates, and responses are not inferred here; each query is validated against the selected official dataset metadata at runtime.",
    provenance: years.map((year) => ({
      year: Number(year),
      source: `https://api.census.gov/data/${year}.json`,
      snapshot: `inventory/sources/census-${year}.json`
    })),
    summary: {
      years: years.map(Number),
      operationCount: operations.length,
      implementedCount: operations.length,
      coveragePercent: operations.length ? 100 : 0,
      excluded: []
    },
    operations
  };
}

function renderMarkdown(inventory) {
  const byYear = new Map();
  for (const operation of inventory.operations) {
    const values = byYear.get(operation.year) ?? [];
    values.push(operation);
    byYear.set(operation.year, values);
  }
  const lines = [
    "# Economic Census API Coverage",
    "",
    `Official catalog snapshots cover ${inventory.summary.years.join(", ")}.`,
    `${inventory.summary.implementedCount}/${inventory.summary.operationCount} selected callable GET datasets are implemented (${inventory.summary.coveragePercent}%).`,
    "",
    "## Provenance",
    "",
    ...inventory.provenance.map((item) => `- ${item.year}: [official catalog](${item.source}); committed snapshot: \`${item.snapshot}\``),
    "",
    inventory.uncertainty,
    "",
    "## Tool Mapping",
    "",
    "| Year | Dataset | Method / path | MCP tool | Status |",
    "| --- | --- | --- | --- | --- |"
  ];
  for (const year of inventory.summary.years) {
    for (const operation of byYear.get(year) ?? []) {
      lines.push(
        `| ${year} | ${operation.datasetPath} | \`${operation.method} ${operation.path}\` | \`${operation.toolName}\` | implemented |`
      );
    }
  }
  lines.push("", "## Additional Read-Only Tools", "",
    "- `census_list_datasets`: list the same official, committed inventory.",
    "- `census_dataset_variables`, `census_dataset_geography`, `census_dataset_groups`, and `census_dataset_examples`: fetch official metadata for an inventoried dataset.",
    "- `census_query_dataset`: query an inventoried dataset by year/path without using a generated convenience name.",
    "",
    "No omitted callable dataset was invented. Dataset-specific variables and geographies are resolved from each catalog record's official metadata URLs."
  );
  return `${lines.join("\n")}\n`;
}

async function main() {
  const inventory = await buildInventory();
  const json = `${JSON.stringify(inventory, null, 2)}\n`;
  const markdown = renderMarkdown(inventory);
  const check = process.argv.includes("--check");
  const pairs = [
    [outputJson, json],
    [outputMarkdown, markdown]
  ];
  await mkdir(join(root, "inventory"), { recursive: true });
  for (const [path, expected] of pairs) {
    if (check) {
      const actual = await readFile(path, "utf8").catch(() => "");
      if (actual !== expected) {
        throw new Error(`Inventory output is stale: ${path}. Run npm run inventory:generate.`);
      }
    } else {
      await writeFile(path, expected);
    }
  }
  console.log(
    `${check ? "Inventory valid" : "Inventory generated"}: ${inventory.summary.operationCount} datasets`
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
