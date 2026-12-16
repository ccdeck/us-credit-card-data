#!/usr/bin/env node
// Syncs the six public research CSV datasets from https://ccdeck.com/data/
// into data/ and updates MANIFEST.json with row counts and SHA-256 checksums.
// Usage:
//   node scripts/sync.mjs          Fetch live CSVs, validate, and update local files
//   node scripts/sync.mjs --check  Validate local data/*.csv and MANIFEST.json offline

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, "data");
const MANIFEST_PATH = path.join(ROOT, "MANIFEST.json");

export const DATASETS = [
  {
    file: "airport-lounge-and-tsa-precheck-credits.csv",
    sourceUrl: "https://ccdeck.com/data/airport-lounge-and-tsa-precheck-credits.csv",
    guideUrl: "https://ccdeck.com/guides/credit-card-airport-lounge-and-tsa-precheck-credits/",
    expectedHeader:
      "dataset_section,slug,card_name,issuer,card_type,annual_fee_usd,networks_or_credit_title,credit_amount_usd,visit_limits,includes_nexus,includes_clear,policy_or_terms_summary,ccdeck_url",
    minRows: 30,
  },
  {
    file: "authorized-user-reporting-by-bank.csv",
    sourceUrl: "https://ccdeck.com/data/authorized-user-reporting-by-bank.csv",
    guideUrl: "https://ccdeck.com/guides/authorized-user-credit-reporting-by-bank/",
    expectedHeader:
      "issuer_slug,issuer_name,cards_tracked,policy_code,policy_label,free_au_cards,paid_au_examples,policy_notes,ccdeck_issuer_url,source_url",
    minRows: 15,
  },
  {
    file: "elevated-credit-card-welcome-offers.csv",
    sourceUrl: "https://ccdeck.com/data/elevated-credit-card-welcome-offers.csv",
    guideUrl: "https://ccdeck.com/guides/elevated-credit-card-welcome-offers/",
    expectedHeader:
      "slug,card_name,issuer,segment,annual_fee_usd,annual_fee_waived_first_year,bonus_amount,bonus_currency,spend_requirement_usd,window_months,estimated_bonus_value_usd,first_year_net_usd,offer_notes,ccdeck_url,issuer_product_url",
    minRows: 10,
  },
  {
    file: "eligibility-and-prequalification-by-bank.csv",
    sourceUrl: "https://ccdeck.com/data/eligibility-and-prequalification-by-bank.csv",
    guideUrl: "https://ccdeck.com/guides/credit-card-eligibility-and-prequalification-by-bank/",
    expectedHeader:
      "slug,card_name,issuer,annual_fee_usd,prequal_method,credit_score_band,welcome_bonus_eligibility_disclosure,ccdeck_url,issuer_source_url",
    minRows: 80,
  },
  {
    file: "rental-car-and-cell-phone-protection.csv",
    sourceUrl: "https://ccdeck.com/data/rental-car-and-cell-phone-protection.csv",
    guideUrl: "https://ccdeck.com/guides/credit-card-rental-car-insurance-and-cell-phone-protection/",
    expectedHeader:
      "protection_type,slug,card_name,issuer,annual_fee_usd,coverage_tier,claim_or_incident_cap_usd,deductible_usd,claims_per_year,notes,ccdeck_url",
    minRows: 100,
  },
  {
    file: "us-credit-card-apr-fee-index-2026.csv",
    sourceUrl: "https://ccdeck.com/data/us-credit-card-apr-fee-index-2026.csv",
    guideUrl: "https://ccdeck.com/guides/us-credit-card-apr-fee-index-2026/",
    expectedHeader:
      "slug,card_name,issuer,card_type,annual_fee_usd,apr_purchase_min_pct,apr_purchase_max_pct,foreign_transaction_fee_pct,prequal_method,has_lounge_access,credit_score_band,data_current_as_of,ccdeck_url,issuer_product_url,issuer_pricing_terms_url",
    minRows: 150,
  },
];

function normalizeCsv(raw) {
  const withoutBom = raw.replace(/^\uFEFF/, "");
  const lf = withoutBom.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  return lf.endsWith("\n") ? lf : `${lf}\n`;
}

// RFC-4180 record counter that handles quoted fields containing embedded newlines.
function parseCsvRecords(text) {
  const records = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '""';
        i++;
      } else {
        inQuotes = !inQuotes;
        current += ch;
      }
    } else if (ch === "\n" && !inQuotes) {
      if (current.length > 0) records.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  if (inQuotes) {
    throw new Error("Unterminated quoted CSV field");
  }
  if (current.length > 0) records.push(current);
  return records;
}

function sha256(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function validateCsv(spec, normalizedText) {
  const records = parseCsvRecords(normalizedText);
  if (records.length < 2) {
    throw new Error(`${spec.file}: expected header + data rows, got ${records.length} record(s)`);
  }
  const header = records[0].trim();
  if (header !== spec.expectedHeader) {
    throw new Error(
      `${spec.file}: header mismatch\n  expected: ${spec.expectedHeader}\n  actual:   ${header}`
    );
  }
  const dataRows = records.length - 1;
  if (dataRows < spec.minRows) {
    throw new Error(`${spec.file}: expected at least ${spec.minRows} rows, got ${dataRows}`);
  }
  return {
    rows: dataRows,
    columns: header.split(","),
    sha256: sha256(normalizedText),
  };
}

function readExistingManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  } catch {
    return null;
  }
}

async function runSync() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const prev = readExistingManifest();
  const prevByFile = new Map((prev?.datasets || []).map((d) => [d.file, d]));

  const results = [];
  let anyChanged = !prev;

  for (const spec of DATASETS) {
    const res = await fetch(spec.sourceUrl, {
      headers: { "User-Agent": "ccdeck-us-credit-card-data-sync/1.0 (+https://ccdeck.com)" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch ${spec.sourceUrl}: HTTP ${res.status}`);
    }
    const normalized = normalizeCsv(await res.text());
    const meta = validateCsv(spec, normalized);

    const outPath = path.join(DATA_DIR, spec.file);
    fs.writeFileSync(outPath, normalized, "utf8");

    const prevEntry = prevByFile.get(spec.file);
    if (!prevEntry || prevEntry.sha256 !== meta.sha256 || prevEntry.rows !== meta.rows) {
      anyChanged = true;
    }

    results.push({
      file: spec.file,
      path: `data/${spec.file}`,
      source_url: spec.sourceUrl,
      guide_url: spec.guideUrl,
      rows: meta.rows,
      columns: meta.columns,
      sha256: meta.sha256,
    });
    console.log(`synced  ${spec.file} (${meta.rows} rows, sha256=${meta.sha256.slice(0, 12)})`);
  }

  const manifest = {
    source: "https://ccdeck.com",
    methodology: "https://ccdeck.com/methodology/",
    license: "CC-BY-4.0",
    license_url: "https://creativecommons.org/licenses/by/4.0/",
    last_changed_utc: anyChanged
      ? new Date().toISOString().replace(/\.\d{3}Z$/, "Z")
      : prev.last_changed_utc,
    datasets: results,
  };

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(anyChanged ? "Updated MANIFEST.json (changes detected)." : "MANIFEST.json unchanged.");
}

function runCheck() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error("MANIFEST.json is missing. Run `node scripts/sync.mjs` first.");
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  const byFile = new Map((manifest.datasets || []).map((d) => [d.file, d]));

  for (const spec of DATASETS) {
    const filePath = path.join(DATA_DIR, spec.file);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing dataset file: data/${spec.file}`);
    }
    const text = fs.readFileSync(filePath, "utf8");
    const meta = validateCsv(spec, text);
    const entry = byFile.get(spec.file);
    if (!entry) {
      throw new Error(`MANIFEST.json missing entry for ${spec.file}`);
    }
    if (entry.sha256 !== meta.sha256) {
      throw new Error(`Checksum mismatch for ${spec.file}: manifest=${entry.sha256} actual=${meta.sha256}`);
    }
    if (entry.rows !== meta.rows) {
      throw new Error(`Row count mismatch for ${spec.file}: manifest=${entry.rows} actual=${meta.rows}`);
    }
    console.log(`ok      ${spec.file} (${meta.rows} rows, sha256=${meta.sha256.slice(0, 12)})`);
  }
  console.log("All 6 datasets and MANIFEST.json verified.");
}

const isCheck = process.argv.includes("--check");
if (isCheck) {
  runCheck();
} else {
  await runSync();
}
